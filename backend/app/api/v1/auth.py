"""
Authentication endpoints.

Endpoints:
  POST   /api/auth/login            - email + password -> access/refresh tokens
  POST   /api/auth/logout           - closes the session and clears auth cookies
  POST   /api/auth/heartbeat        - updates current session activity
  POST   /api/auth/change-password  - changes the current user's password
  GET    /api/auth/me               - returns the current user
  PATCH  /api/auth/me               - updates the current user's editable profile fields
  POST   /api/auth/refresh          - rotates the access token
  PUT    /api/auth/avatar           - uploads/replaces the current user's profile photo
  GET    /api/auth/avatar/{user_id} - streams a user's profile photo
"""
from __future__ import annotations

import io
import logging
import uuid
from datetime import datetime, timezone

import jwt
from fastapi import APIRouter, Depends, File, HTTPException, Request, Response, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.core.config import get_settings
from app.core.net import client_ip, user_agent as request_user_agent
from app.core.security import (
    TOKEN_TYPE_REFRESH,
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    password_policy_error,
    verify_password,
)
from app.db.session import get_db
from app.models import ActivityAction, ActivityLog, User, UserSession
from app.schemas.auth import (
    ChangePasswordRequest,
    ChangePasswordResponse,
    HeartbeatRequest,
    LoginRequest,
    TokenResponse,
    UpdateProfileRequest,
)
from app.schemas.user import UserPublic
from app.services.storage import delete_object, get_object_bytes, upload_stream

log = logging.getLogger("davangere.auth")
router = APIRouter()

_ALLOWED_AVATAR_TYPES = {"image/jpeg", "image/png", "image/webp"}
_MAX_AVATAR_BYTES = 5 * 1024 * 1024


def _set_auth_cookies(
    response: Response,
    access: str,
    refresh: str,
    session_id: uuid.UUID,
    *,
    remember: bool = True,
) -> None:
    """Set the three auth cookies.

    When ``remember`` is False, the refresh/session cookies are set without
    ``max_age`` so the browser drops them at the end of the browser session
    (i.e. the user is asked to sign in again next time they open the app).
    When True, they persist for ``jwt_refresh_ttl_days`` so the user lands
    straight in the portal on their next visit. Either way the raw password
    is never stored anywhere client-side.
    """
    settings = get_settings()
    is_prod = settings.app_env == "production"
    persistent_kwargs = {"max_age": settings.jwt_refresh_ttl_days * 86400} if remember else {}

    response.set_cookie(
        "access_token",
        access,
        httponly=True,
        secure=is_prod,
        samesite="lax",
        max_age=settings.jwt_access_ttl_min * 60,
        path="/",
    )
    response.set_cookie(
        "refresh_token",
        refresh,
        httponly=True,
        secure=is_prod,
        samesite="lax",
        path="/",
        **persistent_kwargs,
    )
    response.set_cookie(
        "session_id",
        str(session_id),
        httponly=True,
        secure=is_prod,
        samesite="lax",
        path="/",
        **persistent_kwargs,
    )


def _clear_auth_cookies(response: Response) -> None:
    settings = get_settings()
    is_prod = settings.app_env == "production"

    response.delete_cookie(
        "access_token",
        path="/",
        httponly=True,
        secure=is_prod,
        samesite="lax",
    )
    response.delete_cookie(
        "refresh_token",
        path="/",
        httponly=True,
        secure=is_prod,
        samesite="lax",
    )
    response.delete_cookie(
        "session_id",
        path="/",
        httponly=True,
        secure=is_prod,
        samesite="lax",
    )


async def _find_open_session(
    db: AsyncSession,
    request: Request,
    user_id: uuid.UUID,
) -> UserSession | None:
    """Find the caller's session, preferring the session_id cookie."""

    cookie = request.cookies.get("session_id")
    if cookie:
        try:
            session_uuid = uuid.UUID(cookie)
        except ValueError:
            session_uuid = None

        if session_uuid is not None:
            result = await db.execute(
                select(UserSession).where(
                    UserSession.id == session_uuid,
                    UserSession.user_id == user_id,
                )
            )
            session = result.scalar_one_or_none()
            if session is not None:
                return session

    result = await db.execute(
        select(UserSession)
        .where(
            UserSession.user_id == user_id,
            UserSession.logout_at.is_(None),
        )
        .order_by(UserSession.login_at.desc())
        .limit(1)
    )
    return result.scalar_one_or_none()


@router.post("/login", response_model=TokenResponse)
async def login(
    payload: LoginRequest,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> TokenResponse:
    email = payload.email.strip().lower()

    result = await db.execute(
        select(User).where(User.email == email)
    )
    user = result.scalar_one_or_none()

    if user is None or not verify_password(
        payload.password,
        user.password_hash,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
        )

    ip = client_ip(request)
    user_agent = request_user_agent(request)

    access = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role.value,
    )
    refresh = create_refresh_token(user_id=user.id)
    session_id = uuid.uuid4()

    _set_auth_cookies(
        response,
        access,
        refresh,
        session_id,
        remember=payload.remember,
    )

    db.add(
        UserSession(
            id=session_id,
            user_id=user.id,
            ip_address=ip,
            user_agent=user_agent,
            screen_width=payload.screen_width,
            screen_height=payload.screen_height,
        )
    )
    db.add(
        ActivityLog(
            actor_id=user.id,
            action=ActivityAction.LOGIN,
            entity_type="user",
            entity_id=user.id,
            payload={
                "ip": ip,
                "user_agent": user_agent,
            },
        )
    )
    await db.commit()

    return TokenResponse(
        access_token=access,
        refresh_token=refresh,
        token_type="bearer",
        user=UserPublic.model_validate(user),
    )


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    session = await _find_open_session(
        db,
        request,
        user.id,
    )

    if session is not None and session.logout_at is None:
        now = datetime.now(timezone.utc)
        duration_seconds = round(
            (now - session.login_at).total_seconds()
        )

        session.logout_at = now
        session.last_seen_at = now

        db.add(
            ActivityLog(
                actor_id=user.id,
                action=ActivityAction.LOGOUT,
                entity_type="user",
                entity_id=user.id,
                payload={
                    "ip": client_ip(request),
                    "duration_seconds": duration_seconds,
                },
            )
        )
        await db.commit()

    _clear_auth_cookies(response)

    return {
        "ok": True,
        "user_id": str(user.id),
    }


@router.post("/heartbeat")
async def heartbeat(
    request: Request,
    payload: HeartbeatRequest | None = None,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> dict:
    """Update the current login session while the frontend tab is active."""

    session = await _find_open_session(
        db,
        request,
        user.id,
    )

    if session is not None and session.logout_at is None:
        session.last_seen_at = datetime.now(timezone.utc)

        if (
            payload is not None
            and payload.screen_width is not None
            and payload.screen_height is not None
        ):
            session.screen_width = payload.screen_width
            session.screen_height = payload.screen_height

        await db.commit()

    return {"ok": True}


@router.post(
    "/change-password",
    response_model=ChangePasswordResponse,
)
async def change_password(
    payload: ChangePasswordRequest,
    request: Request,
    response: Response,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> ChangePasswordResponse:
    """Change the authenticated user's password and close the session."""

    result = await db.execute(
        select(User)
        .where(User.id == user.id)
        .with_for_update()
    )
    locked_user = result.scalar_one_or_none()

    if locked_user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    if not verify_password(
        payload.current_password,
        locked_user.password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail="Current password is incorrect.",
        )

    if payload.new_password != payload.confirm_password:
        raise HTTPException(
            status_code=400,
            detail="New password and confirmation do not match.",
        )

    if verify_password(
        payload.new_password,
        locked_user.password_hash,
    ):
        raise HTTPException(
            status_code=400,
            detail=(
                "New password cannot be the same as "
                "the current password."
            ),
        )

    policy_error = password_policy_error(
        payload.new_password
    )
    if policy_error:
        raise HTTPException(
            status_code=400,
            detail=policy_error,
        )

    locked_user.password_hash = hash_password(
        payload.new_password
    )

    session = await _find_open_session(
        db,
        request,
        locked_user.id,
    )
    if session is not None and session.logout_at is None:
        now = datetime.now(timezone.utc)
        session.logout_at = now
        session.last_seen_at = now

    db.add(
        ActivityLog(
            actor_id=locked_user.id,
            action=ActivityAction.PASSWORD_CHANGED,
            entity_type="user",
            entity_id=locked_user.id,
            payload={
                "ip": client_ip(request),
                "scope": "self_service",
            },
        )
    )

    await db.commit()

    _clear_auth_cookies(response)

    log.info(
        "Password changed for user %s",
        locked_user.id,
    )

    return ChangePasswordResponse(
        message=(
            "Password changed successfully. "
            "Sign in using your new password."
        )
    )


@router.get("/me", response_model=UserPublic)
async def me(
    user: User = Depends(get_current_user),
) -> UserPublic:
    return UserPublic.model_validate(user)


@router.patch("/me", response_model=UserPublic)
async def update_me(
    payload: UpdateProfileRequest,
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserPublic:
    result = await db.execute(select(User).where(User.id == user.id).with_for_update())
    locked_user = result.scalar_one_or_none()
    if locked_user is None:
        raise HTTPException(status_code=401, detail="User not found")

    name = payload.name.strip()
    if not name:
        raise HTTPException(status_code=422, detail="Name cannot be blank")

    locked_user.name = name
    await db.commit()
    await db.refresh(locked_user)

    return UserPublic.model_validate(locked_user)


@router.post("/refresh")
async def refresh_token(
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
) -> dict:
    token = request.cookies.get("refresh_token")

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Missing refresh token",
        )

    try:
        payload = decode_token(token)
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Refresh token expired",
        )
    except jwt.InvalidTokenError:
        raise HTTPException(
            status_code=401,
            detail="Invalid refresh token",
        )

    if payload.get("type") != TOKEN_TYPE_REFRESH:
        raise HTTPException(
            status_code=401,
            detail="Invalid token type",
        )

    try:
        user_id = uuid.UUID(str(payload["sub"]))
    except (KeyError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Malformed token subject",
        )

    result = await db.execute(
        select(User).where(User.id == user_id)
    )
    user = result.scalar_one_or_none()

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    access = create_access_token(
        user_id=user.id,
        email=user.email,
        role=user.role.value,
    )

    settings = get_settings()
    is_prod = settings.app_env == "production"

    response.set_cookie(
        "access_token",
        access,
        httponly=True,
        secure=is_prod,
        samesite="lax",
        max_age=settings.jwt_access_ttl_min * 60,
        path="/",
    )

    return {
        "access_token": access,
        "token_type": "bearer",
    }


@router.put("/avatar", response_model=UserPublic)
async def update_avatar(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> UserPublic:
    content_type = (file.content_type or "").lower()
    if content_type not in _ALLOWED_AVATAR_TYPES:
        raise HTTPException(status_code=422, detail="Profile photo must be JPG, PNG, or WebP")

    payload = await file.read(_MAX_AVATAR_BYTES + 1)
    if not payload:
        raise HTTPException(status_code=422, detail="Profile photo is empty")
    if len(payload) > _MAX_AVATAR_BYTES:
        raise HTTPException(status_code=413, detail="Profile photo exceeds the 5 MB upload limit")

    result = await db.execute(select(User).where(User.id == user.id).with_for_update())
    locked_user = result.scalar_one_or_none()
    if locked_user is None:
        raise HTTPException(status_code=401, detail="User not found")

    previous_key = locked_user.avatar_key
    key = f"avatars/{locked_user.id}/{uuid.uuid4().hex[:10]}"
    await upload_stream(io.BytesIO(payload), key=key, content_type=content_type)

    locked_user.avatar_key = key
    locked_user.avatar_content_type = content_type
    await db.commit()
    await db.refresh(locked_user)

    if previous_key and previous_key != key:
        await delete_object(previous_key)

    return UserPublic.model_validate(locked_user)


@router.get("/avatar/{user_id}")
async def get_avatar(
    user_id: uuid.UUID,
    _: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
) -> Response:
    result = await db.execute(select(User).where(User.id == user_id))
    target = result.scalar_one_or_none()
    if target is None or not target.avatar_key:
        raise HTTPException(status_code=404, detail="Profile photo not found")

    try:
        payload = await get_object_bytes(target.avatar_key)
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=404, detail="Profile photo is unavailable") from exc

    return Response(content=payload, media_type=target.avatar_content_type or "application/octet-stream")
