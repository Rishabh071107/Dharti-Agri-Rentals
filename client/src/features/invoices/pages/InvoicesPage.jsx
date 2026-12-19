import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, FilePlus2, FileText, IndianRupee, AlertCircle, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Pagination,
  SearchInput,
  Select,
  Table,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { deleteInvoice, getInvoices, getInvoiceSummary } from '../invoiceApi';
import {
  formatCurrency,
  formatDate,
  getInvoiceBasePath,
  INVOICE_STATUS_META,
  INVOICE_STATUS_OPTIONS,
} from '../invoiceUtils';
import GenerateInvoiceModal from '../components/GenerateInvoiceModal';
import EditInvoiceModal from '../components/EditInvoiceModal';

export default function InvoicesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canGenerate = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const basePath = getInvoiceBasePath(user?.role);

  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isGenerateOpen, setIsGenerateOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState(null);
  const [deletingInvoice, setDeletingInvoice] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    fromDate: '',
    toDate: '',
    page: 1,
    limit: 10,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, summaryRes] = await Promise.all([
        getInvoices(filters),
        getInvoiceSummary(),
      ]);
      setInvoices(listRes.data || []);
      setPagination(listRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      setSummary(summaryRes.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilterChange = (field) => (e) => {
    setFilters((prev) => ({
      ...prev,
      [field]: e.target.value,
      page: 1,
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: '',
      status: '',
      fromDate: '',
      toDate: '',
      page: 1,
      limit: 10,
    });
  };

  const handleDeleteConfirm = async () => {
    if (!deletingInvoice) return;
    setDeleting(true);
    setError('');
    try {
      await deleteInvoice(deletingInvoice.id);
      setSuccessMessage(`Invoice ${deletingInvoice.invoiceNumber} deleted.`);
      setDeletingInvoice(null);
      loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete invoice');
      setDeletingInvoice(null);
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (row) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`${basePath}/${row.id}`)}
        >
          {row.invoiceNumber}
        </button>
      ),
    },
    {
      key: 'farmerNameSnapshot',
      header: 'Farmer',
      render: (row) => (
        <div>
          <div className="font-medium">{row.farmerNameSnapshot}</div>
          {row.farmerVillageSnapshot && (
            <div className="text-xs text-muted">{row.farmerVillageSnapshot}</div>
          )}
        </div>
      ),
    },
    {
      key: 'jobNumberSnapshot',
      header: 'Job / Machinery',
      render: (row) => (
        <div>
          <div className="font-medium">{row.jobNumberSnapshot || row.jobId}</div>
          <div className="text-xs text-muted">{row.machineryNameSnapshot || '—'}</div>
        </div>
      ),
    },
    {
      key: 'issuedAt',
      header: 'Issued Date',
      render: (row) => formatDate(row.issuedAt),
    },
    {
      key: 'totalAmount',
      header: 'Total',
      render: (row) => <span className="font-medium">{formatCurrency(row.totalAmount)}</span>,
    },
    {
      key: 'balanceAmount',
      header: 'Balance Due',
      render: (row) => (
        <span className={Number(row.balanceAmount) > 0 ? 'font-semibold' : 'text-muted'}>
          {formatCurrency(row.balanceAmount)}
        </span>
      ),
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
      render: (row) => {
        const canEditRow =
          canGenerate && ['DRAFT', 'ISSUED'].includes(row.status) && Number(row.paidAmount) === 0;
        const canDeleteRow = canGenerate && Number(row.paidAmount) === 0;

        return (
          <div className="flex items-center gap-xs">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate(`${basePath}/${row.id}`)}
              title="View invoice details"
            >
              <Eye size={15} /> View
            </Button>
            {canGenerate && (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!canEditRow}
                  onClick={() => setEditingInvoice(row)}
                  title={canEditRow ? 'Edit invoice' : 'Only unpaid Draft/Issued invoices can be edited'}
                >
                  <Pencil size={15} /> Edit
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={!canDeleteRow}
                  onClick={() => setDeletingInvoice(row)}
                  title={canDeleteRow ? 'Delete invoice' : 'Cannot delete invoice with payments'}
                >
                  <Trash2 size={15} /> Delete
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <DashboardLayout
      title="Invoices & Billing"
      subtitle="Generate invoices from verified jobs, inspect rate snapshots, and track billing statuses"
      actions={
        canGenerate ? (
          <Button onClick={() => setIsGenerateOpen(true)}>
            <FilePlus2 size={16} /> Generate Invoice
          </Button>
        ) : null
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <FileText size={15} /> Total Invoices
          </div>
          <div className="kpi-card__value">{summary?.totalInvoices ?? 0}</div>
          <div className="kpi-card__sub">
            {summary?.overdueInvoices ?? 0} overdue
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <IndianRupee size={15} /> Total Invoiced
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalInvoiced ?? 0)}</div>
          <div className="kpi-card__sub">Excluding cancelled invoices</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CheckCircle2 size={15} /> Collected Amount
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalCollected ?? 0)}</div>
          <div className="kpi-card__sub">Verified recorded payments</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <AlertCircle size={15} /> Outstanding Balance
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalOutstanding ?? 0)}</div>
          <div className="kpi-card__sub">Pending collection</div>
        </div>
      </div>

      <Card
        title="Invoice Register"
        actions={
          <span className="text-xs text-muted">
            Showing {invoices.length} of {pagination.total} records
          </span>
        }
      >
        <div className="filter-bar">
          <SearchInput
            value={filters.search}
            onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
            placeholder="Search invoice #, farmer, job, or machine..."
          />
          <Select
            value={filters.status}
            onChange={handleFilterChange('status')}
            options={INVOICE_STATUS_OPTIONS}
          />
          <Input
            type="date"
            value={filters.fromDate}
            onChange={handleFilterChange('fromDate')}
            aria-label="From date"
          />
          <Input
            type="date"
            value={filters.toDate}
            onChange={handleFilterChange('toDate')}
            aria-label="To date"
          />
          <Button variant="secondary" size="sm" onClick={handleClearFilters}>
            Reset
          </Button>
        </div>

        <Table
          columns={columns}
          data={invoices}
          loading={loading}
          emptyTitle="No invoices found"
          emptyDescription="Generate an invoice from a verified job or adjust your filters."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
        />
      </Card>

      {canGenerate && (
        <>
          <GenerateInvoiceModal
            isOpen={isGenerateOpen}
            onClose={() => setIsGenerateOpen(false)}
            onCreated={(created) => {
              setSuccessMessage(`Invoice ${created.invoiceNumber} generated successfully.`);
              loadData();
            }}
          />
          <EditInvoiceModal
            invoice={editingInvoice}
            onClose={() => setEditingInvoice(null)}
            onUpdated={(updated) => {
              setSuccessMessage(`Invoice ${updated.invoiceNumber} updated successfully.`);
              loadData();
            }}
          />
          <ConfirmDialog
            isOpen={Boolean(deletingInvoice)}
            title="Delete Invoice"
            message={
              deletingInvoice
                ? `Are you sure you want to delete invoice ${deletingInvoice.invoiceNumber}? This action will be recorded in the audit log.`
                : ''
            }
            confirmLabel="Delete"
            variant="danger"
            loading={deleting}
            onCancel={() => setDeletingInvoice(null)}
            onConfirm={handleDeleteConfirm}
          />
        </>
      )}
    </DashboardLayout>
  );
}
