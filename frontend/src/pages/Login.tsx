import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../lib/api";
import { resolvePostLoginPath, debugAuthRedirect } from "../lib/authRedirect";
import governmentLogo from "../assets/government-karnataka-logo.png";
import officerPortalHero from "../assets/property_tax_office_buildings_exact.svg";

interface FieldState {
  touched: boolean;
  error: string | null;
}

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

const REMEMBERED_EMAIL_KEY = "davangere.rememberedEmail";

/* ── Inline SVG icons ──────────────────────────────────────────────────── */
function ShieldCheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="3" width="16" height="18" rx="1" />
      <path d="M9 8h1M14 8h1M9 12h1M14 12h1M9 21v-4h6v4" />
    </svg>
  );
}

function FolderLockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v2H4z" />
      <path d="M4 8v10a2 2 0 0 0 2 2h5" />
      <rect x="13" y="14" width="8" height="7" rx="1.5" />
      <path d="M15.5 14v-1.5a1.5 1.5 0 0 1 3 0V14" />
    </svg>
  );
}

function HeadsetIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
      <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
      <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

const DEPARTMENTS = [
  "Commissioner Office",
  "Revenue & Collections",
  "Assessment & Valuation",
  "Records & Documentation",
  "Grievance Cell",
  "Administration",
];

const FEATURES = [
  {
    id: "secure",
    title: "Role-Based Access",
    desc: "Access only what you need to perform your official duties.",
    Icon: ShieldCheckIcon,
  },
  {
    id: "records",
    title: "Protected Records",
    desc: "Safeguarding official data with strong security controls.",
    Icon: FolderLockIcon,
  },
  {
    id: "support",
    title: "Administrative Support",
    desc: "Tools and help to support your work efficiently.",
    Icon: HeadsetIcon,
  },
];

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const passwordChanged = searchParams.get("passwordChanged") === "1";

  const rememberedEmail = (() => {
    try {
      return window.localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? "";
    } catch {
      return "";
    }
  })();

  const [menuOpen, setMenuOpen] = useState(false);
  const [email, setEmail] = useState(rememberedEmail);
  const [password, setPassword] = useState("");
  const [department, setDepartment] = useState("");
  const [rememberDevice, setRememberDevice] = useState(!!rememberedEmail);
  const [showPw, setShowPw] = useState(false);
  const [emailState, setEmailState] = useState<FieldState>({ touched: false, error: null });
  const [pwState, setPwState] = useState<FieldState>({ touched: false, error: null });
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.add("ow-scroll");
    return () => { document.body.classList.remove("ow-scroll"); };
  }, []);

  useEffect(() => {
    // "Remember me" persists the sign-in session and the email address —
    // it never stores or prefills the password.
    setPassword("");
    setShowPw(false);
  }, []);

  // Single owner of post-login navigation: land on /map. We deliberately
  // ignore any preserved `location.state.from` so logging out of a page never
  // replays that route on the next login.
  useEffect(() => {
    if (user) {
      const destination = resolvePostLoginPath();
      debugAuthRedirect("post-login navigation", { destination, from: "login-effect" });
      navigate(destination, { replace: true });
    }
  }, [user, navigate]);

  function validate(): boolean {
    const emailError = validEmail(email) ? null : "Enter a valid officer ID or official email address.";
    const passwordError = password.length >= 4 ? null : "Password must be at least 4 characters.";
    setEmailState({ touched: true, error: emailError });
    setPwState({ touched: true, error: passwordError });
    return emailError === null && passwordError === null;
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setServerError(null);
    if (!validate()) return;
    setBusy(true);
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const loggedInUser = await login(normalizedEmail, password, rememberDevice);
      void loggedInUser;
      try {
        if (rememberDevice) {
          window.localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
        } else {
          window.localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        /* localStorage unavailable — remembering the email is best-effort */
      }
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.status === 401
            ? "Invalid email or password."
            : `${error.status} — ${error.message}`
          : (error as Error).message;
      setServerError(message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ow-page ow-login-page" data-testid="login-page">
      <a className="ow-skip" href="#ow-login-main">Skip to main content</a>

      {/* ── HEADER (shared with the officer welcome page) ── */}
      <header className="ow-header">
        <div className="ow-header__inner">
          <div className="ow-brand">
            <img src={governmentLogo} alt="Government of Karnataka emblem" className="ow-brand__emblem" />
            <div className="ow-brand__text">
              <span className="ow-brand__name">Property Tax Collection System</span>
              <span className="ow-brand__portal">Officer Portal</span>
              <span className="ow-brand__official">Official Government Administration Portal</span>
            </div>
          </div>

          <nav className="ow-nav" aria-label="Main navigation">
            <Link to="/" className="ow-nav__link ow-nav__link--active">Home</Link>
            <Link to="/map" className="ow-nav__link">Assessment</Link>
            <Link to="/analytics" className="ow-nav__link">Collections</Link>
            <Link to="/datasets" className="ow-nav__link">Records</Link>
            <Link to="/analytics" className="ow-nav__link">Reports</Link>
            <Link to="/grievance" className="ow-nav__link">Help &amp; Support</Link>
          </nav>

          <Link to="/login" className="ow-login-btn">
            <UserIcon />
            <span>Officer Login</span>
          </Link>

          <button className="ow-menu-btn" onClick={() => setMenuOpen(!menuOpen)}
                  aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
            {menuOpen ? <XIcon /> : <MenuIcon />}
          </button>
        </div>

        {menuOpen && (
          <nav className="ow-mobile-menu" aria-label="Mobile navigation">
            <Link to="/" className="ow-mobile-menu__link ow-mobile-menu__link--active">Home</Link>
            <Link to="/map" className="ow-mobile-menu__link">Assessment</Link>
            <Link to="/analytics" className="ow-mobile-menu__link">Collections</Link>
            <Link to="/datasets" className="ow-mobile-menu__link">Records</Link>
            <Link to="/analytics" className="ow-mobile-menu__link">Reports</Link>
            <Link to="/grievance" className="ow-mobile-menu__link">Help &amp; Support</Link>
            <Link to="/login" className="ow-mobile-menu__login">
              <UserIcon /><span>Officer Login</span>
            </Link>
          </nav>
        )}
      </header>

      {/* ── MAIN ── */}
      <main id="ow-login-main">
        <section className="ow-login-hero" aria-label="Officer sign in">
          <div className="ow-login-hero__inner">

            {/* Left: copy + features + illustration */}
            <div className="ow-login-hero__content">
              <div className="ow-hero__trust" role="note">
                <ShieldCheckIcon />
                <span>Authorized. Secure. Accountable.</span>
              </div>

              <h1 className="ow-login-hero__heading">Secure Officer Login</h1>

              <p className="ow-login-hero__para">
                Authorized officers can sign in to manage assessments, verify records,
                monitor collections, process receipts, and access administrative
                services securely.
              </p>

              <div className="ow-login-features">
                {FEATURES.map(({ id, title, desc, Icon }) => (
                  <div key={id} className="ow-login-feature">
                    <div className="ow-login-feature__icon"><Icon /></div>
                    <p className="ow-login-feature__title">{title}</p>
                    <p className="ow-login-feature__desc">{desc}</p>
                  </div>
                ))}
              </div>

              <div className="ow-login-hero__visual">
                <img
                  src={officerPortalHero}
                  alt="Isometric illustration of government office buildings, a residential property, a property tax record document, and an administrative dashboard"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>

            {/* Right: sign-in card */}
            <section className="ow-login-card" aria-labelledby="login-title">
              <div className="ow-login-card__icon"><LockIcon /></div>
              <h2 className="ow-login-card__title" id="login-title">Officer Sign In</h2>
              <p className="ow-login-card__subtitle">Access the Property Tax Officer Portal</p>

              <form onSubmit={submit} className="ow-login-form" data-testid="login-form" noValidate autoComplete="off">
                <div className="ow-login-field">
                  <label className="ow-login-label" htmlFor="email">Officer ID or Official Email</label>
                  <div className="ow-login-input-shell">
                    <span className="ow-login-input-shell__icon"><UserIcon /></span>
                    <input
                      id="email"
                      data-testid="input-email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your officer ID or official email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      onBlur={() =>
                        setEmailState({
                          touched: true,
                          error: validEmail(email) ? null : "Enter a valid officer ID or official email address.",
                        })
                      }
                      disabled={busy}
                      className={`ow-login-input ${emailState.touched ? (emailState.error ? "ow-login-input--error" : "ow-login-input--success") : ""}`}
                      aria-invalid={!!emailState.error}
                      aria-describedby={emailState.error ? "email-error" : undefined}
                    />
                  </div>
                  {emailState.touched && emailState.error && (
                    <span className="ow-login-error" id="email-error" data-testid="err-email">{emailState.error}</span>
                  )}
                </div>

                <div className="ow-login-field">
                  <label className="ow-login-label" htmlFor="password">Password</label>
                  <div className="ow-login-input-shell">
                    <span className="ow-login-input-shell__icon"><LockIcon /></span>
                    <input
                      id="password"
                      data-testid="input-password"
                      type={showPw ? "text" : "password"}
                      autoComplete="off"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      onBlur={() =>
                        setPwState({
                          touched: true,
                          error: password.length >= 4 ? null : "Password must be at least 4 characters.",
                        })
                      }
                      disabled={busy}
                      className={`ow-login-input ${pwState.touched ? (pwState.error ? "ow-login-input--error" : "ow-login-input--success") : ""}`}
                      aria-invalid={!!pwState.error}
                      aria-describedby={pwState.error ? "password-error" : undefined}
                    />
                    <button
                      type="button"
                      className="ow-login-eye-btn"
                      onClick={() => setShowPw((visible) => !visible)}
                      data-testid="toggle-password-visibility"
                      aria-label={showPw ? "Hide password" : "Show password"}
                      aria-pressed={showPw}
                    >
                      {showPw ? (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.5 10.5 0 0 1 12 5c4.5 0 8.3 2.9 9.5 7a10.5 10.5 0 0 1-2.2 3.8M6.6 6.6A10 10 0 0 0 2.5 12c1.2 4.1 5 7 9.5 7 1 0 2-.1 2.9-.4" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M2.5 12C3.7 7.9 7.5 5 12 5s8.3 2.9 9.5 7c-1.2 4.1-5 7-9.5 7S3.7 16.1 2.5 12Z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                  {pwState.touched && pwState.error && (
                    <span className="ow-login-error" id="password-error" data-testid="err-password">{pwState.error}</span>
                  )}
                </div>

                <div className="ow-login-field">
                  <label className="ow-login-label" htmlFor="department">Department / Office</label>
                  <div className="ow-login-input-shell ow-login-select-shell">
                    <span className="ow-login-input-shell__icon"><BuildingIcon /></span>
                    <select
                      id="department"
                      data-testid="input-department"
                      value={department}
                      onChange={(event) => setDepartment(event.target.value)}
                      disabled={busy}
                      className="ow-login-input ow-login-select"
                    >
                      <option value="">Select your department or office</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    <span className="ow-login-select-caret"><ChevronDownIcon /></span>
                  </div>
                </div>

                <div className="ow-login-row">
                  <label className="ow-login-remember">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(event) => setRememberDevice(event.target.checked)}
                      disabled={busy}
                    />
                    <span className="ow-login-remember__box"><CheckIcon /></span>
                    <span>Remember me</span>
                  </label>
                  <button type="button" className="ow-login-forgot">Forgot Password?</button>
                </div>

                {passwordChanged && (
                  <div className="ow-login-alert ow-login-alert--success" data-testid="password-changed-message" role="status">
                    Password changed successfully. Sign in using your new password.
                  </div>
                )}

                {serverError && (
                  <div className="ow-login-alert" data-testid="login-error" role="alert">
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M12 7v6M12 17h.01" />
                    </svg>
                    {serverError}
                  </div>
                )}

                <button type="submit" className="ow-btn ow-btn--primary ow-login-submit" disabled={busy} data-testid="submit-login">
                  {busy ? (
                    <span className="ow-login-spinner-wrap">
                      <span className="ow-login-spinner" />
                      Signing in...
                    </span>
                  ) : (
                    <>
                      <span>Sign In to Portal</span>
                      <ArrowRightIcon />
                    </>
                  )}
                </button>

                <Link to="/grievance" className="ow-btn ow-btn--secondary ow-login-help">
                  <HeadsetIcon />
                  <span>Need Help? Contact Support</span>
                </Link>
              </form>

              <p className="ow-login-card__footnote">
                <ShieldCheckIcon />
                <span>Protected by secure government authentication</span>
              </p>
            </section>
          </div>
        </section>
      </main>

      {/* ── FOOTER (shared with the officer welcome page) ── */}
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
