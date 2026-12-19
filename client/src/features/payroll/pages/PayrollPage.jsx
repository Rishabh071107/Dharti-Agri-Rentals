import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  Clock,
  Eye,
  IndianRupee,
  Settings,
  Users,
} from 'lucide-react';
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
import { getOperators, getPayrollRecords, getPayrollSummary } from '../payrollApi';
import {
  getPayrollBasePath,
  PAYROLL_STATUS_META,
  PAYROLL_STATUS_OPTIONS,
} from '../payrollUtils';
import CalculatePayrollModal from '../components/CalculatePayrollModal';
import ConfigureWageModal from '../components/ConfigureWageModal';

export default function PayrollPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const canManage = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const isOwner = user?.role === 'OWNER';
  const basePath = getPayrollBasePath(user?.role);

  const [activeTab, setActiveTab] = useState('records');
  const [records, setRecords] = useState([]);
  const [operators, setOperators] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isCalcOpen, setIsCalcOpen] = useState(false);
  const [editingOperator, setEditingOperator] = useState(null);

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
      const promises = [getPayrollSummary(), getPayrollRecords(filters)];
      if (canManage) {
        promises.push(getOperators());
      }
      const [sumRes, recRes, opRes] = await Promise.all(promises);
      setSummary(sumRes.data || null);
      setRecords(recRes.data || []);
      setPagination(recRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      if (opRes) setOperators(opRes.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payroll data');
    } finally {
      setLoading(false);
    }
  }, [filters, canManage]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const payrollColumns = [
    {
      key: 'payrollNumber',
      header: 'Payroll #',
      render: (row) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`${basePath}/${row.id}`)}
        >
          {row.payrollNumber}
        </button>
      ),
    },
    {
      key: 'operator',
      header: 'Operator',
      render: (row) => (
        <div>
          <div className="font-medium">{row.operator?.user?.name || 'Operator'}</div>
          <div className="text-xs text-muted">{row.operator?.employeeCode}</div>
        </div>
      ),
    },
    {
      key: 'period',
      header: 'Period',
      render: (row) => `${formatDate(row.periodStart)} — ${formatDate(row.periodEnd)}`,
    },
    {
      key: 'totalVerifiedHours',
      header: 'Verified Hours',
      render: (row) => `${row.totalVerifiedHours} hrs`,
    },
    {
      key: 'hourlyRateSnapshot',
      header: 'Rate Snapshot',
      render: (row) => `${formatCurrency(row.hourlyRateSnapshot)}/hr`,
    },
    {
      key: 'finalAmount',
      header: 'Final Pay',
      render: (row) => <span className="font-semibold">{formatCurrency(row.finalAmount)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => {
        const meta = PAYROLL_STATUS_META[row.status] || {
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

  const operatorColumns = [
    {
      key: 'employeeCode',
      header: 'Employee Code',
      render: (row) => <span className="font-semibold">{row.employeeCode}</span>,
    },
    {
      key: 'name',
      header: 'Operator Name',
      render: (row) => (
        <div>
          <div className="font-medium">{row.user?.name}</div>
          <div className="text-xs text-muted">{row.user?.email}</div>
        </div>
      ),
    },
    {
      key: 'hourlyWage',
      header: 'Configured Hourly Wage',
      render: (row) => <span className="font-semibold">{formatCurrency(row.hourlyWage)}/hr</span>,
    },
    {
      key: 'isAvailable',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.user?.isActive ? 'success' : 'danger'}>
          {row.user?.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        isOwner ? (
          <Button variant="secondary" size="sm" onClick={() => setEditingOperator(row)}>
            <Settings size={14} /> Configure Wage
          </Button>
        ) : (
          <span className="text-xs text-muted">Owner only</span>
        ),
    },
  ];

  return (
    <DashboardLayout
      title={canManage ? 'Operator Payroll Management' : 'My Payroll'}
      subtitle="Calculate wages strictly from verified working hours, approve payrolls, and track payouts"
      actions={
        canManage ? (
          <Button onClick={() => setIsCalcOpen(true)}>
            <Calculator size={16} /> Calculate Payroll
          </Button>
        ) : null
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <IndianRupee size={15} /> Total Payroll
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalPayrollAmount ?? 0)}</div>
          <div className="kpi-card__sub">{summary?.totalRecords ?? 0} payroll runs</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Clock size={15} /> Verified Hours
          </div>
          <div className="kpi-card__value">{summary?.totalVerifiedHours ?? '0.00'} hrs</div>
          <div className="kpi-card__sub">From verified jobs only</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <CheckCircle2 size={15} /> Paid Payroll
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalPaidAmount ?? 0)}</div>
          <div className="kpi-card__sub">
            Pending payout: {formatCurrency(summary?.approvedPendingPayment ?? 0)}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Users size={15} /> Operators
          </div>
          <div className="kpi-card__value">{summary?.operatorCount ?? 0}</div>
          <div className="kpi-card__sub">Registered operator profiles</div>
        </div>
      </div>

      {canManage && (
        <div className="flex gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
          <Button
            variant={activeTab === 'records' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('records')}
          >
            Payroll History ({pagination.total})
          </Button>
          <Button
            variant={activeTab === 'wages' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('wages')}
          >
            Operator Wage Configuration ({operators.length})
          </Button>
        </div>
      )}

      {activeTab === 'records' ? (
        <Card title="Payroll Register">
          <div className="filter-bar">
            <SearchInput
              value={filters.search}
              onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
              placeholder="Search payroll #, employee code, or operator..."
            />
            <Select
              value={filters.status}
              onChange={(e) => setFilters((prev) => ({ ...prev, status: e.target.value, page: 1 }))}
              options={PAYROLL_STATUS_OPTIONS}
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
            columns={payrollColumns}
            data={records}
            loading={loading}
            emptyTitle="No payroll records"
            emptyDescription="Calculate payroll from verified operator working hours."
          />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
          />
        </Card>
      ) : (
        <Card title="Operator Hourly Wage Configuration">
          <Table
            columns={operatorColumns}
            data={operators}
            loading={loading}
            emptyTitle="No operators found"
            emptyDescription="Operator profiles will appear here once registered."
          />
        </Card>
      )}

      {canManage && (
        <>
          <CalculatePayrollModal
            isOpen={isCalcOpen}
            onClose={() => setIsCalcOpen(false)}
            onCreated={(created) => {
              setSuccessMessage(
                `Payroll ${created.payrollNumber} calculated (${formatCurrency(created.finalAmount)}).`
              );
              loadData();
            }}
          />
          <ConfigureWageModal
            operator={editingOperator}
            onClose={() => setEditingOperator(null)}
            onUpdated={(updated) => {
              setSuccessMessage(
                `Updated hourly wage for ${updated.user?.name} to ${formatCurrency(updated.hourlyWage)}/hr.`
              );
              loadData();
            }}
          />
        </>
      )}
    </DashboardLayout>
  );
}
