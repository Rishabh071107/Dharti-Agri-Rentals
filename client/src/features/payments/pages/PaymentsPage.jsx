import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Eye,
  IndianRupee,
  PlusCircle,
  Receipt,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Input,
  Pagination,
  SearchInput,
  Select,
  Table,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import {
  formatCurrency,
  formatDate,
  getInvoiceBasePath,
  INVOICE_STATUS_META,
} from '../../invoices/invoiceUtils';
import { getOutstandingInvoices, getPayments, getPaymentSummary } from '../paymentApi';
import {
  getPaymentBasePath,
  PAYMENT_METHOD_FILTER_OPTIONS,
  PAYMENT_METHOD_LABELS,
} from '../paymentUtils';
import RecordPaymentModal from '../components/RecordPaymentModal';

export default function PaymentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canCollect = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const paymentBasePath = getPaymentBasePath(user?.role);
  const invoiceBasePath = getInvoiceBasePath(user?.role);

  const [activeTab, setActiveTab] = useState('history');
  const [payments, setPayments] = useState([]);
  const [outstanding, setOutstanding] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [outstandingPagination, setOutstandingPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [modalState, setModalState] = useState({ open: false, invoice: null });

  const [filters, setFilters] = useState({
    search: '',
    paymentMethod: '',
    fromDate: '',
    toDate: '',
    page: 1,
    limit: 10,
  });

  const [outstandingFilters, setOutstandingFilters] = useState({
    search: '',
    page: 1,
    limit: 10,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [summaryRes, paymentsRes, outstandingRes] = await Promise.all([
        getPaymentSummary(),
        getPayments(filters),
        getOutstandingInvoices(outstandingFilters),
      ]);
      setSummary(summaryRes.data || null);
      setPayments(paymentsRes.data || []);
      setPagination(paymentsRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      setOutstanding(outstandingRes.data || []);
      setOutstandingPagination(
        outstandingRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 }
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payment records');
    } finally {
      setLoading(false);
    }
  }, [filters, outstandingFilters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const paymentColumns = [
    {
      key: 'paymentNumber',
      header: 'Receipt #',
      render: (row) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`${paymentBasePath}/${row.id}`)}
        >
          {row.paymentNumber}
        </button>
      ),
    },
    {
      key: 'invoice',
      header: 'Invoice / Farmer',
      render: (row) => (
        <div>
          <button
            type="button"
            className="link-button font-medium"
            onClick={() => navigate(`${invoiceBasePath}/${row.invoiceId}`)}
          >
            {row.invoice?.invoiceNumber}
          </button>
          <div className="text-xs text-muted">{row.invoice?.farmerNameSnapshot}</div>
        </div>
      ),
    },
    {
      key: 'paidAt',
      header: 'Payment Date',
      render: (row) => formatDate(row.paidAt),
    },
    {
      key: 'paymentMethod',
      header: 'Method',
      render: (row) => (
        <Badge variant="info">
          {PAYMENT_METHOD_LABELS[row.paymentMethod] || row.paymentMethod}
        </Badge>
      ),
    },
    {
      key: 'paymentReference',
      header: 'Reference #',
      render: (row) => row.paymentReference || '—',
    },
    {
      key: 'amount',
      header: 'Amount',
      render: (row) => <span className="font-semibold">{formatCurrency(row.amount)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`${paymentBasePath}/${row.id}`)}
        >
          <Eye size={15} /> Receipt
        </Button>
      ),
    },
  ];

  const outstandingColumns = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (row) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`${invoiceBasePath}/${row.id}`)}
        >
          {row.invoiceNumber}
        </button>
      ),
    },
    {
      key: 'farmerNameSnapshot',
      header: 'Farmer',
      render: (row) => row.farmerNameSnapshot,
    },
    {
      key: 'dueDate',
      header: 'Due Date',
      render: (row) => formatDate(row.dueDate),
    },
    {
      key: 'totalAmount',
      header: 'Invoice Total',
      render: (row) => formatCurrency(row.totalAmount),
    },
    {
      key: 'paidAmount',
      header: 'Paid',
      render: (row) => formatCurrency(row.paidAmount),
    },
    {
      key: 'balanceAmount',
      header: 'Outstanding',
      render: (row) => <span className="font-semibold">{formatCurrency(row.balanceAmount)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const meta = INVOICE_STATUS_META[row.status] || { label: row.status, variant: 'neutral' };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        canCollect ? (
          <Button
            size="sm"
            onClick={() => setModalState({ open: true, invoice: row })}
          >
            <CreditCard size={14} /> Collect
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`${invoiceBasePath}/${row.id}`)}
          >
            <Eye size={14} /> View
          </Button>
        ),
    },
  ];

  return (
    <DashboardLayout
      title="Payments & Collections"
      subtitle="Record full or partial payments, monitor outstanding farmer balances, and print receipts"
      actions={
        canCollect ? (
          <Button onClick={() => setModalState({ open: true, invoice: null })}>
            <PlusCircle size={16} /> Record Payment
          </Button>
        ) : null
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CheckCircle2 size={15} /> Total Collected
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalCollected ?? 0)}</div>
          <div className="kpi-card__sub">Actual recorded cash/digital receipts</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <AlertCircle size={15} /> Outstanding Dues
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalOutstanding ?? 0)}</div>
          <div className="kpi-card__sub">{summary?.outstandingInvoices ?? 0} unpaid invoices</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Receipt size={15} /> Payment Transactions
          </div>
          <div className="kpi-card__value">{summary?.totalPayments ?? 0}</div>
          <div className="kpi-card__sub">Auditable payment entries</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <IndianRupee size={15} /> UPI & Bank Transfers
          </div>
          <div className="kpi-card__value">
            {formatCurrency(
              Number(summary?.byMethod?.UPI?.total || 0) +
                Number(summary?.byMethod?.BANK_TRANSFER?.total || 0)
            )}
          </div>
          <div className="kpi-card__sub">Digital collection volume</div>
        </div>
      </div>

      <div className="flex gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
        <Button
          variant={activeTab === 'history' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('history')}
        >
          Payment History ({pagination.total})
        </Button>
        <Button
          variant={activeTab === 'outstanding' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('outstanding')}
        >
          Outstanding Invoices ({outstandingPagination.total})
        </Button>
      </div>

      {activeTab === 'history' ? (
        <Card title="Payment History">
          <div className="filter-bar">
            <SearchInput
              value={filters.search}
              onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
              placeholder="Search receipt #, reference #, invoice #, or farmer..."
            />
            <Select
              value={filters.paymentMethod}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, paymentMethod: e.target.value, page: 1 }))
              }
              options={PAYMENT_METHOD_FILTER_OPTIONS}
            />
            <Input
              type="date"
              value={filters.fromDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, fromDate: e.target.value, page: 1 }))}
              aria-label="From date"
            />
            <Input
              type="date"
              value={filters.toDate}
              onChange={(e) => setFilters((prev) => ({ ...prev, toDate: e.target.value, page: 1 }))}
              aria-label="To date"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setFilters({
                  search: '',
                  paymentMethod: '',
                  fromDate: '',
                  toDate: '',
                  page: 1,
                  limit: 10,
                })
              }
            >
              Reset
            </Button>
          </div>

          <Table
            columns={paymentColumns}
            data={payments}
            loading={loading}
            emptyTitle="No payments recorded"
            emptyDescription="Payments collected against issued invoices will appear here."
          />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          />
        </Card>
      ) : (
        <Card title="Outstanding Invoices">
          <div className="filter-bar">
            <SearchInput
              value={outstandingFilters.search}
              onChange={(val) =>
                setOutstandingFilters((prev) => ({ ...prev, search: val, page: 1 }))
              }
              placeholder="Search invoice #, farmer, or machine..."
            />
          </div>

          <Table
            columns={outstandingColumns}
            data={outstanding}
            loading={loading}
            emptyTitle="No outstanding dues"
            emptyDescription="All issued invoices have been settled."
          />

          <Pagination
            page={outstandingPagination.page}
            totalPages={outstandingPagination.totalPages}
            onPageChange={(nextPage) =>
              setOutstandingFilters((prev) => ({ ...prev, page: nextPage }))
            }
          />
        </Card>
      )}

      {canCollect && (
        <RecordPaymentModal
          isOpen={modalState.open}
          initialInvoice={modalState.invoice}
          onClose={() => setModalState({ open: false, invoice: null })}
          onRecorded={(result) => {
            setSuccessMessage(
              `Payment ${result.payment.paymentNumber} (${formatCurrency(result.payment.amount)}) recorded. Remaining balance: ${formatCurrency(result.invoice.balanceAmount)}.`
            );
            loadData();
          }}
        />
      )}
    </DashboardLayout>
  );
}
