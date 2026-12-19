import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import FarmersListPage from './pages/farmers/FarmersListPage';
import FarmerDetailPage from './pages/farmers/FarmerDetailPage';
import FieldsPage from './pages/fields/FieldsPage';
import MachineryListPage from './pages/machinery/MachineryListPage';
import MachineryDetailPage from './pages/machinery/MachineryDetailPage';
import BookingsPage from './pages/bookings/BookingsPage';
import SchedulingPage from './pages/scheduling/SchedulingPage';
import JobsPage from './pages/jobs/JobsPage';
import OperatorDashboardPage from './pages/operator/OperatorDashboardPage';
import OperationalDashboardPage from './pages/dashboard/OperationalDashboardPage';
import DashboardLayout from './components/layout/DashboardLayout';
import { Card, Badge, Loader } from './components/ui';
import { ROLES, getDashboardRouteForRole } from './config/navigation';

function RoleHomeRedirect() {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return <Loader label="Checking session..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Navigate to={getDashboardRouteForRole(user?.role)} replace />;
}

function RoleWorkspacePlaceholder({ title }) {
  const { user } = useAuth();

  return (
    <DashboardLayout
      title={title}
      subtitle="Shared application shell and design system foundation"
    >
      <Card
        title="Workspace Foundation Ready"
        actions={<Badge variant="primary">{user?.role}</Badge>}
      >
        <p className="text-sm text-muted">
          Welcome, <strong>{user?.name}</strong>. Business modules for this role will be attached
          here in subsequent development phases.
        </p>
      </Card>
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <OperationalDashboardPage title="Owner Overview" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/farmers"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <FarmersListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/farmers/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <FarmerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/fields"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <FieldsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/machinery"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <MachineryListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/machinery/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <MachineryDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/bookings"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/scheduling"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <SchedulingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/jobs"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <JobsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/*"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <RoleWorkspacePlaceholder title="Owner Workspace" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <OperationalDashboardPage title="Manager Overview" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/farmers"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <FarmersListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/farmers/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <FarmerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/fields"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <FieldsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/machinery"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <MachineryListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/machinery/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <MachineryDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/bookings"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/scheduling"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <SchedulingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/jobs"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <JobsPage />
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
            path="/operator/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <OperatorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operator/history"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <OperatorDashboardPage historyOnly />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operator/*"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <OperatorDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <OperationalDashboardPage title="My Dashboard" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/profile"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <FarmerDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/fields"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <FieldsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/bookings"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/bookings/new"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <BookingsPage openCreateByDefault />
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
    </LanguageProvider>
  );
}
