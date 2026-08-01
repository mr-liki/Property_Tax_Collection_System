import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS, formatOfficerId } from "../lib/officerIdentity";
import { useWorkflowNotifications } from "../hooks/useWorkflowNotifications";
import { NotificationBell } from "./NotificationBell";
import governmentLogo from "../assets/government-karnataka-logo.png";

function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function HelpCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 2-3 4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export interface SharedTopHeaderProps {
  /** Extra control rendered between the Officer Portal badge and the right
   * action group — used only by the Map page's mobile "open data sources"
   * drawer toggle. Everything else about the header is identical on every
   * page it's used on. */
  leftExtra?: React.ReactNode;
}

/**
 * The one navy application header shared by every authenticated page
 * (Officer Dashboard, Profile, Map, Datasets, Layer Review, Analytics,
 * Tasks, Activity, Grievance). Do not fork or duplicate this markup —
 * pages that need extra chrome (like the Map page's mobile drawer toggle)
 * use the `leftExtra` slot instead of copying the header.
 */
export function SharedTopHeader({ leftExtra }: SharedTopHeaderProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { notifications, unreadCount, loading, reload, openNotification } = useWorkflowNotifications();

  const roleLabel = user ? (ROLE_LABELS[user.role] ?? user.role) : "Officer";
  const officerId = user ? formatOfficerId(user.id) : "OFF00000";

  return (
    <header className="od-topbar" data-testid="topbar">
      <div className="od-topbar__inner">
        <Link to="/dashboard" className="od-brand" data-testid="brand-home">
          <img src={governmentLogo} alt="Government of Karnataka emblem" className="od-brand__emblem" />
          <div className="od-brand__text">
            <span className="od-brand__name">Property Tax Collection System</span>
            <span className="od-brand__sub">Official Government Administration Portal</span>
          </div>
        </Link>

        <span className="od-topbar__divider" aria-hidden="true" />

        <div className="od-brand od-brand--portal">
          <span className="od-brand__portal-icon"><ShieldCheckIcon /></span>
          <div className="od-brand__text">
            <span className="od-brand__name">Officer Portal</span>
            <span className="od-brand__sub">Revenue Department</span>
          </div>
        </div>

        {leftExtra}

        <div className="od-topbar__right">
          <NotificationBell
            notifications={notifications}
            unreadCount={unreadCount}
            loading={loading}
            onOpen={() => void reload()}
            onNotificationClick={openNotification}
          />

          <button type="button" className="od-help-btn" data-testid="topbar-help">
            <HelpCircleIcon />
            <span>Help</span>
          </button>

          <span className="od-topbar__divider" aria-hidden="true" />

          <button
            type="button"
            className="od-user-menu"
            onClick={() => navigate("/profile")}
            data-testid="topbar-user"
            title={user ? `${user.name} · ${roleLabel}` : "Profile"}
            aria-label={user ? `Open profile for ${user.name}` : "Open profile"}
          >
            <span className="od-user-menu__avatar">{(user?.name ?? "?").trim().charAt(0).toUpperCase()}</span>
            <span className="od-user-menu__text">
              <span className="od-user-menu__name">{user?.name ?? roleLabel}</span>
              <span className="od-user-menu__id">Officer ID: {officerId}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
