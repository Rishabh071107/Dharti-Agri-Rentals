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
    { group: 'OVERVIEW', label: 'Dashboard', shortLabel: 'Dashboard', path: '/owner/dashboard' },
    { group: 'OPERATIONS', label: 'Bookings', shortLabel: 'Bookings', path: '/owner/bookings' },
    { group: 'OPERATIONS', label: 'Scheduling', shortLabel: 'Scheduling', path: '/owner/scheduling' },
    { group: 'OPERATIONS', label: 'Machinery', shortLabel: 'Machinery', path: '/owner/machinery' },
    { group: 'OPERATIONS', label: 'Farmers', shortLabel: 'Farmers', path: '/owner/farmers' },
    { group: 'OPERATIONS', label: 'Fields', shortLabel: 'Fields', path: '/owner/fields' },
    { group: 'OPERATIONS', label: 'Jobs', shortLabel: 'Jobs', path: '/owner/jobs' },
    { group: 'FINANCE & FLEET', label: 'Finance', shortLabel: 'Finance', path: '/owner/finance' },
    { group: 'FINANCE & FLEET', label: 'Payments', shortLabel: 'Payments', path: '/owner/payments' },
    { group: 'FINANCE & FLEET', label: 'Maintenance', shortLabel: 'Maintenance', path: '/owner/maintenance' },
    { group: 'FINANCE & FLEET', label: 'Fuel', shortLabel: 'Fuel', path: '/owner/fuel' },
    { group: 'FINANCE & FLEET', label: 'Payroll', shortLabel: 'Payroll', path: '/owner/payroll' },
    { group: 'FINANCE & FLEET', label: 'Subsidies', shortLabel: 'Subsidies', path: '/owner/subsidies' },
    { group: 'GOVERNANCE', label: 'Reports & Analytics', shortLabel: 'Reports', path: '/owner/reports' },
    { group: 'ADMINISTRATION', label: 'Settings', shortLabel: 'Settings', path: '/owner/settings' },
  ],
  [ROLES.MANAGER]: [
    { group: 'OVERVIEW', label: 'Dashboard', shortLabel: 'Dashboard', path: '/manager/dashboard' },
    { group: 'OPERATIONS', label: 'Booking Requests', shortLabel: 'Bookings', path: '/manager/bookings' },
    { group: 'OPERATIONS', label: 'Scheduling', shortLabel: 'Scheduling', path: '/manager/scheduling' },
    { group: 'OPERATIONS', label: 'Machinery', shortLabel: 'Machinery', path: '/manager/machinery' },
    { group: 'OPERATIONS', label: 'Farmers', shortLabel: 'Farmers', path: '/manager/farmers' },
    { group: 'OPERATIONS', label: 'Fields', shortLabel: 'Fields', path: '/manager/fields' },
    { group: 'OPERATIONS', label: 'Job Management', shortLabel: 'Jobs', path: '/manager/jobs' },
    { group: 'FINANCE & FLEET', label: 'Invoices', shortLabel: 'Invoices', path: '/manager/invoices' },
    { group: 'FINANCE & FLEET', label: 'Payments', shortLabel: 'Payments', path: '/manager/payments' },
    { group: 'FINANCE & FLEET', label: 'Maintenance', shortLabel: 'Maintenance', path: '/manager/maintenance' },
    { group: 'FINANCE & FLEET', label: 'Fuel', shortLabel: 'Fuel', path: '/manager/fuel' },
    { group: 'FINANCE & FLEET', label: 'Payroll', shortLabel: 'Payroll', path: '/manager/payroll' },
    { group: 'FINANCE & FLEET', label: 'Subsidies', shortLabel: 'Subsidies', path: '/manager/subsidies' },
  ],
  [ROLES.OPERATOR]: [
    { group: 'OVERVIEW', label: 'My Assignments', shortLabel: 'Assignments', path: '/operator/dashboard' },
    { group: 'OPERATIONS', label: 'Job History', shortLabel: 'History', path: '/operator/history' },
    { group: 'OPERATIONS', label: 'Fuel Logs', shortLabel: 'Fuel', path: '/operator/fuel' },
    { group: 'OPERATIONS', label: 'My Payroll', shortLabel: 'Payroll', path: '/operator/payroll' },
  ],
  [ROLES.FARMER]: [
    { group: 'OVERVIEW', label: 'My Dashboard', shortLabel: 'Dashboard', path: '/farmer/dashboard' },
    { group: 'BOOKINGS & FIELDS', label: 'Request Machinery', shortLabel: 'Request', path: '/farmer/bookings/new' },
    { group: 'BOOKINGS & FIELDS', label: 'My Bookings', shortLabel: 'Bookings', path: '/farmer/bookings' },
    { group: 'BOOKINGS & FIELDS', label: 'My Fields', shortLabel: 'Fields', path: '/farmer/fields' },
    { group: 'BILLING & ACCOUNT', label: 'Invoices & Payments', shortLabel: 'Invoices', path: '/farmer/invoices' },
    { group: 'BILLING & ACCOUNT', label: 'Profile', shortLabel: 'Profile', path: '/farmer/profile' },
  ],
  [ROLES.MECHANIC]: [
    { group: 'OVERVIEW', label: 'Maintenance Dashboard', shortLabel: 'Dashboard', path: '/mechanic/dashboard' },
    { group: 'MAINTENANCE', label: 'Assigned Tasks', shortLabel: 'Tasks', path: '/mechanic/maintenance' },
    { group: 'MAINTENANCE', label: 'Machinery', shortLabel: 'Machinery', path: '/mechanic/machinery' },
  ],
});

export function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
