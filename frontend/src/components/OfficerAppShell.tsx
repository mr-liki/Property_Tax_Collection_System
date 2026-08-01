import { useEffect, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABELS, formatOfficerId } from "../lib/officerIdentity";
import governmentLogo from "../assets/government-karnataka-logo.png";

/* ── Inline SVG icons (shell chrome only) ─────────────────────────────── */
function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
function ClipboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="8" y="2" width="8" height="4" rx="1" />
      <path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3" />
      <path d="M9 12h6M9 16h6" />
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
function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 21v-4h6v4" />
    </svg>
  );
}
function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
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
function BarChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}
function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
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
function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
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
function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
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

/* ── Sidebar / top-nav items — mapped to the closest existing module ─────
   Several labels (Assessments, Collections, Property Records, Receipt
   Verification, Reports, User Management, Settings) don't have a 1:1 route
   yet; they're pointed at the nearest existing page. ── */
interface NavItem {
  id: string;
  label: string;
  route: string;
  Icon: () => JSX.Element;
  expandable?: boolean;
}

export const OFFICER_NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", route: "/dashboard", Icon: HomeIcon },
  { id: "assessments", label: "Assessments", route: "/map", Icon: ClipboardIcon, expandable: true },
  { id: "collections", label: "Collections", route: "/datasets", Icon: DatabaseIcon, expandable: true },
  { id: "records", label: "Property Records", route: "/datasets", Icon: BuildingIcon, expandable: true },
  { id: "verification", label: "Receipt Verification", route: "/layer-review", Icon: ShieldCheckIcon },
  { id: "grievances", label: "Grievances", route: "/grievance", Icon: HeadsetIcon },
  { id: "reports", label: "Reports", route: "/analytics", Icon: BarChartIcon },
  { id: "users", label: "User Management", route: "/admin/system", Icon: UsersIcon },
  { id: "profile", label: "Profile", route: "/profile", Icon: UserIcon },
  { id: "settings", label: "Settings", route: "/profile", Icon: SettingsIcon, expandable: true },
];

interface OfficerAppShellProps {
  activeNavId: string;
  children: ReactNode;
}

export function OfficerAppShell({ activeNavId, children }: OfficerAppShellProps) {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.body.classList.add("ow-scroll");
    return () => { document.body.classList.remove("ow-scroll"); };
  }, []);

  const roleLabel = user ? (ROLE_LABELS[user.role] ?? user.role) : "Officer";
  const officerId = user ? formatOfficerId(user.id) : "OFF00000";
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? "Officer";

  return (
    <div className="od-page">
      <a className="ow-skip" href="#od-main">Skip to main content</a>

      <header className="od-topbar" data-testid="officer-topbar">
        <div className="od-topbar__inner">
          <Link to="/dashboard" className="od-brand">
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

          <div className="od-topbar__right">
            <button type="button" className="od-icon-btn" aria-label="Notifications" data-testid="officer-notifications">
              <BellIcon />
              <span className="od-icon-btn__badge">3</span>
            </button>
            <button type="button" className="od-help-btn" data-testid="officer-help">
              <HelpCircleIcon />
              <span>Help</span>
            </button>
            <span className="od-topbar__divider" aria-hidden="true" />
            <button
              type="button"
              className="od-user-menu"
              onClick={() => navigate("/profile")}
              data-testid="officer-user-menu"
            >
              <span className="od-user-menu__avatar">{firstName.charAt(0).toUpperCase()}</span>
              <span className="od-user-menu__text">
                <span className="od-user-menu__name">{user?.name ?? roleLabel}</span>
                <span className="od-user-menu__id">Officer ID: {officerId}</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="od-shell">
        <nav className="od-sidebar" aria-label="Officer navigation">
          <div className="od-sidebar__nav">
            {OFFICER_NAV_ITEMS.map(({ id, label, route, Icon, expandable }) => (
              <Link
                key={id}
                to={route}
                className={`od-sidebar__link${id === activeNavId ? " od-sidebar__link--active" : ""}`}
                data-testid={`officer-nav-${id}`}
              >
                <span className="od-sidebar__icon"><Icon /></span>
                <span className="od-sidebar__label">{label}</span>
                {expandable && <span className="od-sidebar__chevron"><ChevronRightIcon /></span>}
              </Link>
            ))}
          </div>

          <div className="od-sidebar__status">
            <span className="od-sidebar__status-icon"><ShieldCheckIcon /></span>
            <div>
              <p className="od-sidebar__status-title">System Status</p>
              <p className="od-sidebar__status-value"><span className="od-sidebar__status-dot" /> All Systems Operational</p>
            </div>
          </div>
        </nav>

        <main id="od-main" className="od-main">
          {children}
        </main>
      </div>
    </div>
  );
}
