export const PAYROLL_STATUS_META = {
  DRAFT: { label: 'Draft', variant: 'neutral' },
  CALCULATED: { label: 'Calculated', variant: 'info' },
  APPROVED: { label: 'Approved', variant: 'warning' },
  PAID: { label: 'Paid', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'danger' },
};

export const PAYROLL_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'CALCULATED', label: 'Calculated' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'PAID', label: 'Paid' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function getPayrollBasePath(role) {
  switch (role) {
    case 'OWNER':
      return '/owner/payroll';
    case 'MANAGER':
      return '/manager/payroll';
    case 'OPERATOR':
      return '/operator/payroll';
    default:
      return '/payroll';
  }
}
