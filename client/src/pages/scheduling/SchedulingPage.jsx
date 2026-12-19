import { useCallback, useEffect, useState } from 'react';
import { CalendarCheck, Sparkles, AlertTriangle } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Table,
  Textarea,
} from '../../components/ui';
import { getBookings } from '../../services/bookingService';
import {
  confirmAllocation,
  getSchedule,
  getSchedulingRecommendations,
} from '../../services/schedulingService';

function toLocalInputValue(isoString) {
  if (!isoString) return '';
  const d = new Date(isoString);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function SchedulingPage() {
  const [approvedBookings, setApprovedBookings] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedBooking, setSelectedBooking] = useState(null);
  const [scheduledStart, setScheduledStart] = useState('');
  const [scheduledEnd, setScheduledEnd] = useState('');
  const [bufferMinutes, setBufferMinutes] = useState('30');
  const [estimatedTravelMinutes, setEstimatedTravelMinutes] = useState('15');
  const [notes, setNotes] = useState('');

  const [recLoading, setRecLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);
  const [machineryId, setMachineryId] = useState('');
  const [operatorId, setOperatorId] = useState('');
  const [allocError, setAllocError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [bkgRes, schRes] = await Promise.all([
        getBookings({ status: 'APPROVED', limit: 50 }),
        getSchedule(),
      ]);
      setApprovedBookings(bkgRes.data || []);
      setAllocations(schRes.data?.allocations || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load scheduling data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function fetchRecommendations(booking, customStart, customEnd, customBuffer) {
    setRecLoading(true);
    setAllocError('');
    try {
      const params = {
        bookingId: booking.id,
        bufferMinutes: Number(customBuffer || 30),
        tzOffsetMinutes: new Date().getTimezoneOffset(),
      };
      if (customStart && customEnd) {
        params.scheduledStart = new Date(customStart).toISOString();
        params.scheduledEnd = new Date(customEnd).toISOString();
      }
      const res = await getSchedulingRecommendations(params);
      const rec = res.data;
      setRecommendations(rec);

      if (!customStart && rec.window) {
        setScheduledStart(toLocalInputValue(rec.window.scheduledStart));
        setScheduledEnd(toLocalInputValue(rec.window.scheduledEnd));
      }
      setMachineryId(rec.availableMachinery?.[0]?.id || '');
      setOperatorId(rec.availableOperators?.[0]?.id || '');
    } catch (err) {
      setAllocError(err.response?.data?.message || 'Failed to generate recommendations.');
    } finally {
      setRecLoading(false);
    }
  }

  function openAllocateModal(booking) {
    setSelectedBooking(booking);
    setRecommendations(null);
    setMachineryId('');
    setOperatorId('');
    setNotes('');
    setAllocError('');
    fetchRecommendations(booking, null, null, '30');
  }

  async function handleConfirmAllocation(e) {
    e.preventDefault();
    if (!selectedBooking) return;
    setAllocError('');
    setSubmitting(true);
    try {
      await confirmAllocation({
        bookingId: selectedBooking.id,
        machineryId,
        operatorId,
        scheduledStart: new Date(scheduledStart).toISOString(),
        scheduledEnd: new Date(scheduledEnd).toISOString(),
        bufferMinutes: Number(bufferMinutes || 30),
        estimatedTravelMinutes: Number(estimatedTravelMinutes || 0),
        tzOffsetMinutes: new Date().getTimezoneOffset(),
        notes: notes.trim() || null,
      });
      setSelectedBooking(null);
      await loadData();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setAllocError(firstIssue || err.response?.data?.message || 'Failed to confirm allocation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout
      title="Scheduling & Resource Allocation"
      subtitle="Check machine & operator availability, prevent conflicts, and approve schedules"
    >
      {error && (
        <div className="auth-alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-xl">
        <Card
          title="Approved Bookings Awaiting Allocation"
          actions={<Badge variant="warning">{approvedBookings.length} Pending</Badge>}
        >
          <Table
            columns={[
              { key: 'bookingNumber', header: 'Booking #' },
              {
                key: 'farmer',
                header: 'Farmer & Village',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.farmer?.user?.name}</div>
                    <div className="text-xs text-muted">{row.farmer?.village}</div>
                  </div>
                ),
              },
              {
                key: 'category',
                header: 'Category',
                render: (row) => row.machineryCategory?.name || '—',
              },
              {
                key: 'area',
                header: 'Requested Area',
                render: (row) => `${row.requestedArea} ${row.areaUnit}`,
              },
              {
                key: 'preferredDate',
                header: 'Preferred Date',
                render: (row) => new Date(row.preferredDate).toLocaleDateString('en-IN'),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <Button
                    size="sm"
                    icon={CalendarCheck}
                    onClick={() => openAllocateModal(row)}
                  >
                    Schedule &amp; Allocate
                  </Button>
                ),
              },
            ]}
            data={approvedBookings}
            loading={loading}
            emptyTitle="No approved bookings waiting"
            emptyDescription="Approve pending booking requests first to schedule machinery and operators."
          />
        </Card>

        <Card
          title="Confirmed Schedule Timeline"
          actions={<Badge variant="info">{allocations.length} Active</Badge>}
        >
          <Table
            columns={[
              {
                key: 'booking',
                header: 'Booking #',
                render: (row) => row.booking?.bookingNumber || '—',
              },
              {
                key: 'window',
                header: 'Scheduled Window',
                render: (row) => (
                  <div className="text-xs">
                    <div className="font-medium">
                      {new Date(row.scheduledStart).toLocaleString('en-IN')}
                    </div>
                    <div className="text-muted">
                      to {new Date(row.scheduledEnd).toLocaleTimeString('en-IN')} ({row.bufferMinutes}m buffer)
                    </div>
                  </div>
                ),
              },
              {
                key: 'machinery',
                header: 'Assigned Machine',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.machinery?.name}</div>
                    <div className="text-xs text-muted">{row.machinery?.machineCode}</div>
                  </div>
                ),
              },
              {
                key: 'operator',
                header: 'Assigned Operator',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.operator?.user?.name}</div>
                    <div className="text-xs text-muted">{row.operator?.employeeCode}</div>
                  </div>
                ),
              },
              {
                key: 'farmer',
                header: 'Farmer & Location',
                render: (row) => (
                  <div className="text-xs">
                    <div className="font-medium">{row.booking?.farmer?.user?.name}</div>
                    <div className="text-muted">{row.booking?.locationDescription}</div>
                  </div>
                ),
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => <Badge variant="success">{row.status}</Badge>,
              },
            ]}
            data={allocations}
            loading={loading}
            emptyTitle="No active allocations"
            emptyDescription="Confirmed machinery and operator schedules will appear here."
          />
        </Card>
      </div>

      <Modal
        isOpen={Boolean(selectedBooking)}
        title={`Schedule ${selectedBooking?.bookingNumber || ''}`}
        onClose={() => setSelectedBooking(null)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setSelectedBooking(null)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="allocate-form"
              variant="success"
              loading={submitting}
              disabled={!machineryId || !operatorId}
            >
              Approve &amp; Allocate
            </Button>
          </>
        }
      >
        {allocError && (
          <div className="auth-alert-error" role="alert">
            {allocError}
          </div>
        )}

        {recommendations?.conflictWarnings?.length > 0 && (
          <div
            style={{
              backgroundColor: 'var(--color-warning-bg)',
              color: 'var(--color-warning)',
              padding: '10px 12px',
              borderRadius: '8px',
              fontSize: '13px',
              marginBottom: '12px',
            }}
          >
            {recommendations.conflictWarnings.map((w, idx) => (
              <div key={idx} className="flex items-center gap-xs">
                <AlertTriangle size={14} />
                <span>{w}</span>
              </div>
            ))}
          </div>
        )}

        <form id="allocate-form" onSubmit={handleConfirmAllocation} className="flex flex-col gap-md">
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="sched-start"
                label="Scheduled Start"
                type="datetime-local"
                required
                value={scheduledStart}
                onChange={(e) => {
                  const nextStart = e.target.value;
                  setScheduledStart(nextStart);
                  if (nextStart && scheduledEnd) {
                    fetchRecommendations(selectedBooking, nextStart, scheduledEnd, bufferMinutes);
                  }
                }}
              />
            </div>
            <div className="w-full">
              <Input
                id="sched-end"
                label="Scheduled End"
                type="datetime-local"
                required
                value={scheduledEnd}
                onChange={(e) => {
                  const nextEnd = e.target.value;
                  setScheduledEnd(nextEnd);
                  if (scheduledStart && nextEnd) {
                    fetchRecommendations(selectedBooking, scheduledStart, nextEnd, bufferMinutes);
                  }
                }}
              />
            </div>
          </div>

          <div className="flex gap-md items-center">
            <div className="w-full">
              <Input
                id="sched-buffer"
                label="Buffer (mins)"
                type="number"
                min="0"
                max="240"
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(e.target.value)}
              />
            </div>
            <div className="w-full">
              <Input
                id="sched-travel"
                label="Est. Travel (mins)"
                type="number"
                min="0"
                max="240"
                value={estimatedTravelMinutes}
                onChange={(e) => setEstimatedTravelMinutes(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              icon={Sparkles}
              loading={recLoading}
              onClick={() =>
                fetchRecommendations(selectedBooking, scheduledStart, scheduledEnd, bufferMinutes)
              }
            >
              Refresh Availability &amp; Suggestions
            </Button>
          </div>

          <Select
            id="sched-machine"
            label="Available Machinery"
            required
            placeholder="Select available machine..."
            value={machineryId}
            onChange={(e) => setMachineryId(e.target.value)}
            options={(recommendations?.availableMachinery || []).map((m) => ({
              value: m.id,
              label: `${m.name} (${m.machineCode})`,
            }))}
          />

          <Select
            id="sched-operator"
            label="Available Operator"
            required
            placeholder="Select available operator..."
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            options={(recommendations?.availableOperators || []).map((op) => ({
              value: op.id,
              label: `${op.user?.name} (${op.employeeCode})`,
            }))}
          />

          <Textarea
            id="sched-notes"
            label="Allocation Notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </form>
      </Modal>
    </DashboardLayout>
  );
}
