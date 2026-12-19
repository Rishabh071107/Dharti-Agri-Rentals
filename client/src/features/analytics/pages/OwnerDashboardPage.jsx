import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  CheckCircle2,
  Fuel,
  IndianRupee,
  Landmark,
  TrendingUp,
  Users,
  Wrench,
} from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, EmptyState, Input, Loader, Select, Table } from '../../../components/ui';
import { formatCurrency, formatDate, INVOICE_STATUS_META } from '../../invoices/invoiceUtils';
import { getMachineryList } from '../../../services/machineryService';
import { getAvailableOperators } from '../../../services/schedulingService';
import { getFarmers } from '../../../services/farmerService';
import { getOwnerDashboard } from '../analyticsApi';

const PRESET_OPTIONS = [
  { value: 'ALL_TIME', label: 'All Time' },
  { value: 'TODAY', label: 'Today' },
  { value: 'LAST_7_DAYS', label: 'Last 7 Days' },
  { value: 'LAST_30_DAYS', label: 'Last 30 Days' },
  { value: 'CURRENT_MONTH', label: 'Current Month' },
  { value: 'PREVIOUS_MONTH', label: 'Previous Month' },
  { value: 'CUSTOM', label: 'Custom Date Range' },
];

const CHART_COLORS = ['#714B67', '#16A34A', '#2563EB', '#D97706', '#DC2626'];

export default function OwnerDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [machineryOptions, setMachineryOptions] = useState([]);
  const [operatorOptions, setOperatorOptions] = useState([]);
  const [villageOptions, setVillageOptions] = useState([]);

  const [filters, setFilters] = useState({
    preset: 'ALL_TIME',
    fromDate: '',
    toDate: '',
    village: '',
    machineryId: '',
    operatorId: '',
    jobStatus: '',
  });

  useEffect(() => {
    Promise.all([
      getMachineryList({ limit: 100 }),
      getAvailableOperators(),
      getFarmers({ limit: 100 }),
    ])
      .then(([machRes, opRes, farmerRes]) => {
        setMachineryOptions(machRes.data || []);
        setOperatorOptions(opRes.data?.operators || []);
        const villageMap = new Map();
        for (const f of farmerRes.data || []) {
          const v = f.village?.trim();
          if (v && !villageMap.has(v.toLowerCase())) {
            villageMap.set(v.toLowerCase(), v);
          }
        }
        const villages = Array.from(villageMap.values()).sort((a, b) => a.localeCompare(b));
        setVillageOptions(villages);
      })
      .catch(() => {});
  }, []);

  const loadAnalytics = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await getOwnerDashboard(filters);
      if (!signal?.cancelled) {
        setData(res.data);
      }
    } catch (err) {
      if (!signal?.cancelled) {
        setError(err.response?.data?.message || 'Failed to load business analytics');
      }
    } finally {
      if (!signal?.cancelled) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    const signal = { cancelled: false };
    loadAnalytics(signal);
    return () => {
      signal.cancelled = true;
    };
  }, [loadAnalytics]);

  const kpis = data?.kpis;

  const machineryColumns = [
    { key: 'machineryName', header: 'Machinery', render: (r) => <strong>{r.machineryName}</strong> },
    { key: 'invoiceCount', header: 'Invoices' },
    { key: 'invoicedRevenue', header: 'Invoiced Revenue', render: (r) => formatCurrency(r.invoicedRevenue) },
    { key: 'fuelCost', header: 'Fuel Cost', render: (r) => formatCurrency(r.fuelCost) },
    { key: 'maintenanceCost', header: 'Maintenance Cost', render: (r) => formatCurrency(r.maintenanceCost) },
    {
      key: 'netContribution',
      header: 'Est. Contribution',
      render: (r) => <strong>{formatCurrency(r.netContribution)}</strong>,
    },
  ];

  const duesColumns = [
    {
      key: 'invoiceNumber',
      header: 'Invoice #',
      render: (r) => (
        <button
          type="button"
          className="link-button font-semibold"
          onClick={() => navigate(`/owner/invoices/${r.id}`)}
        >
          {r.invoiceNumber}
        </button>
      ),
    },
    { key: 'farmerName', header: 'Farmer' },
    { key: 'village', header: 'Village', render: (r) => r.village || '—' },
    { key: 'dueDate', header: 'Due Date', render: (r) => formatDate(r.dueDate) },
    { key: 'balanceAmount', header: 'Outstanding', render: (r) => <strong>{formatCurrency(r.balanceAmount)}</strong> },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        const meta = INVOICE_STATUS_META[r.status] || { label: r.status, variant: 'neutral' };
        return <Badge variant={meta.variant}>{meta.label}</Badge>;
      },
    },
  ];

  return (
    <DashboardLayout
      title="Owner Business Analytics"
      subtitle="Real-time financial performance, collections, fleet expenses, and operational indicators"
    >
      {error && <div className="alert alert--danger">{error}</div>}

      <Card title="Analytics Filters">
        <div className="filter-bar">
          <Select
            value={filters.preset}
            onChange={(e) => setFilters((prev) => ({ ...prev, preset: e.target.value }))}
            options={PRESET_OPTIONS}
          />
          {filters.preset === 'CUSTOM' && (
            <>
              <Input
                type="date"
                value={filters.fromDate}
                onChange={(e) => setFilters((prev) => ({ ...prev, fromDate: e.target.value }))}
                aria-label="From date"
              />
              <Input
                type="date"
                value={filters.toDate}
                onChange={(e) => setFilters((prev) => ({ ...prev, toDate: e.target.value }))}
                aria-label="To date"
              />
            </>
          )}
          <Select
            value={filters.village}
            onChange={(e) => setFilters((prev) => ({ ...prev, village: e.target.value }))}
            options={[
              { value: '', label: 'All Villages' },
              ...villageOptions.map((v) => ({ value: v, label: v })),
            ]}
          />
          <Select
            value={filters.machineryId}
            onChange={(e) => setFilters((prev) => ({ ...prev, machineryId: e.target.value }))}
            options={[
              { value: '', label: 'All Machinery' },
              ...machineryOptions.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.machineCode})`,
              })),
            ]}
          />
          <Select
            value={filters.operatorId}
            onChange={(e) => setFilters((prev) => ({ ...prev, operatorId: e.target.value }))}
            options={[
              { value: '', label: 'All Operators' },
              ...operatorOptions.map((op) => ({
                value: op.id,
                label: `${op.user?.name || 'Operator'} (${op.employeeCode || 'OP'})`,
              })),
            ]}
          />
          <Select
            value={filters.jobStatus}
            onChange={(e) => setFilters((prev) => ({ ...prev, jobStatus: e.target.value }))}
            options={[
              { value: '', label: 'All Job Statuses' },
              { value: 'ASSIGNED', label: 'Assigned' },
              { value: 'ACCEPTED', label: 'Accepted' },
              { value: 'IN_PROGRESS', label: 'In Progress' },
              { value: 'SUBMITTED', label: 'Submitted' },
              { value: 'VERIFIED', label: 'Verified' },
              { value: 'DISPUTED', label: 'Disputed' },
              { value: 'CANCELLED', label: 'Cancelled' },
            ]}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setFilters({
                preset: 'ALL_TIME',
                fromDate: '',
                toDate: '',
                village: '',
                machineryId: '',
                operatorId: '',
                jobStatus: '',
              })
            }
          >
            Reset
          </Button>
        </div>
      </Card>

      {loading && !data ? (
        <Loader label="Computing live analytics..." />
      ) : (
        <>
          <div className="kpi-grid" style={{ marginTop: 'var(--space-lg)' }}>
            <div className="kpi-card">
              <div className="kpi-card__label"><IndianRupee size={15} /> Invoiced Revenue</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.totalRevenue ?? 0)}</div>
              <div className="kpi-card__sub">{kpis?.totalInvoices ?? 0} active invoices</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><CheckCircle2 size={15} /> Cash Collected</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.amountCollected ?? 0)}</div>
              <div className="kpi-card__sub">Actual recorded payments only</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><AlertCircle size={15} /> Outstanding Dues</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.outstandingPayments ?? 0)}</div>
              <div className="kpi-card__sub">Pending farmer collections</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><TrendingUp size={15} /> Est. Contribution</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.estimatedContribution ?? 0)}</div>
              <div className="kpi-card__sub">Revenue − (Fuel + Maint + Payroll)</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><Fuel size={15} /> Fuel Expenditure</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.fuelExpenditure ?? 0)}</div>
              <div className="kpi-card__sub">Diesel & field fuel logs</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><Wrench size={15} /> Maintenance Spend</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.maintenanceExpenditure ?? 0)}</div>
              <div className="kpi-card__sub">
                {kpis?.machinesUnderMaintenance ?? 0} / {kpis?.machineryCount ?? 0} under maintenance
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><Users size={15} /> Operator Payroll</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.payrollExpenditure ?? 0)}</div>
              <div className="kpi-card__sub">Verified working hours</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><Landmark size={15} /> Subsidy Received</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.subsidyReceived ?? 0)}</div>
              <div className="kpi-card__sub">
                Pending (not income): {formatCurrency(kpis?.pendingSubsidy ?? 0)}
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><TrendingUp size={15} /> Fleet Utilization</div>
              <div className="kpi-card__value">{kpis?.machineryUtilizationPct ?? 0}%</div>
              <div className="kpi-card__sub">
                {kpis?.machineryCount ?? 0} machines •{' '}
                {data?.operationalModelsLinked
                  ? `${kpis?.completedJobs ?? 0} verified / ${kpis?.pendingJobs ?? 0} pending jobs`
                  : 'Jobs link after Dev A merge'}
              </div>
            </div>
          </div>

          <div className="charts-grid-2">
            <Card title="Invoiced Revenue vs Cash Collection Trends">
              {data?.revenueTrends?.length > 0 ? (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <BarChart data={data.revenueTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                      <XAxis dataKey="period" />
                      <YAxis />
                      <Tooltip formatter={(v) => formatCurrency(v)} />
                      <Legend />
                      <Bar dataKey="invoiced" name="Invoiced Revenue" fill="#714B67" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="collected" name="Cash Collected" fill="#16A34A" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  title="No revenue trend data"
                  description="Invoices and payments in the selected date range will appear here."
                />
              )}
            </Card>

            <Card title="Operating Expense Breakdown">
              {Number(kpis?.totalOperatingExpenses || 0) > 0 ? (
                <div style={{ width: '100%', height: 280 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie
                        data={data.expenseBreakdown}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={95}
                        label={(entry) => `${entry.category}: ${formatCurrency(entry.amount)}`}
                      >
                        {data.expenseBreakdown.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <EmptyState
                  title="No expense records"
                  description="Fuel, maintenance, and payroll expenses will appear here."
                />
              )}
            </Card>
          </div>

          <div className="charts-grid-2" style={{ marginTop: 'var(--space-lg)' }}>
            <Card title="Village-wise Billed Demand">
              <Table
                columns={[
                  { key: 'village', header: 'Village' },
                  { key: 'invoices', header: 'Invoices' },
                  { key: 'revenue', header: 'Invoiced Revenue', render: (r) => formatCurrency(r.revenue) },
                ]}
                data={data?.villageDemand || []}
                rowKey="village"
                emptyTitle="No village demand data"
                emptyDescription="Village demand aggregates from issued invoices."
              />
            </Card>

            <Card title="Payment Collection Methods">
              <Table
                columns={[
                  { key: 'method', header: 'Method' },
                  { key: 'count', header: 'Transactions' },
                  { key: 'amount', header: 'Collected', render: (r) => formatCurrency(r.amount) },
                ]}
                data={data?.paymentMethodBreakdown || []}
                rowKey="method"
                emptyTitle="No payments recorded"
                emptyDescription="Payment method totals will appear once payments are collected."
              />
            </Card>
          </div>

          <div className="flex flex-col gap-lg" style={{ marginTop: 'var(--space-lg)' }}>
            <Card title="Machinery-wise Revenue & Operating Cost">
              <Table
                columns={machineryColumns}
                data={data?.machineryPerformance || []}
                rowKey="machineryName"
                emptyTitle="No machinery performance data"
                emptyDescription="Machinery revenue and fuel/maintenance costs will appear here."
              />
            </Card>

            <Card title="Top Outstanding Farmer Dues">
              <Table
                columns={duesColumns}
                data={data?.outstandingDues || []}
                emptyTitle="No outstanding dues"
                emptyDescription="All active invoices are settled."
              />
            </Card>
          </div>

          {data?.accountingNote && (
            <p className="text-xs text-muted" style={{ marginTop: 'var(--space-md)' }}>
              {data.accountingNote}
            </p>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
