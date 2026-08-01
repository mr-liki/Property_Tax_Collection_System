import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useLanguage } from "../context/LanguageContext";
import { ApiError, apiAssetUrl } from "../lib/api";
import { ROLE_LABELS, formatOfficerId } from "../lib/officerIdentity";
import { OfficerAppShell } from "../components/OfficerAppShell";

/* ── Inline SVG icons ──────────────────────────────────────────────────── */
function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  );
}
function SpinnerIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="od-spin" aria-hidden="true">
      <path d="M21 12a9 9 0 1 1-9-9" />
    </svg>
  );
}
function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 21v-4h6v4" />
    </svg>
  );
}
function MapPinIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}
function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 6-10 7L2 6" />
    </svg>
  );
}
function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function IdBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="M15 9h3M15 13h3M6 17h12" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}
function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}
function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3" />
    </svg>
  );
}
function ReceiptIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 2h16v20l-3-2-2 2-2-2-2 2-2-2-2 2-3-2Z" />
      <line x1="8" y1="7" x2="16" y2="7" />
    </svg>
  );
}
function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z" />
    </svg>
  );
}
function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
      <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}
function DatabaseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}
function BarChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}
function ListIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  );
}
function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}
function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}
function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 18 15 12 9 6" />
    </svg>
  );
}
function LogOutIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function MonitorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  );
}
function EyeIcon({ hidden }: { hidden: boolean }) {
  return hidden ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="18" height="18" aria-hidden="true">
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" width="18" height="18" aria-hidden="true">
      <path d="M3 3l18 18M10.6 10.7a2 2 0 002.7 2.7M9.9 4.2A10.7 10.7 0 0112 4c4.8 0 8.8 3.1 10 8a11.8 11.8 0 01-2.3 4.1M6.6 6.6A11.2 11.2 0 002 12c1.2 4.9 5.2 8 10 8 1.4 0 2.7-.3 3.9-.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
    </svg>
  );
}

/* ── Static reference data — not backed by an API yet ────────────────────── */
const MODULE_ACCESS = [
  { id: "assessment", label: "Assessment Management", access: "Full Access", Icon: ClipboardIcon },
  { id: "receipts", label: "Receipt Verification", access: "Full Access", Icon: ReceiptIcon },
  { id: "records", label: "Property Records", access: "Full Access", Icon: FolderIcon },
  { id: "grievances", label: "Grievances & Requests", access: "Full Access", Icon: HeadsetIcon },
  { id: "collections", label: "Collection Monitoring", access: "Full Access", Icon: DatabaseIcon },
  { id: "reports", label: "Reports & Analytics", access: "View & Generate", Icon: BarChartIcon },
];

const RECENT_ACTIVITY = [
  { activity: "Profile Updated", details: "Updated contact and office address", date: "May 15, 2025 09:45 AM", ip: "103.21.45.67" },
  { activity: "Password Changed", details: "Password changed successfully", date: "May 08, 2025 04:22 PM", ip: "103.21.45.67" },
  { activity: "Successful Login", details: "Logged in to officer portal", date: "May 15, 2025 10:15 AM", ip: "103.21.45.67" },
  { activity: "Receipt Verified", details: "Receipt PTC-2025-000125 verified", date: "May 15, 2025 09:42 AM", ip: "103.21.45.67" },
  { activity: "Assessment Reviewed", details: "Assessment PTC-2025-000123 reviewed", date: "May 15, 2025 09:20 AM", ip: "103.21.45.67" },
];

const NOTIFICATION_PREFS = [
  { id: "email", label: "Email Notifications" },
  { id: "sms", label: "SMS Notifications" },
  { id: "in-portal", label: "In-Portal Notifications" },
  { id: "weekly", label: "Weekly Summary Reports" },
];

const OFFICIAL_DOCUMENTS = [
  { id: "appointment", label: "Appointment Order" },
  { id: "id-card", label: "ID Card (Download)" },
  { id: "service-cert", label: "Service Certificate" },
  { id: "training-cert", label: "Training Certificates" },
];

function formatDate(iso: string | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

function errorDetail(error: unknown, fallback = "Unable to change password. Please try again."): string {
  if (error instanceof ApiError) {
    const body = error.body as { detail?: unknown } | null;
    if (typeof body?.detail === "string") return body.detail;
  }
  return error instanceof Error ? error.message : fallback;
}

export function ProfileView() {
  const { user, logout, changePassword, updateAvatar, updateProfile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editProfileBusy, setEditProfileBusy] = useState(false);
  const [editProfileError, setEditProfileError] = useState<string | null>(null);
  const editNameInputRef = useRef<HTMLInputElement>(null);

  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const currentPasswordInputRef = useRef<HTMLInputElement>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [avatarVersion, setAvatarVersion] = useState(0);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const persistedPhotoUrl = user?.avatar_url
    ? `${apiAssetUrl(user.avatar_url)}?v=${avatarVersion}`
    : null;
  const photoUrl = photoPreview ?? persistedPhotoUrl;

  async function handlePhotoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setPhotoError(null);
    const previewUrl = URL.createObjectURL(file);
    setPhotoPreview(previewUrl);
    setPhotoBusy(true);
    try {
      await updateAvatar(file);
      setAvatarVersion((v) => v + 1);
    } catch (err) {
      setPhotoError(err instanceof ApiError ? err.message : "Failed to upload photo. Please try again.");
    } finally {
      setPhotoBusy(false);
      setPhotoPreview(null);
      URL.revokeObjectURL(previewUrl);
    }
  }

  const initial = (user?.name ?? "?").trim().charAt(0).toUpperCase();
  const roleLabel = user ? (ROLE_LABELS[user.role] ?? user.role) : "…";
  const officerId = user ? formatOfficerId(user.id) : "—";

  function resetPasswordForm() {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setShowCurrent(false);
    setShowNew(false);
    setShowConfirm(false);
    setPasswordError(null);
  }

  function openEditProfileDialog() {
    setEditName(user?.name ?? "");
    setEditProfileError(null);
    setEditProfileOpen(true);
  }

  function closeEditProfileDialog() {
    if (editProfileBusy) return;
    setEditProfileOpen(false);
  }

  useEffect(() => {
    if (!editProfileOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => editNameInputRef.current?.focus(), 0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !editProfileBusy) {
        setEditProfileOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editProfileOpen, editProfileBusy]);

  async function submitEditProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = editName.trim();
    if (!name) {
      setEditProfileError(t("profile.nameRequired"));
      return;
    }

    setEditProfileBusy(true);
    setEditProfileError(null);
    try {
      await updateProfile({ name });
      setEditProfileOpen(false);
    } catch (err) {
      setEditProfileError(errorDetail(err, "Unable to update profile. Please try again."));
    } finally {
      setEditProfileBusy(false);
    }
  }

  function openPasswordDialog() {
    resetPasswordForm();
    setPasswordDialogOpen(true);
  }

  function closePasswordDialog() {
    if (passwordBusy) return;
    setPasswordDialogOpen(false);
    resetPasswordForm();
  }

  useEffect(() => {
    if (!passwordDialogOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => currentPasswordInputRef.current?.focus(), 0);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !passwordBusy) {
        setPasswordDialogOpen(false);
        resetPasswordForm();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [passwordDialogOpen, passwordBusy]);

  async function submitPasswordChange(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordError(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError(t("profile.passwordAllRequired"));
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError(t("profile.passwordMismatch"));
      return;
    }

    setPasswordBusy(true);
    try {
      await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setPasswordDialogOpen(false);
      resetPasswordForm();
      navigate("/login?passwordChanged=1", { replace: true });
    } catch (error) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordError(errorDetail(error));
      window.setTimeout(() => currentPasswordInputRef.current?.focus(), 0);
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <OfficerAppShell activeNavId="profile">
      <nav className="od-breadcrumb" aria-label="Breadcrumb">
        <Link to="/dashboard">Home</Link>
        <span>/</span>
        <span>Profile</span>
      </nav>

      <div className="od-page-head">
        <div>
          <h1 className="od-page-head__title">My Profile</h1>
          <p className="od-page-head__subtitle">View and manage your profile and account information.</p>
        </div>
        <div className="od-profile-actions">
          {user?.role === "admin" && (
            <Link to="/admin/system" className="od-profile-btn od-profile-btn--secondary" data-testid="profile-monitor-system">
              <MonitorIcon />
              <span>Monitor System</span>
            </Link>
          )}
          <button
            type="button"
            className="od-profile-btn od-profile-btn--secondary"
            onClick={openEditProfileDialog}
            data-testid="open-edit-profile"
          >
            <PencilIcon />
            <span>{t("profile.editProfile")}</span>
          </button>
          <button
            type="button"
            className="od-profile-btn od-profile-btn--primary"
            onClick={openPasswordDialog}
            data-testid="open-change-password"
          >
            <LockIcon />
            <span>Change Password</span>
          </button>
        </div>
      </div>

      {/* Profile header card */}
      <section className="od-card od-profile-card">
        <div className="od-profile-card__avatar-block">
          <button
            type="button"
            className="od-profile-avatar-wrap"
            onClick={() => photoInputRef.current?.click()}
            disabled={photoBusy}
            aria-label="Update profile photo"
          >
            <span className="od-profile-avatar" aria-hidden="true">
              {photoUrl ? <img src={photoUrl} alt="" className="od-profile-avatar-img" /> : initial}
            </span>
            <span className="od-profile-avatar-edit" aria-hidden="true">
              {photoBusy ? <SpinnerIcon /> : <PencilIcon />}
            </span>
          </button>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="od-profile-avatar-input"
            onChange={handlePhotoChange}
          />
          {photoError && <p className="od-profile-avatar-error">{photoError}</p>}
        </div>

        <div className="od-profile-card__identity">
          <h2 className="od-profile-card__name">{user?.name ?? "…"}</h2>
          <p className="od-profile-card__role">{roleLabel}</p>
          <div className="od-profile-badges">
            <span className="od-profile-badge od-profile-badge--active"><span className="od-profile-badge__dot" />Active</span>
            <span className="od-profile-badge od-profile-badge--verified"><CheckCircleIcon />Verified</span>
            <span className="od-profile-badge od-profile-badge--role"><ShieldIcon />Government Officer</span>
          </div>
        </div>

        <div className="od-profile-card__meta">
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><IdBadgeIcon /></span>
            <div><p className="od-profile-meta-item__label">Officer ID</p><p className="od-profile-meta-item__value">{officerId}</p></div>
          </div>
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><BuildingIcon /></span>
            <div><p className="od-profile-meta-item__label">Department</p><p className="od-profile-meta-item__value">Property Tax Department</p></div>
          </div>
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><MapPinIcon /></span>
            <div><p className="od-profile-meta-item__label">Office Location</p><p className="od-profile-meta-item__value">Ward 12 Office, Central Zone</p></div>
          </div>
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><PhoneIcon /></span>
            <div><p className="od-profile-meta-item__label">Official Phone</p><p className="od-profile-meta-item__value">+91 98765 43210</p></div>
          </div>
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><MailIcon /></span>
            <div><p className="od-profile-meta-item__label">Work Email</p><p className="od-profile-meta-item__value">{user?.email ?? "—"}</p></div>
          </div>
          <div className="od-profile-meta-item">
            <span className="od-profile-meta-item__icon"><CalendarIcon /></span>
            <div><p className="od-profile-meta-item__label">Date of Joining</p><p className="od-profile-meta-item__value">{formatDate(user?.created_at)}</p></div>
          </div>
        </div>
      </section>

      {/* Personal & Official Information + Security & Account + Module Access */}
      <div className="od-row od-row--three-even">
        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><UserIcon /> Personal &amp; Official Information</h2>
          </div>
          <div className="od-info-block">
            <p className="od-info-block__title">Personal Information</p>
            <dl className="od-info-list">
              <div className="od-info-list__row"><dt>Full Name</dt><dd>{user?.name ?? "—"}</dd></div>
              <div className="od-info-list__row"><dt>Date of Birth</dt><dd>15 Mar 1988</dd></div>
              <div className="od-info-list__row"><dt>Employee ID</dt><dd>EMP-2019-0567</dd></div>
              <div className="od-info-list__row"><dt>Role / Designation</dt><dd>{roleLabel}</dd></div>
            </dl>
          </div>
          <div className="od-info-block">
            <p className="od-info-block__title">Official Information</p>
            <dl className="od-info-list">
              <div className="od-info-list__row"><dt>Department</dt><dd>Property Tax Department</dd></div>
              <div className="od-info-list__row"><dt>Zone / Ward</dt><dd>Central Zone / Ward 12</dd></div>
              <div className="od-info-list__row"><dt>Office Address</dt><dd>Ward 12 Office, Civic Center, Cityville – 560001</dd></div>
            </dl>
          </div>
          <div className="od-info-block">
            <p className="od-info-block__title">Reporting &amp; Employment</p>
            <dl className="od-info-list">
              <div className="od-info-list__row"><dt>Reporting Officer</dt><dd>Anita Verma (Assistant Commissioner)</dd></div>
              <div className="od-info-list__row"><dt>Joining Date</dt><dd>{formatDate(user?.created_at)}</dd></div>
              <div className="od-info-list__row"><dt>Employment Type</dt><dd>Regular Government Employee</dd></div>
            </dl>
          </div>
        </section>

        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><ShieldIcon /> Security &amp; Account</h2>
          </div>
          <dl className="od-security-list">
            <div className="od-security-list__row"><dt>Login Security</dt><dd className="od-security-list__ok">Strong <CheckCircleIcon /></dd></div>
            <div className="od-security-list__row"><dt>Password Last Updated</dt><dd>May 08, 2025</dd></div>
            <div className="od-security-list__row"><dt>Two-Factor Authentication</dt><dd className="od-security-list__ok">Enabled <CheckCircleIcon /></dd></div>
            <div className="od-security-list__row"><dt>Last Login</dt><dd>May 15, 2025 10:15 AM</dd></div>
            <div className="od-security-list__row"><dt>Registered Device</dt><dd>Windows • Chrome</dd></div>
            <div className="od-security-list__row"><dt>Account Status</dt><dd className="od-security-list__ok"><span className="od-sidebar__status-dot" /> Active</dd></div>
          </dl>
          <div className="od-security-actions">
            <button type="button" className="od-profile-btn od-profile-btn--primary od-profile-btn--block">
              <ShieldIcon /><span>Manage Security</span>
            </button>
            <button
              type="button"
              className="od-profile-btn od-profile-btn--secondary od-profile-btn--block"
              onClick={openPasswordDialog}
              data-testid="open-change-password-secondary"
            >
              <LockIcon /><span>Update Password</span>
            </button>
            <button
              type="button"
              className="od-profile-btn od-profile-btn--danger od-profile-btn--block"
              onClick={() => void logout()}
              data-testid="profile-signout"
            >
              <LogOutIcon /><span>Sign Out</span>
            </button>
          </div>
        </section>

        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><GridIcon /> Module Access &amp; Permissions</h2>
          </div>
          <div className="od-module-grid">
            {MODULE_ACCESS.map(({ id, label, access, Icon }) => (
              <div key={id} className="od-module-item">
                <span className="od-module-item__icon"><Icon /></span>
                <div>
                  <p className="od-module-item__label">{label}</p>
                  <p className="od-module-item__access">{access}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Recent Activity + Notifications & Preferences + Official Documents */}
      <div className="od-row od-row--three-even">
        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><ListIcon /> Recent Activity</h2>
            <Link to="/activity" className="od-view-all">View All Activity</Link>
          </div>
          <div className="od-table-wrap">
            <table className="od-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Details</th>
                  <th>Date &amp; Time</th>
                  <th>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {RECENT_ACTIVITY.map((row) => (
                  <tr key={row.activity + row.date}>
                    <td>{row.activity}</td>
                    <td className="od-table__muted">{row.details}</td>
                    <td className="od-table__muted">{row.date}</td>
                    <td className="od-table__muted">{row.ip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><BellIcon /> Notifications &amp; Preferences</h2>
          </div>
          <ul className="od-pref-list">
            {NOTIFICATION_PREFS.map((pref) => (
              <li key={pref.id}>
                <span className="od-pref-list__label">{pref.label}</span>
                <span className="od-pref-list__value">Enabled <CheckCircleIcon /></span>
              </li>
            ))}
          </ul>
          <Link to="#" className="od-view-all od-view-all--block">Manage Preferences <ChevronRightIcon /></Link>
        </section>

        <section className="od-card">
          <div className="od-card__head">
            <h2 className="od-card__title"><FileIcon /> Official Documents</h2>
          </div>
          <ul className="od-doc-list">
            {OFFICIAL_DOCUMENTS.map((doc) => (
              <li key={doc.id}>
                <span className="od-doc-list__icon"><FileIcon /></span>
                <span className="od-doc-list__label">{doc.label}</span>
                <span className="od-doc-list__chevron"><ChevronRightIcon /></span>
              </li>
            ))}
          </ul>
          <Link to="#" className="od-view-all od-view-all--block">View All Documents <ChevronRightIcon /></Link>
        </section>
      </div>

      <footer className="od-footer">
        <p>&copy; 2025 Property Tax Collection System. All rights reserved.</p>
        <nav aria-label="Footer links">
          <a href="#privacy">Privacy Policy</a>
          <a href="#terms">Terms of Use</a>
          <a href="#accessibility">Accessibility</a>
        </nav>
      </footer>

      {editProfileOpen && (
        <div
          className="profile-password-modal__overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeEditProfileDialog();
          }}
          data-testid="edit-profile-overlay"
        >
          <div
            className="profile-password-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-profile-dialog-title"
            aria-describedby="edit-profile-dialog-description"
            data-testid="edit-profile-dialog"
          >
            <div className="profile-password-modal__header">
              <div>
                <h2 id="edit-profile-dialog-title">{t("profile.editProfile")}</h2>
                <p id="edit-profile-dialog-description">{t("profile.editProfileDescription")}</p>
              </div>
              <button
                type="button"
                className="profile-password-modal__close"
                onClick={closeEditProfileDialog}
                aria-label={t("profile.closeEditProfile")}
                disabled={editProfileBusy}
              >
                <CloseIcon />
              </button>
            </div>

            <form className="profile-password-form profile-password-form--modal" onSubmit={submitEditProfile} data-testid="edit-profile-form">
              <div className="profile-password-modal__body">
                <label className="profile-password-form__field" htmlFor="edit-profile-name">
                  <span>{t("profile.fullName")}</span>
                  <div className="profile-password-form__input-wrap">
                    <input
                      ref={editNameInputRef}
                      id="edit-profile-name"
                      data-testid="edit-profile-name"
                      type="text"
                      value={editName}
                      onChange={(event) => setEditName(event.target.value)}
                      disabled={editProfileBusy}
                      maxLength={255}
                    />
                  </div>
                </label>

                {editProfileError && <div className="profile-password-form__error" role="alert" data-testid="edit-profile-error">{editProfileError}</div>}
              </div>

              <div className="profile-password-modal__footer">
                <button type="button" className="profile-password-modal__cancel" onClick={closeEditProfileDialog} disabled={editProfileBusy}>
                  {t("profile.cancel")}
                </button>
                <button type="submit" className="profile-password-form__submit" disabled={editProfileBusy} data-testid="edit-profile-submit">
                  {editProfileBusy ? t("profile.savingChanges") : t("profile.saveChanges")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {passwordDialogOpen && (
        <div
          className="profile-password-modal__overlay"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closePasswordDialog();
          }}
          data-testid="change-password-overlay"
        >
          <div
            className="profile-password-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="change-password-dialog-title"
            aria-describedby="change-password-dialog-description"
            data-testid="change-password-dialog"
          >
            <div className="profile-password-modal__header">
              <div>
                <h2 id="change-password-dialog-title">{t("profile.changePassword")}</h2>
                <p id="change-password-dialog-description">{t("profile.passwordPolicy")}</p>
              </div>
              <button
                type="button"
                className="profile-password-modal__close"
                onClick={closePasswordDialog}
                aria-label={t("profile.closeDialog")}
                disabled={passwordBusy}
              >
                <CloseIcon />
              </button>
            </div>

            <form className="profile-password-form profile-password-form--modal" onSubmit={submitPasswordChange} autoComplete="off" data-testid="change-password-form">
              <div className="profile-password-modal__body">
                {[
                  { id: "current-password", label: t("profile.currentPassword"), value: currentPassword, setValue: setCurrentPassword, show: showCurrent, setShow: setShowCurrent, autoComplete: "current-password", inputRef: currentPasswordInputRef },
                  { id: "new-password", label: t("profile.newPassword"), value: newPassword, setValue: setNewPassword, show: showNew, setShow: setShowNew, autoComplete: "new-password", inputRef: undefined },
                  { id: "confirm-password", label: t("profile.confirmPassword"), value: confirmPassword, setValue: setConfirmPassword, show: showConfirm, setShow: setShowConfirm, autoComplete: "new-password", inputRef: undefined },
                ].map((field) => (
                  <label className="profile-password-form__field" key={field.id} htmlFor={field.id}>
                    <span>{field.label}</span>
                    <div className="profile-password-form__input-wrap">
                      <input
                        ref={field.inputRef}
                        id={field.id}
                        data-testid={`profile-${field.id}`}
                        type={field.show ? "text" : "password"}
                        value={field.value}
                        onChange={(event) => field.setValue(event.target.value)}
                        autoComplete={field.autoComplete}
                        disabled={passwordBusy}
                        maxLength={128}
                      />
                      <button type="button" onClick={() => field.setShow((value) => !value)} aria-label={field.show ? t("profile.hidePassword") : t("profile.showPassword")} disabled={passwordBusy}>
                        <EyeIcon hidden={!field.show} />
                      </button>
                    </div>
                  </label>
                ))}

                {passwordError && <div className="profile-password-form__error" role="alert" data-testid="change-password-error">{passwordError}</div>}
              </div>

              <div className="profile-password-modal__footer">
                <button type="button" className="profile-password-modal__cancel" onClick={closePasswordDialog} disabled={passwordBusy}>
                  {t("profile.cancel")}
                </button>
                <button type="submit" className="profile-password-form__submit" disabled={passwordBusy} data-testid="change-password-submit">
                  {passwordBusy ? t("profile.changingPassword") : t("profile.changePassword")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OfficerAppShell>
  );
}
