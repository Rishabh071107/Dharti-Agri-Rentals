export const ROLES = Object.freeze({
  OWNER: 'OWNER',
  MANAGER: 'MANAGER',
  OPERATOR: 'OPERATOR',
  FARMER: 'FARMER',
  MECHANIC: 'MECHANIC',
});

export const ROLE_DASHBOARD_ROUTES = Object.freeze({
  [ROLES.OWNER]: '/owner/dashboard',
  [ROLES.MANAGER]: '/manager/dashboard',
  [ROLES.OPERATOR]: '/operator/dashboard',
  [ROLES.FARMER]: '/farmer/dashboard',
  [ROLES.MECHANIC]: '/mechanic/dashboard',
});

export function getDashboardRouteForRole(role) {
  return ROLE_DASHBOARD_ROUTES[role] || '/login';
}

export const ROLE_NAV_ITEMS = Object.freeze({
  [ROLES.OWNER]: [
    { label: 'Overview', path: '/owner/dashboard' },
    { label: 'Bookings', path: '/owner/bookings' },
    { label: 'Machinery', path: '/owner/machinery' },
    { label: 'Farmers', path: '/owner/farmers' },
    { label: 'Jobs', path: '/owner/jobs' },
    { label: 'Finance', path: '/owner/finance' },
    { label: 'Reports', path: '/owner/reports' },
    { label: 'Maintenance', path: '/owner/maintenance' },
    { label: 'Settings', path: '/owner/settings' },
  ],
  [ROLES.MANAGER]: [
    { label: 'Overview', path: '/manager/dashboard' },
    { label: 'Booking Requests', path: '/manager/bookings' },
    { label: 'Scheduling', path: '/manager/scheduling' },
    { label: 'Machinery', path: '/manager/machinery' },
    { label: 'Farmers', path: '/manager/farmers' },
    { label: 'Job Management', path: '/manager/jobs' },
    { label: 'Invoices', path: '/manager/invoices' },
    { label: 'Maintenance', path: '/manager/maintenance' },
  ],
  [ROLES.OPERATOR]: [
    { label: 'My Assignments', path: '/operator/dashboard' },
    { label: 'Job History', path: '/operator/history' },
  ],
  [ROLES.FARMER]: [
    { label: 'My Dashboard', path: '/farmer/dashboard' },
    { label: 'Request Machinery', path: '/farmer/bookings/new' },
    { label: 'My Bookings', path: '/farmer/bookings' },
    { label: 'My Fields', path: '/farmer/fields' },
    { label: 'Invoices & Payments', path: '/farmer/invoices' },
    { label: 'Profile', path: '/farmer/profile' },
  ],
  [ROLES.MECHANIC]: [
    { label: 'Maintenance Dashboard', path: '/mechanic/dashboard' },
    { label: 'Assigned Tasks', path: '/mechanic/maintenance' },
    { label: 'Machinery', path: '/mechanic/machinery' },
  ],
});
