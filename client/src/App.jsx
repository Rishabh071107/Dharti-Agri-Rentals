import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

function WorkspaceShell() {
  const { user, logout } = useAuth();

  return (
    <main className="app-shell">
      <div className="shell-header">
        <div>
          <h1>Dharti Agri Rentals</h1>
          <p>
            Signed in as <strong>{user?.name}</strong> ({user?.role})
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={logout}>
          Sign Out
        </button>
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
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <WorkspaceShell />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
