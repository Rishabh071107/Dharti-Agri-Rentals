import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Badge, Card, Loader, Table } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';
import { getBookingBadgeVariant } from '../bookings/BookingsPage';

export default function OperationalDashboardPage({ title }) {
  const { user } = useAuth();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    apiClient
      .get('/operations/overview')
      .then((res) => setOverview(res.data?.data || null))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard overview.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardLayout title={title}>
        <Loader label="Loading live operational metrics..." />
      </DashboardLayout>
    );
  }

  const counts = overview?.counts || {};
  const recentBookings = overview?.recentBookings || [];
  const isFarmer = user?.role === 'FARMER';
  const rolePrefix = user?.role === 'OWNER' ? '/owner' : '/manager';

  return (
    <DashboardLayout
      title={title}
      subtitle={`Live operational overview for ${user?.name}`}
    >
      {error && (
        <div className="auth-alert-error" role="alert">
          {error}
        </div>
      )}

      {isFarmer ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <Card>
            <div className="text-xs text-muted">Registered Fields</div>
            <div className="metric-value" style={{ marginTop: '4px' }}>{counts.fields ?? 0}</div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Total Bookings</div>
            <div className="metric-value" style={{ marginTop: '4px' }}>{counts.bookings ?? 0}</div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Pending Approval</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-warning)' }}>
              {counts.pendingBookings ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Rejected Bookings</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-danger)' }}>
              {counts.rejectedBookings ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Active Jobs</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-primary)' }}>
              {counts.activeJobs ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Verified Jobs</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-success)' }}>
              {counts.verifiedJobs ?? 0}
            </div>
          </Card>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <Card>
            <div className="text-xs text-muted">Active Farmers</div>
            <div className="metric-value" style={{ marginTop: '4px' }}>{counts.totalFarmers ?? 0}</div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Available Machinery</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-success)' }}>
              {counts.availableMachinery ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Pending Bookings</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-warning)' }}>
              {counts.pendingBookings ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Awaiting Scheduling</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-info)' }}>
              {counts.approvedBookings ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Active Jobs</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-primary)' }}>
              {counts.activeJobs ?? 0}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Awaiting Verification</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-warning)' }}>
              {counts.submittedJobs ?? 0}
            </div>
          </Card>
        </div>
      )}

      <Card
        title="Recent Bookings"
        actions={
          <Link
            to={isFarmer ? '/farmer/bookings' : `${rolePrefix}/bookings`}
            className="btn btn--secondary btn--sm"
          >
            View All <ArrowRight size={14} />
          </Link>
        }
      >
        <Table
          columns={[
            { key: 'bookingNumber', header: 'Booking #' },
            ...(!isFarmer
              ? [
                  {
                    key: 'farmer',
                    header: 'Farmer',
                    render: (row) => row.farmer?.user?.name || '—',
                  },
                ]
              : []),
            {
              key: 'category',
              header: 'Equipment Category',
              render: (row) => row.machineryCategory?.name || '—',
            },
            {
              key: 'requestedArea',
              header: 'Requested Area',
              render: (row) => `${row.requestedArea} ${row.areaUnit}`,
            },
            {
              key: 'status',
              header: 'Status',
              render: (row) => (
                <Badge variant={getBookingBadgeVariant(row.status)}>
                  {row.status.replace('_', ' ')}
                </Badge>
              ),
            },
          ]}
          data={recentBookings}
          emptyTitle="No bookings yet"
          emptyDescription="Recent machinery booking requests will appear here."
        />
      </Card>
    </DashboardLayout>
  );
}
