import { getDashboardRouteForRole, ROLES } from '../config/navigation';

const ALLOWED_ROLE_PREFIXES = {
  [ROLES.OWNER]: ['/owner', '/notifications'],
  [ROLES.MANAGER]: ['/manager', '/notifications'],
  [ROLES.OPERATOR]: ['/operator', '/notifications'],
  [ROLES.FARMER]: ['/farmer', '/notifications'],
  [ROLES.MECHANIC]: ['/mechanic', '/notifications'],
};

const ROLE_MODULE_MAP = {
  [ROLES.OWNER]: {
    bookings: '/owner/bookings',
    scheduling: '/owner/scheduling',
    jobs: '/owner/jobs',
    invoices: '/owner/finance',
    payments: '/owner/payments',
    maintenance: '/owner/maintenance',
    fuel: '/owner/fuel',
    payroll: '/owner/payroll',
    subsidies: '/owner/subsidies',
    farmers: '/owner/farmers',
    fields: '/owner/fields',
    machinery: '/owner/machinery',
  },
  [ROLES.MANAGER]: {
    bookings: '/manager/bookings',
    scheduling: '/manager/scheduling',
    jobs: '/manager/jobs',
    invoices: '/manager/invoices',
    payments: '/manager/payments',
    maintenance: '/manager/maintenance',
    fuel: '/manager/fuel',
    payroll: '/manager/payroll',
    subsidies: '/manager/subsidies',
    farmers: '/manager/farmers',
    fields: '/manager/fields',
    machinery: '/manager/machinery',
  },
  [ROLES.OPERATOR]: {
    jobs: '/operator/dashboard',
    fuel: '/operator/fuel',
    payroll: '/operator/payroll',
  },
  [ROLES.FARMER]: {
    bookings: '/farmer/bookings',
    fields: '/farmer/fields',
    invoices: '/farmer/invoices',
    payments: '/farmer/payments',
    profile: '/farmer/profile',
  },
  [ROLES.MECHANIC]: {
    maintenance: '/mechanic/dashboard',
  },
};

export function resolveNotificationPath(actionUrl, role) {
  const fallback = getDashboardRouteForRole(role);
  if (!actionUrl || typeof actionUrl !== 'string') return fallback;

  const trimmed = actionUrl.trim();
  const prefixes = ALLOWED_ROLE_PREFIXES[role] || [];
  if (prefixes.some((prefix) => trimmed === prefix || trimmed.startsWith(`${prefix}/`))) {
    return trimmed;
  }

  const clean = trimmed.replace(/^\/+/, '');
  const firstSegment = clean.split('/')[0];
  const roleMap = ROLE_MODULE_MAP[role] || {};
  if (roleMap[firstSegment]) {
    return roleMap[firstSegment];
  }

  return fallback;
}
