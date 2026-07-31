import { Link } from "react-router-dom";
import cmPhoto from "../../assets/cm.jpeg";
import deputyCmPhoto from "../../assets/deputy-cm.jpg";
import karnatakaLogo from "../../assets/government-karnataka-logo.png";

type PublicPortalHeaderProps = {
  showLoginAction?: boolean;
};

function LoginGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14 8V5.75A2.75 2.75 0 0 0 11.25 3H5.75A2.75 2.75 0 0 0 3 5.75v12.5A2.75 2.75 0 0 0 5.75 21h5.5A2.75 2.75 0 0 0 14 18.25V16" />
      <path d="M10 12h11m-4-4 4 4-4 4" />
    </svg>
  );
}

const OFFICIALS = [
  { label: "CM", photo: cmPhoto, alt: "CM" },
  { label: "DCM", photo: deputyCmPhoto, alt: "Deputy CM" },
] as const;

export function PublicPortalHeader({ showLoginAction = false }: PublicPortalHeaderProps) {
  return (
    <header className="public-portal-header">
      <div className="public-portal-header__accent" />
      <div className="public-portal-header__inner">
        <div className="public-portal-header__agencies" aria-label="Government agencies">
          <div className="portal-agency">
            <span className="portal-agency__mark portal-agency__mark--karnataka">
              <img src={karnatakaLogo} alt="Government of Karnataka" />
            </span>
            <span>Government of<br />Karnataka</span>
          </div>
        </div>

        <Link to="/" className="public-portal-header__identity" aria-label="Property Tax Collection System home">
          <span className="public-portal-header__title">Property Tax Collection System</span>
          <span className="public-portal-header__subtitle">
            Government of Karnataka
          </span>
        </Link>

        <div className="public-portal-header__right">
          <div className="portal-officials" aria-label="Government leadership">
            {OFFICIALS.map((official) => (
              <div className="portal-official" key={official.label}>
                <span className="portal-official__avatar">
                  <img src={official.photo} alt={official.alt} />
                </span>
                <span>{official.label}</span>
              </div>
            ))}
          </div>

          {showLoginAction && (
            <Link to="/login" className="portal-header-login" data-testid="welcome-login">
              <LoginGlyph />
              <span>Officer Login</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
