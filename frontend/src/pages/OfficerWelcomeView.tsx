import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { resolvePostLoginPath } from "../lib/authRedirect";
import governmentLogo from "../assets/government-karnataka-logo.png";
import officerHero from "../assets/property_tax_officer_hero_exact.svg";

/* ── Inline SVG icons ──────────────────────────────────────────────────── */
function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
      <path d="m9 12 2 2 4-4"/>
    </svg>
  );
}

function CheckBadgeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="currentColor" />
      <path d="m7.75 12.5 2.75 2.75 5.75-6" fill="none" stroke="#fff" strokeWidth="2"
            strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"/>
      <polyline points="12 5 19 12 12 19"/>
    </svg>
  );
}

function GridIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
      <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      <polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  );
}

function FileTextIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
    </svg>
  );
}

function BarChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="20" x2="12" y2="10"/>
      <line x1="18" y1="20" x2="18" y2="4"/>
      <line x1="6" y1="20" x2="6" y2="16"/>
    </svg>
  );
}

function CheckCircleIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
      <polyline points="22 4 12 14.01 9 11.01"/>
    </svg>
  );
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/>
      <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
    </svg>
  );
}

function DatabaseIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="5" rx="9" ry="3"/>
      <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/>
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
    </svg>
  );
}

function GitBranchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="6" y1="3" x2="6" y2="15"/>
      <circle cx="18" cy="6" r="3"/>
      <circle cx="6" cy="18" r="3"/>
      <path d="M18 9a9 9 0 0 1-9 9"/>
    </svg>
  );
}

function ZapIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
    </svg>
  );
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
      <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  );
}

function BookOpenIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3"/>
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="12" x2="21" y2="12"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <line x1="3" y1="18" x2="21" y2="18"/>
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"/>
      <line x1="6" y1="6" x2="18" y2="18"/>
    </svg>
  );
}

/* ── Data ──────────────────────────────────────────────────────────────── */
const MODULES = [
  { id:"assessment",   title:"Assessment Management",       desc:"Create, review, and update property assessments and valuations.",                     Icon:HomeIcon,        route:"/map"         },
  { id:"records",      title:"Property Records",            desc:"Search and manage property details, ownership, and supporting documents.",             Icon:FileTextIcon,    route:"/datasets"    },
  { id:"collections",  title:"Collection Monitoring",       desc:"Track collections, outstanding dues, and payment status.",                             Icon:BarChartIcon,    route:"/analytics"   },
  { id:"verification", title:"Receipt Verification",        desc:"Verify and validate receipts and payment transactions.",                               Icon:CheckCircleIcon, route:"/layer-review"},
  { id:"grievances",   title:"Grievances & Service Requests",desc:"Review and resolve citizen requests and grievances.",                                 Icon:HeadsetIcon,     route:"/grievance"   },
];

const BENEFITS = [
  { id:"secure",      title:"Secure Access",            desc:"Role-based access with strong authentication to protect official data and actions.",                            Icon:ShieldCheckIcon },
  { id:"transparent", title:"Transparent Workflow",     desc:"Standardized processes for assessments, approvals, collections, and record management.",                       Icon:GitBranchIcon   },
  { id:"centralized", title:"Centralized Records",      desc:"Single source of truth for property, owner, assessments, collections, and receipts.",                          Icon:DatabaseIcon    },
  { id:"faster",      title:"Faster Administration",    desc:"Streamlined operations and real-time insights to improve efficiency and accountability.",                       Icon:ZapIcon         },
];

const ANNOUNCEMENTS = [
  { id:"circulars",   title:"Department Circulars",  desc:"View latest circulars, policy updates, and administrative orders.", Icon:BellIcon     },
  { id:"guidelines",  title:"Officer Guidelines",    desc:"Access SOPs, manuals, and guidelines for day-to-day operations.",  Icon:BookOpenIcon  },
  { id:"system",      title:"System Availability",   desc:"Check system status, maintenance schedule, and service advisories.", Icon:SettingsIcon },
  { id:"support",     title:"Help Desk Support",     desc:"Raise a ticket or get assistance from the support team.",           Icon:HeadsetIcon  },
];

/* ── Component ─────────────────────────────────────────────────────────── */
export default function OfficerWelcomeView() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  /* Enable vertical scroll on the welcome page (body is overflow:hidden by default) */
  useEffect(() => {
    document.body.classList.add("ow-scroll");
    return () => { document.body.classList.remove("ow-scroll"); };
  }, []);

  /* Authenticated users go straight to the Officer Dashboard */
  if (user) return <Navigate to={resolvePostLoginPath()} replace />;

  const scrollToServices = (e: React.MouseEvent) => {
    e.preventDefault();
    document.getElementById("ow-services")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="ow-page">
      <a className="ow-skip" href="#ow-main">Skip to main content</a>

      {/* ── HEADER ── */}
      <header className="ow-header">
        <div className="ow-header__inner">

          {/* Brand */}
          <div className="ow-brand">
            <img src={governmentLogo} alt="Government of Karnataka emblem" className="ow-brand__emblem" />
            <div className="ow-brand__text">
              <span className="ow-brand__name">Property Tax Collection System</span>
              <span className="ow-brand__portal">Officer Portal</span>
              <span className="ow-brand__official">Official Government Administration Portal</span>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="ow-nav" aria-label="Main navigation">
            <a href="/"         className="ow-nav__link ow-nav__link--active">Home</a>
            <a href="/map"      className="ow-nav__link">Assessment</a>
            <a href="/analytics"className="ow-nav__link">Collections</a>
            <a href="/datasets" className="ow-nav__link">Records</a>
            <a href="/analytics"className="ow-nav__link">Reports</a>
            <a href="/grievance"className="ow-nav__link">Help &amp; Support</a>
          </nav>

          {/* Login CTA */}
          <Link to="/login" className="ow-login-btn">
            <UserIcon />
            <span>Officer Login</span>
          </Link>

          {/* Hamburger */}
          <button className="ow-menu-btn" onClick={() => setMenuOpen(!menuOpen)}
                  aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <nav className="ow-mobile-menu" aria-label="Mobile navigation">
            <a href="/"          className="ow-mobile-menu__link ow-mobile-menu__link--active">Home</a>
            <a href="/map"       className="ow-mobile-menu__link">Assessment</a>
            <a href="/analytics" className="ow-mobile-menu__link">Collections</a>
            <a href="/datasets"  className="ow-mobile-menu__link">Records</a>
            <a href="/analytics" className="ow-mobile-menu__link">Reports</a>
            <a href="/grievance" className="ow-mobile-menu__link">Help &amp; Support</a>
            <Link to="/login" className="ow-mobile-menu__login">
              <UserIcon /><span>Officer Login</span>
            </Link>
          </nav>
        )}
      </header>

      {/* ── MAIN ── */}
      <main id="ow-main">

        {/* ── HERO ── */}
        <section className="ow-hero" aria-label="Officer Portal welcome">
          <div className="ow-hero__inner">

            {/* Left: text + actions */}
            <div className="ow-hero__content">
              <div className="ow-hero__trust" role="note">
                <CheckBadgeIcon />
                <span>Authorized. Secure. Accountable.</span>
              </div>

              <h1 className="ow-hero__heading">
                Welcome to the<br />
                Property Tax Collection System
              </h1>

              <p className="ow-hero__para">
                A secure internal platform for government officers to manage assessments, verify records,
                monitor collections, process receipts, handle service requests, and generate official reports.
              </p>

              <div className="ow-hero__actions">
                <Link to="/login" className="ow-btn ow-btn--primary">
                  <LockIcon />
                  <span>Officer Login</span>
                  <ArrowRightIcon />
                </Link>
                <button onClick={scrollToServices} className="ow-btn ow-btn--secondary">
                  <GridIcon />
                  <span>Access Services</span>
                  <ArrowRightIcon />
                </button>
              </div>
            </div>

            {/* Right: isometric illustration */}
            <div className="ow-hero__visual">
              <img
                src={officerHero}
                alt="Isometric officer-administration scene showing government buildings, property tax clipboard with verification checks, administrative dashboard monitor, records binders, and an authorized officer badge"
                className="ow-hero__illustration"
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </section>

        {/* ── CARDS + ANNOUNCEMENTS ── */}
        <div id="ow-services" className="ow-main">

          {/* Two-column row: Modules + Benefits */}
          <div className="ow-cards-row" role="region" aria-label="Officer modules and portal benefits">

            {/* Officer Modules card */}
            <div className="ow-card">
              <div className="ow-card__head">
                <h2 className="ow-card__title">Officer Modules</h2>
              </div>
              <div className="ow-card__body">
                {MODULES.map(({ id, title, desc, Icon, route }) => (
                  <Link key={id} to={route} className="ow-module">
                    <div className="ow-module__icon"><Icon /></div>
                    <div className="ow-module__text">
                      <p className="ow-module__title">{title}</p>
                      <p className="ow-module__desc">{desc}</p>
                    </div>
                    <div className="ow-module__arrow"><ArrowRightIcon /></div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Why Use This Portal card */}
            <div className="ow-card">
              <div className="ow-card__head">
                <h2 className="ow-card__title">Why Use This Portal</h2>
              </div>
              <div className="ow-benefits">
                {BENEFITS.map(({ id, title, desc, Icon }) => (
                  <div key={id} className="ow-benefit">
                    <div className="ow-benefit__icon"><Icon /></div>
                    <h3 className="ow-benefit__title">{title}</h3>
                    <p className="ow-benefit__desc">{desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Internal Announcements strip */}
          <div className="ow-announce-card" role="region" aria-label="Internal announcements">
            <div className="ow-announce__head">
              <h2 className="ow-announce__title">Internal Announcements &amp; Updates</h2>
            </div>
            <div className="ow-announce__grid">
              {ANNOUNCEMENTS.map(({ id, title, desc, Icon }) => (
                <div key={id} className="ow-announce__item">
                  <div className="ow-announce__icon"><Icon /></div>
                  <p className="ow-announce__item-title">{title}</p>
                  <p className="ow-announce__item-desc">{desc}</p>
                  <div className="ow-announce__arrow"><ArrowRightIcon /></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* ── FOOTER ── */}
      <footer className="ow-footer">
        <div className="ow-footer__inner">
          <div className="ow-footer__brand">
            <img src={governmentLogo} alt="" className="ow-footer__emblem" />
            <div className="ow-footer__brand-text">
              <span className="ow-footer__name">Property Tax Collection System</span>
              <span className="ow-footer__portal">Officer Portal</span>
            </div>
          </div>

          <nav className="ow-footer__nav" aria-label="Footer links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Use</a>
            <a href="#accessibility">Accessibility</a>
            <a href="#contact">Contact Us</a>
          </nav>

          <div className="ow-footer__security">
            <ShieldCheckIcon />
            <span>For authorized government officers only.</span>
          </div>
        </div>
        <p className="ow-footer__copy">&copy; 2026 Government of Karnataka. All rights reserved.</p>
      </footer>
    </div>
  );
}
