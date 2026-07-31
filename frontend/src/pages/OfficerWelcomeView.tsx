import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import davanagereLogo from "../assets/davanagere-corporation-logo.png";
import officerHeroIllustration from "../assets/officer-portal-hero.svg";

// Icon components
function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function FileTextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function BarChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
  );
}

function GitBranchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="6" y1="3" x2="6" y2="15" />
      <circle cx="18" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M18 9a9 9 0 0 1-9 9" />
    </svg>
  );
}

function ZapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function BookOpenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v6m0 6v6m5.66-15a12 12 0 0 1 0 12m-11.32 0a12 12 0 0 1 0-12" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

// Officer modules data
const OFFICER_MODULES = [
  {
    id: "assessment",
    title: "Assessment Management",
    description: "Create, review, and update property assessments and valuations.",
    icon: HomeIcon,
    route: "/map",
  },
  {
    id: "records",
    title: "Property Records",
    description: "Search and manage property details, ownership, and supporting documents.",
    icon: FileTextIcon,
    route: "/datasets",
  },
  {
    id: "collections",
    title: "Collection Monitoring",
    description: "Track collections, outstanding dues, and payment status.",
    icon: BarChartIcon,
    route: "/analytics",
  },
  {
    id: "verification",
    title: "Receipt Verification",
    description: "Verify and validate receipts and payment transactions.",
    icon: CheckCircleIcon,
    route: "/layer-review",
  },
  {
    id: "grievances",
    title: "Grievances & Service Requests",
    description: "Review and resolve citizen requests and grievances.",
    icon: HeadsetIcon,
    route: "/grievance",
  },
];

// Portal benefits data
const PORTAL_BENEFITS = [
  {
    id: "secure",
    title: "Secure Access",
    description: "Role-based access with strong authentication to protect official data and actions.",
    icon: ShieldCheckIcon,
  },
  {
    id: "transparent",
    title: "Transparent Workflow",
    description: "Standardized processes for assessments, approvals, collections, and record management.",
    icon: GitBranchIcon,
  },
  {
    id: "centralized",
    title: "Centralized Records",
    description: "Single source of truth for property, owner, assessments, collections, and receipts.",
    icon: DatabaseIcon,
    },
  {
    id: "faster",
    title: "Faster Administration",
    description: "Streamlined operations and real-time insights to improve efficiency and accountability.",
    icon: ZapIcon,
  },
];

// Announcements data
const ANNOUNCEMENTS = [
  {
    id: "circulars",
    title: "Department Circulars",
    description: "View latest circulars, policy updates, and administrative orders.",
    icon: BellIcon,
  },
  {
    id: "guidelines",
    title: "Officer Guidelines",
    description: "Access SOPs, manuals, and guidelines for day-to-day operations.",
    icon: BookOpenIcon,
  },
  {
    id: "system",
    title: "System Availability",
    description: "Check system status, maintenance schedule, and service advisories.",
    icon: SettingsIcon,
  },
  {
    id: "support",
    title: "Help Desk Support",
    description: "Raise a ticket or get assistance from the support team.",
    icon: HeadsetIcon,
  },
];

export default function OfficerWelcomeView() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    document.body.classList.add("officer-welcome-scroll");
    return () => {
      document.body.classList.remove("officer-welcome-scroll");
    };
  }, []);

  if (user) {
    return <Navigate to="/map" replace />;
  }

  const scrollToServices = (e: React.MouseEvent) => {
    e.preventDefault();
    const servicesSection = document.getElementById("officer-services");
    if (servicesSection) {
      servicesSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="officer-welcome-page">
      <a className="officer-welcome-skip" href="#main">Skip to content</a>

      {/* Header */}
      <header className="officer-header">
        <div className="officer-header__inner">
          <div className="officer-header__left">
            <div className="officer-header__brand">
              <img src={davanagereLogo} alt="" className="officer-header__emblem" />
              <div className="officer-header__brand-text">
                <span className="officer-header__title">Property Tax Collection System</span>
                <span className="officer-header__subtitle">Officer Portal</span>
                <span className="officer-header__badge">Official Government Administration Portal</span>
              </div>
            </div>
          </div>

          <nav className="officer-header__nav" aria-label="Main navigation">
            <a href="/" className="officer-nav-link officer-nav-link--active">Home</a>
            <a href="/map" className="officer-nav-link">Assessment</a>
            <a href="/analytics" className="officer-nav-link">Collections</a>
            <a href="/datasets" className="officer-nav-link">Records</a>
            <a href="/analytics" className="officer-nav-link">Reports</a>
            <a href="/grievance" className="officer-nav-link">Help & Support</a>
          </nav>

          <div className="officer-header__right">
            <Link to="/login" className="officer-login-btn">
              <UserIcon />
              <span>Officer Login</span>
            </Link>

            <button
              className="officer-mobile-menu-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <XIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="officer-mobile-menu">
            <a href="/" className="officer-mobile-link officer-mobile-link--active">Home</a>
            <a href="/map" className="officer-mobile-link">Assessment</a>
            <a href="/analytics" className="officer-mobile-link">Collections</a>
            <a href="/datasets" className="officer-mobile-link">Records</a>
            <a href="/analytics" className="officer-mobile-link">Reports</a>
            <a href="/grievance" className="officer-mobile-link">Help & Support</a>
            <Link to="/login" className="officer-mobile-login">
              <UserIcon />
              <span>Officer Login</span>
            </Link>
          </div>
        )}
      </header>

      <main id="main" className="officer-welcome-main">
        {/* Hero Section */}
        <section className="officer-hero">
          <div className="officer-hero__container">
            <div className="officer-hero__content">
              <div className="officer-hero__trust-label">
                <ShieldCheckIcon />
                <span>Authorized. Secure. Accountable.</span>
              </div>

              <h1 className="officer-hero__heading">
                Welcome to the<br />
                Property Tax Officer Portal
              </h1>

              <p className="officer-hero__text">
                A secure internal platform for government officers to manage assessments, verify records, 
                monitor collections, process receipts, handle service requests, and generate official reports.
              </p>

              <div className="officer-hero__actions">
                <Link to="/login" className="officer-btn officer-btn--primary">
                  <LockIcon />
                  <span>Officer Login</span>
                  <ArrowRightIcon />
                </Link>
                <button onClick={scrollToServices} className="officer-btn officer-btn--secondary">
                  <GridIcon />
                  <span>Access Services</span>
                  <ArrowRightIcon />
                </button>
              </div>
            </div>

            <div className="officer-hero__visual">
              <img 
                src={officerHeroIllustration}
                alt="Property tax administration illustration showing residential and government buildings with administrative documents and verification systems"
                className="officer-hero__illustration"
              />
            </div>
          </div>
        </section>

        {/* Officer Modules and Benefits Section */}
        <section id="officer-services" className="officer-services">
          <div className="officer-services__container">
            <div className="officer-services__grid">
              {/* Officer Modules Panel */}
              <div className="officer-panel">
                <div className="officer-panel__header">
                  <div className="officer-panel__accent" />
                  <h2 className="officer-panel__title">Officer Modules</h2>
                </div>
                <div className="officer-panel__body">
                  {OFFICER_MODULES.map((module) => (
                    <Link
                      key={module.id}
                      to={module.route}
                      className="officer-module-row"
                    >
                      <div className="officer-module-row__icon">
                        <module.icon />
                      </div>
                      <div className="officer-module-row__content">
                        <h3 className="officer-module-row__title">{module.title}</h3>
                        <p className="officer-module-row__description">{module.description}</p>
                      </div>
                      <div className="officer-module-row__arrow">
                        <ArrowRightIcon />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              {/* Why Use This Portal Panel */}
              <div className="officer-panel">
                <div className="officer-panel__header">
                  <div className="officer-panel__accent" />
                  <h2 className="officer-panel__title">Why Use This Portal</h2>
                </div>
                <div className="officer-panel__body">
                  <div className="officer-benefits-grid">
                    {PORTAL_BENEFITS.map((benefit) => (
                      <div key={benefit.id} className="officer-benefit">
                        <div className="officer-benefit__icon">
                          <benefit.icon />
                        </div>
                        <h3 className="officer-benefit__title">{benefit.title}</h3>
                        <p className="officer-benefit__description">{benefit.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Internal Announcements Section */}
        <section className="officer-announcements">
          <div className="officer-announcements__container">
            <div className="officer-panel">
              <div className="officer-panel__header">
                <div className="officer-panel__accent" />
                <h2 className="officer-panel__title">Internal Announcements & Updates</h2>
              </div>
              <div className="officer-panel__body">
                <div className="officer-announcements-grid">
                  {ANNOUNCEMENTS.map((announcement, index) => (
                    <div key={announcement.id} className="officer-announcement">
                      <div className="officer-announcement__icon">
                        <announcement.icon />
                      </div>
                      <h3 className="officer-announcement__title">{announcement.title}</h3>
                      <p className="officer-announcement__description">{announcement.description}</p>
                      {index < ANNOUNCEMENTS.length - 1 && (
                        <div className="officer-announcement__divider" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="officer-footer">
        <div className="officer-footer__container">
          <div className="officer-footer__top">
            <div className="officer-footer__brand">
              <img src={davanagereLogo} alt="" className="officer-footer__emblem" />
              <div className="officer-footer__brand-text">
                <span className="officer-footer__title">Property Tax Collection System</span>
                <span className="officer-footer__subtitle">Officer Portal</span>
              </div>
            </div>

            <nav className="officer-footer__nav" aria-label="Footer navigation">
              <a href="#privacy">Privacy Policy</a>
              <a href="#terms">Terms of Use</a>
              <a href="#accessibility">Accessibility</a>
              <a href="#contact">Contact Us</a>
            </nav>

            <div className="officer-footer__security">
              <ShieldCheckIcon />
              <span>For authorized government officers only.</span>
            </div>
          </div>

          <div className="officer-footer__bottom">
            <p>&copy; 2026 Government of Karnataka. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
