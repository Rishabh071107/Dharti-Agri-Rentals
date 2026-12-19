import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle, Clock, CreditCard, Printer } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, ConfirmDialog, Loader } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { getInvoiceById, updateInvoiceStatus } from '../invoiceApi';
import {
  formatCurrency,
  formatDate,
  getInvoiceBasePath,
  INVOICE_STATUS_META,
} from '../invoiceUtils';
import { getPaymentsByInvoice } from '../../payments/paymentApi';
import { getPaymentBasePath, PAYMENT_METHOD_LABELS } from '../../payments/paymentUtils';
import RecordPaymentModal from '../../payments/components/RecordPaymentModal';

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const basePath = getInvoiceBasePath(user?.role);
  const paymentBasePath = getPaymentBasePath(user?.role);

  const [invoice, setInvoice] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [confirmState, setConfirmState] = useState({ open: false, status: '', label: '' });

  const loadInvoice = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [invRes, payRes] = await Promise.all([
        getInvoiceById(id),
        getPaymentsByInvoice(id).catch(() => ({ data: { payments: [] } })),
      ]);
      setInvoice(invRes.data);
      setPayments(payRes.data?.payments || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load invoice details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  const handleStatusChange = async (nextStatus) => {
    setUpdating(true);
    setActionError('');
    try {
      const res = await updateInvoiceStatus(id, { status: nextStatus });
      setInvoice(res.data);
      setConfirmState({ open: false, status: '', label: '' });
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update invoice status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Invoice Details">
        <Loader label="Loading invoice..." />
      </DashboardLayout>
    );
  }

  if (error || !invoice) {
    return (
      <DashboardLayout
        title="Invoice Details"
        actions={
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back to Invoices
          </Button>
        }
      >
        <div className="alert alert--danger">{error || 'Invoice not found'}</div>
      </DashboardLayout>
    );
  }

  const statusMeta = INVOICE_STATUS_META[invoice.status] || {
    label: invoice.status,
    variant: 'neutral',
  };

  const canIssue = canManage && invoice.status === 'DRAFT';
  const canRecordPayment =
    canManage &&
    ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'].includes(invoice.status) &&
    Number(invoice.balanceAmount) > 0;
  const canMarkOverdue = canManage && invoice.status === 'ISSUED';
  const canCancel =
    canManage &&
    ['DRAFT', 'ISSUED', 'OVERDUE'].includes(invoice.status) &&
    Number(invoice.paidAmount) === 0;

  return (
    <DashboardLayout
      title={`Invoice ${invoice.invoiceNumber}`}
      subtitle={`Issued ${formatDate(invoice.issuedAt)} • Job ${invoice.jobNumberSnapshot || invoice.jobId}`}
      actions={
        <div className="flex items-center gap-sm no-print">
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer size={16} /> Print Invoice
          </Button>
          {canRecordPayment && (
            <Button onClick={() => setIsPaymentModalOpen(true)}>
              <CreditCard size={16} /> Record Payment
            </Button>
          )}
          {canIssue && (
            <Button
              onClick={() =>
                setConfirmState({ open: true, status: 'ISSUED', label: 'Issue Invoice' })
              }
            >
              <CheckCircle size={16} /> Issue
            </Button>
          )}
          {canMarkOverdue && (
            <Button
              variant="secondary"
              onClick={() =>
                setConfirmState({ open: true, status: 'OVERDUE', label: 'Mark Overdue' })
              }
            >
              <Clock size={16} /> Mark Overdue
            </Button>
          )}
          {canCancel && (
            <Button
              variant="danger"
              onClick={() =>
                setConfirmState({ open: true, status: 'CANCELLED', label: 'Cancel Invoice' })
              }
            >
              <Ban size={16} /> Cancel
            </Button>
          )}
        </div>
      }
    >
      {actionError && <div className="alert alert--danger no-print">{actionError}</div>}

      <Card className="invoice-print-sheet">
        <div className="invoice-sheet__header">
          <div>
            <h2 className="invoice-sheet__brand">Dharti Agri Rentals</h2>
            <p className="text-sm text-muted">Agricultural Machinery Rental Invoice</p>
          </div>
          <div className="invoice-sheet__meta">
            <div className="font-semibold">{invoice.invoiceNumber}</div>
            <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
          </div>
        </div>

        <div className="invoice-sheet__grid">
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">BILL TO (FARMER)</div>
            <div className="font-semibold">{invoice.farmerNameSnapshot}</div>
            <div className="text-sm text-muted">Farmer ID: {invoice.farmerId}</div>
            {invoice.farmerVillageSnapshot && (
              <div className="text-sm text-muted">Village: {invoice.farmerVillageSnapshot}</div>
            )}
            {invoice.farmerPhoneSnapshot && (
              <div className="text-sm text-muted">Phone: {invoice.farmerPhoneSnapshot}</div>
            )}
          </div>

          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">JOB & SERVICE SNAPSHOT</div>
            <div className="font-semibold">{invoice.machineryNameSnapshot || 'Machinery Service'}</div>
            <div className="text-sm text-muted">
              Job Ref: {invoice.jobNumberSnapshot || invoice.jobId}
            </div>
            {invoice.completedAreaSnapshot != null && (
              <div className="text-sm text-muted">
                Completed Area: {invoice.completedAreaSnapshot} {invoice.areaUnitSnapshot || ''}
              </div>
            )}
            <div className="text-sm text-muted">
              Issued: {formatDate(invoice.issuedAt)} | Due: {formatDate(invoice.dueDate)}
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Service / Description</th>
                <th>Quantity</th>
                <th>Unit</th>
                <th>Historical Unit Rate</th>
                <th>Line Total</th>
              </tr>
            </thead>
            <tbody>
              {(invoice.items || []).map((item) => (
                <tr key={item.id}>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>{item.unit}</td>
                  <td>{formatCurrency(item.unitRate)}</td>
                  <td className="font-medium">{formatCurrency(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="invoice-sheet__totals">
          <div className="invoice-sheet__notes">
            {invoice.notes && (
              <>
                <div className="text-xs text-muted font-semibold">NOTES</div>
                <p className="text-sm">{invoice.notes}</p>
              </>
            )}
          </div>
          <div className="invoice-totals-box">
            <div className="invoice-totals-row">
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            <div className="invoice-totals-row">
              <span>Discount</span>
              <span>-{formatCurrency(invoice.discount)}</span>
            </div>
            <div className="invoice-totals-row">
              <span>Tax ({invoice.taxRate}%)</span>
              <span>{formatCurrency(invoice.taxAmount)}</span>
            </div>
            <div className="invoice-totals-row invoice-totals-row--strong">
              <span>Total Amount</span>
              <span>{formatCurrency(invoice.totalAmount)}</span>
            </div>
            <div className="invoice-totals-row">
              <span>Paid Amount</span>
              <span>{formatCurrency(invoice.paidAmount)}</span>
            </div>
            <div className="invoice-totals-row invoice-totals-row--balance">
              <span>Balance Due</span>
              <span>{formatCurrency(invoice.balanceAmount)}</span>
            </div>
          </div>
        </div>
      </Card>

      <Card
        title={`Payment History (${payments.length})`}
        className="no-print"
        actions={
          canRecordPayment ? (
            <Button size="sm" onClick={() => setIsPaymentModalOpen(true)}>
              <CreditCard size={14} /> Record Payment
            </Button>
          ) : null
        }
      >
        {payments.length === 0 ? (
          <p className="text-sm text-muted">No payments recorded against this invoice yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Receipt #</th>
                  <th>Date</th>
                  <th>Method</th>
                  <th>Reference</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <button
                        type="button"
                        className="link-button font-semibold"
                        onClick={() => navigate(`${paymentBasePath}/${p.id}`)}
                      >
                        {p.paymentNumber}
                      </button>
                    </td>
                    <td>{formatDate(p.paidAt)}</td>
                    <td>{PAYMENT_METHOD_LABELS[p.paymentMethod] || p.paymentMethod}</td>
                    <td>{p.paymentReference || '—'}</td>
                    <td className="font-semibold">{formatCurrency(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <RecordPaymentModal
        isOpen={isPaymentModalOpen}
        initialInvoice={invoice}
        onClose={() => setIsPaymentModalOpen(false)}
        onRecorded={() => loadInvoice()}
      />

      <ConfirmDialog
        isOpen={confirmState.open}
        title={confirmState.label}
        message={`Are you sure you want to change invoice ${invoice.invoiceNumber} status to ${confirmState.status}?`}
        confirmLabel={confirmState.label}
        variant={confirmState.status === 'CANCELLED' ? 'danger' : 'primary'}
        loading={updating}
        onCancel={() => setConfirmState({ open: false, status: '', label: '' })}
        onConfirm={() => handleStatusChange(confirmState.status)}
      />
    </DashboardLayout>
  );
}
