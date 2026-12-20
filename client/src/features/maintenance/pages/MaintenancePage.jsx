import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Eye,
  IndianRupee,
  PlusCircle,
  Wrench,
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
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import {
  getMaintenanceRecords,
  getMaintenanceSummary,
  getUpcomingMaintenance,
} from '../maintenanceApi';
import {
  getMaintenanceBasePath,
  MAINTENANCE_STATUS_META,
  MAINTENANCE_STATUS_OPTIONS,
} from '../maintenanceUtils';
import CreateMaintenanceModal from '../components/CreateMaintenanceModal';

export default function MaintenancePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canCreate = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const basePath = getMaintenanceBasePath(user?.role);

  const [activeTab, setActiveTab] = useState('records');
  const [records, setRecords] = useState([]);
  const [upcoming, setUpcoming] = useState({ scheduled: [], overdue: [], serviceDue: [] });
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);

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
      const [summaryRes, recordsRes, upcomingRes] = await Promise.all([
        getMaintenanceSummary(),
        getMaintenanceRecords(filters),
        getUpcomingMaintenance(),
      ]);
      setSummary(summaryRes.data || null);
      setRecords(recordsRes.data || []);
      setPagination(recordsRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      setUpcoming(upcomingRes.data || { scheduled: [], overdue: [], serviceDue: [] });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load maintenance records');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const columns = [
    {
      key: 'machineryNameSnapshot',
      header: 'Machinery',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.machineryNameSnapshot}</div>
          <div className="text-xs text-muted">
            {row.machineCodeSnapshot || row.machineryId}
          </div>
        </div>
      ),
    },
    {
      key: 'maintenanceType',
      header: 'Type / Description',
      render: (row) => (
        <div>
          <div className="font-medium">{row.maintenanceType}</div>
          <div className="text-xs text-muted">{row.description}</div>
        </div>
      ),
    },
    {
      key: 'scheduledDate',
      header: 'Scheduled / Next Due',
      render: (row) => (
        <div>
          <div>{formatDate(row.scheduledDate)}</div>
          {row.nextServiceDate && (
            <div className="text-xs text-muted">Next: {formatDate(row.nextServiceDate)}</div>
          )}
        </div>
      ),
    },
    {
      key: 'cost',
      header: 'Cost',
      render: (row) => (row.cost != null ? formatCurrency(row.cost) : '—'),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const meta = MAINTENANCE_STATUS_META[row.status] || {
          label: row.status,
          variant: 'neutral',
        };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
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
      title="Machinery Maintenance"
      subtitle="Track equipment servicing, block unavailable machines during repairs, and monitor service reminders"
      actions={
        canCreate ? (
          <Button onClick={() => setIsCreateOpen(true)}>
            <PlusCircle size={16} /> Add Maintenance
          </Button>
        ) : null
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Wrench size={15} /> Under Maintenance
          </div>
          <div className="kpi-card__value">{summary?.inProgress ?? 0}</div>
          <div className="kpi-card__sub">Blocked from new job allocation</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CalendarClock size={15} /> Scheduled
          </div>
          <div className="kpi-card__value">{summary?.scheduled ?? 0}</div>
          <div className="kpi-card__sub">Upcoming service tasks</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CheckCircle2 size={15} /> Completed
          </div>
          <div className="kpi-card__value" style={{ color: 'var(--color-success)' }}>
            {summary?.completed ?? 0}
          </div>
          <div className="kpi-card__sub">Servicing finished</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <AlertTriangle size={15} /> Overdue
          </div>
          <div className="kpi-card__value">{summary?.overdue ?? 0}</div>
          <div className="kpi-card__sub">Past scheduled service date</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <IndianRupee size={15} /> Maintenance Spend
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalCost ?? 0)}</div>
          <div className="kpi-card__sub">{summary?.totalRecords ?? 0} total records</div>
        </div>
      </div>

      <div className="flex gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
        <Button
          variant={activeTab === 'records' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('records')}
        >
          Maintenance History ({pagination.total})
        </Button>
        <Button
          variant={activeTab === 'upcoming' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('upcoming')}
        >
          Upcoming & Reminders ({upcoming.scheduled.length + upcoming.serviceDue.length})
        </Button>
      </div>

      {activeTab === 'records' ? (
        <Card title="Maintenance Register">
          <div className="filter-bar">
            <SearchInput
              value={filters.search}
              onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
              placeholder="Search machine, code, type, or provider..."
            />
            <Select
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
              options={MAINTENANCE_STATUS_OPTIONS}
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
                  status: '',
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
            columns={columns}
            data={records}
            loading={loading}
            emptyTitle="No maintenance records"
            emptyDescription="Schedule or record machinery maintenance to track fleet health."
          />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-lg">
          <Card title={`Active & Scheduled Tasks (${upcoming.scheduled.length})`}>
            <Table
              columns={columns}
              data={upcoming.scheduled}
              loading={loading}
              emptyTitle="No scheduled maintenance"
              emptyDescription="All machinery is currently clear of scheduled maintenance."
            />
          </Card>
          <Card title={`Next Service Due Reminders (${upcoming.serviceDue.length})`}>
            <Table
              columns={columns}
              data={upcoming.serviceDue}
              loading={loading}
              emptyTitle="No upcoming service reminders"
              emptyDescription="Completed maintenance records with next service dates will appear here."
            />
          </Card>
        </div>
      )}

      {canCreate && (
        <CreateMaintenanceModal
          isOpen={isCreateOpen}
          onClose={() => setIsCreateOpen(false)}
          onCreated={(created) => {
            setSuccessMessage(
              `Maintenance record created for ${created.machineryNameSnapshot} (${created.status}).`
            );
            loadData();
          }}
        />
      )}
    </DashboardLayout>
  );
}
