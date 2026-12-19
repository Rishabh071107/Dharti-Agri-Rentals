import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import {
  ROLES,
  ROLE_NAV_ITEMS,
  getDashboardRouteForRole,
} from './config/navigation';

function RoleHomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        <p>Checking session...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardRouteForRole(user?.role)} replace />;
}

function RoleWorkspacePlaceholder({ title }) {
  const { user, logout } = useAuth();
  const navItems = ROLE_NAV_ITEMS[user?.role] || [];

  return (
    <main className="app-shell">
      <div className="shell-header">
        <div>
          <h1>{title}</h1>
          <p>
            Signed in as <strong>{user?.name}</strong> ({user?.role})
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={logout}>
          Sign Out
        </button>
      </div>
      <div style={{ marginTop: '20px', borderTop: '1px solid #dee2e6', paddingTop: '16px' }}>
        <p style={{ fontSize: '13px', color: '#6c757d', marginBottom: '8px' }}>
          Permitted navigation items for {user?.role}:
        </p>
        <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', listStyle: 'none' }}>
          {navItems.map((item) => (
            <li
              key={item.path}
              style={{
                fontSize: '13px',
                padding: '4px 10px',
                backgroundColor: '#f3e9f1',
                color: '#714b67',
                borderRadius: '999px',
              }}
            >
              {item.label}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route
          path="/owner/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
              <RoleWorkspacePlaceholder title="Owner Workspace" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
              <RoleWorkspacePlaceholder title="Manager Workspace" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/operator/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
              <RoleWorkspacePlaceholder title="Operator Workspace" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/farmer/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
              <RoleWorkspacePlaceholder title="Farmer Workspace" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mechanic/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.MECHANIC]}>
              <RoleWorkspacePlaceholder title="Mechanic Workspace" />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<RoleHomeRedirect />} />
        <Route path="*" element={<RoleHomeRedirect />} />
      </Routes>
    </AuthProvider>
  );
}
