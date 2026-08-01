"""User-facing user projection (never exposes password_hash)."""
from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, computed_field

from app.models import UserRole


class UserPublic(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    email: EmailStr
    role: UserRole
    created_at: datetime
    avatar_key: str | None = Field(default=None, exclude=True)

    @computed_field  # type: ignore[misc]
    @property
    def avatar_url(self) -> str | None:
        return f"/api/auth/avatar/{self.id}" if self.avatar_key else None
