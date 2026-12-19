export const SUBSIDY_STATUS_META = {
  DRAFT: { label: 'Draft', variant: 'neutral' },
  SUBMITTED: { label: 'Submitted', variant: 'info' },
  UNDER_REVIEW: { label: 'Under Review', variant: 'warning' },
  APPROVED: { label: 'Approved', variant: 'primary' },
  REJECTED: { label: 'Rejected', variant: 'danger' },
  RECEIVED: { label: 'Received', variant: 'success' },
};

export const SUBSIDY_STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'UNDER_REVIEW', label: 'Under Review' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'RECEIVED', label: 'Received' },
];

export const ALLOWED_NEXT_STATUSES = {
  DRAFT: [
    { value: 'SUBMITTED', label: 'Mark Submitted' },
    { value: 'REJECTED', label: 'Mark Rejected' },
  ],
  SUBMITTED: [
    { value: 'UNDER_REVIEW', label: 'Move to Under Review' },
    { value: 'APPROVED', label: 'Approve Subsidy' },
    { value: 'REJECTED', label: 'Reject Subsidy' },
  ],
  UNDER_REVIEW: [
    { value: 'APPROVED', label: 'Approve Subsidy' },
    { value: 'REJECTED', label: 'Reject Subsidy' },
  ],
  APPROVED: [
    { value: 'RECEIVED', label: 'Record Receipt (Received)' },
    { value: 'REJECTED', label: 'Mark Rejected' },
  ],
  REJECTED: [],
  RECEIVED: [],
};

export function getSubsidyBasePath(role) {
  switch (role) {
    case 'OWNER':
      return '/owner/subsidies';
    case 'MANAGER':
      return '/manager/subsidies';
    default:
      return '/subsidies';
  }
}
