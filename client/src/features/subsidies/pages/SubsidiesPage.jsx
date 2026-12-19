import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, Eye, FileCheck, Landmark, PlusCircle } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Pagination,
  SearchInput,
  Select,
  Table,
} from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import { getSubsidies, getSubsidySummary } from '../subsidyApi';
import {
  getSubsidyBasePath,
  SUBSIDY_STATUS_META,
  SUBSIDY_STATUS_OPTIONS,
} from '../subsidyUtils';
import CreateSubsidyModal from '../components/CreateSubsidyModal';

export default function SubsidiesPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const basePath = getSubsidyBasePath(user?.role);

  const [applications, setApplications] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    status: '',
    page: 1,
    limit: 10,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, sumRes] = await Promise.all([
        getSubsidies(filters),
        getSubsidySummary(),
      ]);
      setApplications(listRes.data || []);
      setPagination(listRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      setSummary(sumRes.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load subsidy applications');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const columns = [
    {
      key: 'applicationNumber',
      header: 'Application #',
      render: (row) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`${basePath}/${row.id}`)}
        >
          {row.applicationNumber}
        </button>
      ),
    },
    {
      key: 'schemeName',
      header: 'Scheme / Machinery',
      render: (row) => (
        <div>
          <div className="font-medium">{row.schemeName}</div>
          <div className="text-xs text-muted">
            {row.machineryNameSnapshot || row.farmerNameSnapshot || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'appliedAmount',
      header: 'Applied',
      render: (row) => formatCurrency(row.appliedAmount),
    },
    {
      key: 'approvedAmount',
      header: 'Approved',
      render: (row) => (row.approvedAmount != null ? formatCurrency(row.approvedAmount) : '—'),
    },
    {
      key: 'receivedAmount',
      header: 'Received',
      render: (row) => (
        <span className="font-semibold">{formatCurrency(row.receivedAmount)}</span>
      ),
    },
    {
      key: 'pendingAmount',
      header: 'Pending',
      render: (row) => formatCurrency(row.pendingAmount),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const meta = SUBSIDY_STATUS_META[row.status] || {
          label: row.status,
          variant: 'neutral',
        };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
    {
      key: 'applicationDate',
      header: 'Applied Date',
      render: (row) => formatDate(row.applicationDate),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => navigate(`${basePath}/${row.id}`)}>
          <Eye size={15} /> View
        </Button>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Subsidy Management"
      subtitle="Track agricultural machinery subsidy claims with separate applied, approved, pending, and received amounts"
      actions={
        <Button onClick={() => setIsCreateOpen(true)}>
          <PlusCircle size={16} /> New Application
        </Button>
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Landmark size={15} /> Applied Claims
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalApplied ?? 0)}</div>
          <div className="kpi-card__sub">{summary?.totalApplications ?? 0} applications</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <FileCheck size={15} /> Approved Amount
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalApproved ?? 0)}</div>
          <div className="kpi-card__sub">Sanctioned by authority</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CheckCircle2 size={15} /> Received Subsidy
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalReceived ?? 0)}</div>
          <div className="kpi-card__sub">Actual received funds only</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Clock size={15} /> Pending Subsidy
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalPending ?? 0)}</div>
          <div className="kpi-card__sub">Excluded from received income</div>
        </div>
      </div>

      <Card title="Subsidy Applications">
        <div className="filter-bar">
          <SearchInput
            value={filters.search}
            onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
            placeholder="Search application #, reference #, scheme, or machine..."
          />
          <Select
            value={filters.status}
            onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
            options={SUBSIDY_STATUS_OPTIONS}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setFilters({ search: '', status: '', page: 1, limit: 10 })}
          >
            Reset
          </Button>
        </div>

        <Table
          columns={columns}
          data={applications}
          loading={loading}
          emptyTitle="No subsidy applications"
          emptyDescription="Create a subsidy application to track scheme claims and receipts."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
        />
      </Card>

      <CreateSubsidyModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(created) => {
          setSuccessMessage(`Subsidy application ${created.applicationNumber} created.`);
          loadData();
        }}
      />
    </DashboardLayout>
  );
}
