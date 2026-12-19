import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, AlertTriangle, CalendarClock, FileText, Wrench } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, Loader, Table } from '../../../components/ui';
import { formatCurrency, formatDate, INVOICE_STATUS_META } from '../../invoices/invoiceUtils';
import { MAINTENANCE_STATUS_META } from '../../maintenance/maintenanceUtils';
import { getManagerDashboard } from '../analyticsApi';

export default function ManagerDashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getManagerDashboard();
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load manager dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const kpis = data?.kpis;

  return (
    <DashboardLayout
      title="Manager Operations & Finance Overview"
      subtitle="Daily collections, machinery maintenance alerts, and operational readiness"
      actions={
        <div className="flex items-center gap-sm">
          <Button variant="secondary" size="sm" onClick={() => navigate('/manager/invoices')}>
            Invoices
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/manager/payments')}>
            Payments
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/manager/maintenance')}>
            Maintenance
          </Button>
        </div>
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}

      {loading && !data ? (
        <Loader label="Loading manager overview..." />
      ) : (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-card__label"><AlertCircle size={15} /> Outstanding Dues</div>
              <div className="kpi-card__value">{formatCurrency(kpis?.outstandingPayments ?? 0)}</div>
              <div className="kpi-card__sub">{kpis?.totalInvoices ?? 0} total invoices</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><Wrench size={15} /> Under Maintenance</div>
              <div className="kpi-card__value">{kpis?.machinesUnderMaintenance ?? 0}</div>
              <div className="kpi-card__sub">Blocked from new allocations</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><AlertTriangle size={15} /> Overdue Services</div>
              <div className="kpi-card__value">{kpis?.overdueMaintenance ?? 0}</div>
              <div className="kpi-card__sub">Past scheduled service date</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-card__label"><CalendarClock size={15} /> Payrolls Awaiting Approval</div>
              <div className="kpi-card__value">{kpis?.pendingPayrolls ?? 0}</div>
              <div className="kpi-card__sub">Pending Owner sign-off</div>
            </div>
          </div>

          <div className="charts-grid-2">
            <Card
              title="Maintenance Alerts & Upcoming"
              actions={
                <Button variant="ghost" size="sm" onClick={() => navigate('/manager/maintenance')}>
                  View All
                </Button>
              }
            >
              <Table
                columns={[
                  { key: 'machineryNameSnapshot', header: 'Machinery' },
                  { key: 'maintenanceType', header: 'Type' },
                  { key: 'scheduledDate', header: 'Scheduled', render: (r) => formatDate(r.scheduledDate) },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => {
                      const meta = MAINTENANCE_STATUS_META[r.status] || { label: r.status, variant: 'neutral' };
                      return <Badge variant={meta.variant}>{meta.label}</Badge>;
                    },
                  },
                ]}
                data={data?.upcomingMaintenance || []}
                emptyTitle="No maintenance alerts"
                emptyDescription="All machinery maintenance tasks are clear."
              />
            </Card>

            <Card
              title="Outstanding Farmer Invoices"
              actions={
                <Button variant="ghost" size="sm" onClick={() => navigate('/manager/payments')}>
                  Collect
                </Button>
              }
            >
              <Table
                columns={[
                  {
                    key: 'invoiceNumber',
                    header: 'Invoice #',
                    render: (r) => (
                      <button
                        type="button"
                        className="link-button font-semibold"
                        onClick={() => navigate(`/manager/invoices/${r.id}`)}
                      >
                        {r.invoiceNumber}
                      </button>
                    ),
                  },
                  { key: 'farmerName', header: 'Farmer' },
                  { key: 'balanceAmount', header: 'Due', render: (r) => formatCurrency(r.balanceAmount) },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => {
                      const meta = INVOICE_STATUS_META[r.status] || { label: r.status, variant: 'neutral' };
                      return <Badge variant={meta.variant}>{meta.label}</Badge>;
                    },
                  },
                ]}
                data={data?.outstandingDues || []}
                emptyTitle="No outstanding invoices"
                emptyDescription="All invoices are settled."
              />
            </Card>
          </div>

          <div style={{ marginTop: 'var(--space-lg)' }}>
            <Card
              title="Recent Invoices"
              actions={
                <Button variant="ghost" size="sm" onClick={() => navigate('/manager/invoices')}>
                  <FileText size={14} /> All Invoices
                </Button>
              }
            >
              <Table
                columns={[
                  { key: 'invoiceNumber', header: 'Invoice #' },
                  { key: 'farmerNameSnapshot', header: 'Farmer' },
                  { key: 'issuedAt', header: 'Issued', render: (r) => formatDate(r.issuedAt) },
                  { key: 'totalAmount', header: 'Total', render: (r) => formatCurrency(r.totalAmount) },
                  {
                    key: 'status',
                    header: 'Status',
                    render: (r) => {
                      const meta = INVOICE_STATUS_META[r.status] || { label: r.status, variant: 'neutral' };
                      return <Badge variant={meta.variant}>{meta.label}</Badge>;
                    },
                  },
                ]}
                data={data?.recentInvoices || []}
                emptyTitle="No recent invoices"
                emptyDescription="Generated invoices will appear here."
              />
            </Card>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
