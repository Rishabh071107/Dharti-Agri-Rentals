export const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'CARD', label: 'Card' },
  { value: 'OTHER', label: 'Other' },
];

export const PAYMENT_METHOD_FILTER_OPTIONS = [
  { value: '', label: 'All Methods' },
  ...PAYMENT_METHOD_OPTIONS,
];

export const PAYMENT_METHOD_LABELS = {
  CASH: 'Cash',
  UPI: 'UPI',
  BANK_TRANSFER: 'Bank Transfer',
  CARD: 'Card',
  OTHER: 'Other',
};

export function getPaymentBasePath(role) {
  switch (role) {
    case 'OWNER':
      return '/owner/payments';
    case 'MANAGER':
      return '/manager/payments';
    case 'FARMER':
      return '/farmer/payments';
    default:
      return '/payments';
  }
}
