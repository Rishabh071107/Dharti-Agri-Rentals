export const MAINTENANCE_STATUS_META = {
  SCHEDULED: { label: 'Scheduled', variant: 'info' },
  IN_PROGRESS: { label: 'In Progress', variant: 'warning' },
  COMPLETED: { label: 'Completed', variant: 'success' },
  CANCELLED: { label: 'Cancelled', variant: 'danger' },
};

export const MAINTENANCE_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export const MAINTENANCE_TYPE_OPTIONS = [
  { value: 'ROUTINE_SERVICE', label: 'Routine Service' },
  { value: 'OIL_CHANGE', label: 'Oil & Filter Change' },
  { value: 'REPAIR', label: 'Repair' },
  { value: 'BREAKDOWN', label: 'Breakdown' },
  { value: 'INSPECTION', label: 'Safety Inspection' },
  { value: 'PARTS_REPLACEMENT', label: 'Parts Replacement' },
];

export function getMaintenanceBasePath(role) {
  switch (role) {
    case 'OWNER':
      return '/owner/maintenance';
    case 'MANAGER':
      return '/manager/maintenance';
    case 'MECHANIC':
      return '/mechanic/maintenance';
    default:
      return '/maintenance';
  }
}
