import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AuthShield({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="boot" data-testid="auth-loading">
        <div className="boot__spinner" />
        <div className="boot__label">restoring session…</div>
      </div>
    );
  }
  if (!user) {
    // Logging out (or hitting a protected page while signed out) lands on
    // the Officer Welcome page, not the bare login form — it already
    // carries a prominent "Officer Login" call to action.
    return <Navigate to="/" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}
