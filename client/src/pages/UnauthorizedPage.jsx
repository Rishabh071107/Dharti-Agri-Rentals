import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardRouteForRole } from '../config/navigation';

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const dashboardPath = getDashboardRouteForRole(user?.role);

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-brand">Dharti Agri Rentals</span>
          <h1>Access Denied</h1>
          <p>
            Your role ({user?.role || 'Unknown'}) does not have permission to view this page.
          </p>
        </div>

        <div className="auth-form">
          <Link to={dashboardPath} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
            Return to My Dashboard
          </Link>
          <button type="button" className="btn-secondary" onClick={logout}>
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
