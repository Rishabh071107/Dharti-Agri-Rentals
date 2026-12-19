import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import DashboardLayout from './components/layout/DashboardLayout';
import { Card, Badge, Loader } from './components/ui';
import { ROLES, getDashboardRouteForRole } from './config/navigation';
import InvoicesPage from './features/invoices/pages/InvoicesPage';
import InvoiceDetailPage from './features/invoices/pages/InvoiceDetailPage';
import PaymentsPage from './features/payments/pages/PaymentsPage';
import PaymentDetailPage from './features/payments/pages/PaymentDetailPage';
import MaintenancePage from './features/maintenance/pages/MaintenancePage';
import MaintenanceDetailPage from './features/maintenance/pages/MaintenanceDetailPage';
import FuelPage from './features/fuel/pages/FuelPage';
import PayrollPage from './features/payroll/pages/PayrollPage';
import PayrollDetailPage from './features/payroll/pages/PayrollDetailPage';
import SubsidiesPage from './features/subsidies/pages/SubsidiesPage';
import SubsidyDetailPage from './features/subsidies/pages/SubsidyDetailPage';
import OwnerDashboardPage from './features/analytics/pages/OwnerDashboardPage';
import ManagerDashboardPage from './features/analytics/pages/ManagerDashboardPage';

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
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/reports"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <OwnerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/finance"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <InvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/invoices"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <InvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/invoices/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <InvoiceDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/payments"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/payments/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <PaymentDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/maintenance"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <MaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/maintenance/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <MaintenanceDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/fuel"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <FuelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/payroll"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <PayrollPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/payroll/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <PayrollDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/subsidies"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <SubsidiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/subsidies/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OWNER]}>
                <SubsidyDetailPage />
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
                <ManagerDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/invoices"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <InvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/invoices/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <InvoiceDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/payments"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/payments/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <PaymentDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/maintenance"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <MaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/maintenance/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <MaintenanceDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/fuel"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <FuelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/payroll"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <PayrollPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/payroll/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <PayrollDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/subsidies"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <SubsidiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/manager/subsidies/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MANAGER]}>
                <SubsidyDetailPage />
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
            path="/operator/fuel"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <FuelPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operator/payroll"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <PayrollPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/operator/payroll/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.OPERATOR]}>
                <PayrollDetailPage />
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
            path="/farmer/invoices"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <InvoicesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/invoices/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <InvoiceDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/payments"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <PaymentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/farmer/payments/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.FARMER]}>
                <PaymentDetailPage />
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
            path="/mechanic/dashboard"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MECHANIC]}>
                <MaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mechanic/maintenance"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MECHANIC]}>
                <MaintenancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mechanic/maintenance/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.MECHANIC]}>
                <MaintenanceDetailPage />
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
