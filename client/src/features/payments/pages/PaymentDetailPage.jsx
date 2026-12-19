import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, Loader } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatDate, getInvoiceBasePath } from '../../invoices/invoiceUtils';
import { getPaymentById } from '../paymentApi';
import { getPaymentBasePath, PAYMENT_METHOD_LABELS } from '../paymentUtils';

export default function PaymentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const paymentBasePath = getPaymentBasePath(user?.role);
  const invoiceBasePath = getInvoiceBasePath(user?.role);

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayment = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPaymentById(id);
      setPayment(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payment receipt');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPayment();
  }, [loadPayment]);

  if (loading) {
    return (
      <DashboardLayout title="Payment Receipt">
        <Loader label="Loading receipt..." />
      </DashboardLayout>
    );
  }

  if (error || !payment) {
    return (
      <DashboardLayout
        title="Payment Receipt"
        actions={
          <Button variant="secondary" onClick={() => navigate(paymentBasePath)}>
            <ArrowLeft size={16} /> Back to Payments
          </Button>
        }
      >
        <div className="alert alert--danger">{error || 'Payment not found'}</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={`Receipt ${payment.paymentNumber}`}
      subtitle={`Recorded ${formatDate(payment.paidAt)} against ${payment.invoice?.invoiceNumber}`}
      actions={
        <div className="flex items-center gap-sm no-print">
          <Button variant="secondary" onClick={() => navigate(paymentBasePath)}>
            <ArrowLeft size={16} /> Back
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer size={16} /> Print Receipt
          </Button>
        </div>
      }
    >
      <Card className="invoice-print-sheet">
        <div className="invoice-sheet__header">
          <div>
            <h2 className="invoice-sheet__brand">Dharti Agri Rentals</h2>
            <p className="text-sm text-muted">Official Payment Receipt</p>
          </div>
          <div className="invoice-sheet__meta">
            <div className="font-semibold">{payment.paymentNumber}</div>
            <Badge variant="success">Recorded</Badge>
          </div>
        </div>

        <div className="invoice-sheet__grid">
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">RECEIVED FROM</div>
            <div className="font-semibold">{payment.invoice?.farmerNameSnapshot}</div>
            <div className="text-sm text-muted">Farmer ID: {payment.invoice?.farmerId}</div>
            {payment.invoice?.farmerVillageSnapshot && (
              <div className="text-sm text-muted">
                Village: {payment.invoice.farmerVillageSnapshot}
              </div>
            )}
          </div>

          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">PAYMENT DETAILS</div>
            <div className="font-semibold">
              Method: {PAYMENT_METHOD_LABELS[payment.paymentMethod] || payment.paymentMethod}
            </div>
            <div className="text-sm text-muted">Date: {formatDate(payment.paidAt)}</div>
            <div className="text-sm text-muted">
              Reference: {payment.paymentReference || 'N/A'}
            </div>
            <div className="text-sm text-muted">
              Recorded By: {payment.recordedBy?.name || 'Staff'}
            </div>
          </div>
        </div>

        <div className="invoice-sheet__box" style={{ marginBottom: 'var(--space-lg)' }}>
          <div className="text-xs text-muted font-semibold">INVOICE SETTLEMENT SUMMARY</div>
          <div className="text-sm">
            Invoice:{' '}
            <button
              type="button"
              className="link-button font-semibold"
              onClick={() => navigate(`${invoiceBasePath}/${payment.invoiceId}`)}
            >
              {payment.invoice?.invoiceNumber}
            </button>
          </div>
          <div className="invoice-totals-box" style={{ marginTop: 'var(--space-sm)' }}>
            <div className="invoice-totals-row">
              <span>Invoice Total</span>
              <span>{formatCurrency(payment.invoice?.totalAmount)}</span>
            </div>
            <div className="invoice-totals-row invoice-totals-row--strong">
              <span>Amount Paid (This Receipt)</span>
              <span>{formatCurrency(payment.amount)}</span>
            </div>
            <div className="invoice-totals-row">
              <span>Total Paid to Date</span>
              <span>{formatCurrency(payment.invoice?.paidAmount)}</span>
            </div>
            <div className="invoice-totals-row invoice-totals-row--balance">
              <span>Remaining Invoice Balance</span>
              <span>{formatCurrency(payment.invoice?.balanceAmount)}</span>
            </div>
          </div>
        </div>

        {payment.notes && (
          <div>
            <div className="text-xs text-muted font-semibold">NOTES</div>
            <p className="text-sm">{payment.notes}</p>
          </div>
        )}
      </Card>
    </DashboardLayout>
  );
}
