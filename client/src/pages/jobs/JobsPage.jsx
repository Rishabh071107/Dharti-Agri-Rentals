import { useCallback, useEffect, useState } from 'react';
import { Briefcase, Plus, RefreshCw, ShieldCheck } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Table,
  Textarea,
} from '../../components/ui';
import { getBookings } from '../../services/bookingService';
import { getAvailableMachinery, getMachineryList } from '../../services/machineryService';
import { getAvailableOperators } from '../../services/schedulingService';
import {
  createJobFromBooking,
  getJobs,
  reassignJob,
  verifyJob,
} from '../../services/jobService';

const JOB_STATUS_OPTIONS = [
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'ACCEPTED', label: 'Accepted' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'SUBMITTED', label: 'Submitted' },
  { value: 'VERIFIED', label: 'Verified' },
  { value: 'DISPUTED', label: 'Disputed' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

export function getJobBadgeVariant(status) {
  switch (status) {
    case 'ASSIGNED':
    case 'ACCEPTED':
      return 'info';
    case 'IN_PROGRESS':
      return 'primary';
    case 'SUBMITTED':
      return 'warning';
    case 'VERIFIED':
      return 'success';
    case 'DISPUTED':
    case 'CANCELLED':
      return 'danger';
    default:
      return 'neutral';
  }
}

function toLocalInputValue(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [readyBookings, setReadyBookings] = useState([]);
  const [operators, setOperators] = useState([]);
  const [machines, setMachines] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    bookingId: '',
    machineryId: '',
    operatorId: '',
    scheduledStart: '',
    scheduledEnd: '',
    managerNotes: '',
  });
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  const [reassignTarget, setReassignTarget] = useState(null);
  const [reassignForm, setReassignForm] = useState({});
  const [reassignError, setReassignError] = useState('');
  const [reassigning, setReassigning] = useState(false);

  const [verifyTarget, setVerifyTarget] = useState(null);
  const [verifyRemarks, setVerifyRemarks] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;
      if (operatorFilter) params.operatorId = operatorFilter;

      const [jobsRes, schedBkgRes, appBkgRes] = await Promise.all([
        getJobs(params),
        getBookings({ status: 'SCHEDULED', limit: 50 }),
        getBookings({ status: 'APPROVED', limit: 50 }),
      ]);

      setJobs(jobsRes.data || []);
      setPagination(jobsRes.pagination || { page: 1, totalPages: 1, total: 0 });

      const combined = [...(schedBkgRes.data || []), ...(appBkgRes.data || [])].filter(
        (b) => !b.job
      );
      setReadyBookings(combined);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load jobs.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, operatorFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    Promise.all([getAvailableOperators(), getAvailableMachinery(), getMachineryList({ limit: 100 })])
      .then(([opRes, availRes]) => {
        setOperators(opRes.data?.operators || []);
        setMachines(availRes.data?.machinery || []);
      })
      .catch(() => {});
  }, []);

  function openCreateForBooking(booking) {
    setCreateForm({
      bookingId: booking.id,
      machineryId: booking.allocation?.machineryId || '',
      operatorId: booking.allocation?.operatorId || '',
      scheduledStart: toLocalInputValue(booking.allocation?.scheduledStart),
      scheduledEnd: toLocalInputValue(booking.allocation?.scheduledEnd),
      managerNotes: '',
    });
    setCreateError('');
    setCreateOpen(true);
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      const payload = {
        bookingId: createForm.bookingId,
        ...(createForm.machineryId ? { machineryId: createForm.machineryId } : {}),
        ...(createForm.operatorId ? { operatorId: createForm.operatorId } : {}),
        ...(createForm.scheduledStart
          ? { scheduledStart: new Date(createForm.scheduledStart).toISOString() }
          : {}),
        ...(createForm.scheduledEnd
          ? { scheduledEnd: new Date(createForm.scheduledEnd).toISOString() }
          : {}),
        managerNotes: createForm.managerNotes.trim() || null,
      };
      await createJobFromBooking(payload);
      setCreateOpen(false);
      await loadData();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setCreateError(firstIssue || err.response?.data?.message || 'Failed to create job.');
    } finally {
      setCreating(false);
    }
  }

  function openReassignModal(job) {
    setReassignTarget(job);
    setReassignForm({
      machineryId: job.machineryId,
      operatorId: job.operatorId,
      scheduledStart: toLocalInputValue(job.scheduledStart),
      scheduledEnd: toLocalInputValue(job.scheduledEnd),
      managerNotes: job.managerNotes || '',
    });
    setReassignError('');
  }

  async function handleReassignSubmit(e) {
    e.preventDefault();
    if (!reassignTarget) return;
    setReassignError('');
    setReassigning(true);
    try {
      await reassignJob(reassignTarget.id, {
        machineryId: reassignForm.machineryId,
        operatorId: reassignForm.operatorId,
        scheduledStart: new Date(reassignForm.scheduledStart).toISOString(),
        scheduledEnd: new Date(reassignForm.scheduledEnd).toISOString(),
        managerNotes: reassignForm.managerNotes.trim() || null,
      });
      setReassignTarget(null);
      await loadData();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setReassignError(firstIssue || err.response?.data?.message || 'Failed to update assignment.');
    } finally {
      setReassigning(false);
    }
  }

  async function handleVerifyDecision(decision) {
    if (!verifyTarget) return;
    setVerifyError('');
    setVerifying(true);
    try {
      await verifyJob(verifyTarget.id, {
        decision,
        verificationRemarks: verifyRemarks.trim() || null,
      });
      setVerifyTarget(null);
      setVerifyRemarks('');
      await loadData();
    } catch (err) {
      setVerifyError(err.response?.data?.message || 'Failed to submit verification.');
    } finally {
      setVerifying(false);
    }
  }

  return (
    <DashboardLayout
      title="Job Creation & Assignment"
      subtitle={`Convert scheduled/approved bookings into operational jobs (${pagination.total || 0} total)`}
    >
      {error && (
        <div className="auth-alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-xl">
        <Card
          title="Bookings Ready for Job Creation"
          actions={<Badge variant="info">{readyBookings.length} Ready</Badge>}
        >
          <Table
            columns={[
              { key: 'bookingNumber', header: 'Booking #' },
              {
                key: 'farmer',
                header: 'Farmer & Field',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.farmer?.user?.name}</div>
                    <div className="text-xs text-muted">
                      {row.field?.fieldName || row.locationDescription}
                    </div>
                  </div>
                ),
              },
              {
                key: 'category',
                header: 'Category',
                render: (row) => row.machineryCategory?.name || '—',
              },
              {
                key: 'requestedArea',
                header: 'Planned Area',
                render: (row) => `${row.requestedArea} ${row.areaUnit}`,
              },
              {
                key: 'status',
                header: 'Booking Status',
                render: (row) => <Badge variant="primary">{row.status}</Badge>,
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <Button size="sm" icon={Plus} onClick={() => openCreateForBooking(row)}>
                    Create Job
                  </Button>
                ),
              },
            ]}
            data={readyBookings}
            loading={loading}
            emptyTitle="No bookings awaiting job creation"
            emptyDescription="Scheduled or approved bookings without an active job will appear here."
          />
        </Card>

        <Card title="Operational Jobs">
          <div className="flex flex-wrap items-center gap-md" style={{ marginBottom: '16px' }}>
            <div style={{ flex: '1 1 240px' }}>
              <SearchInput
                placeholder="Search by job #, booking #, farmer, or machine..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
              />
            </div>
            <div style={{ flex: '0 1 180px' }}>
              <Select
                id="job-status-filter"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="All Statuses"
                options={JOB_STATUS_OPTIONS}
              />
            </div>
            <div style={{ flex: '0 1 200px' }}>
              <Select
                id="job-operator-filter"
                value={operatorFilter}
                onChange={(e) => {
                  setOperatorFilter(e.target.value);
                  setPage(1);
                }}
                placeholder="All Operators"
                options={operators.map((op) => ({
                  value: op.id,
                  label: `${op.user?.name} (${op.employeeCode})`,
                }))}
              />
            </div>
          </div>

          <Table
            columns={[
              {
                key: 'jobNumber',
                header: 'Job / Booking',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.jobNumber}</div>
                    <div className="text-xs text-muted">{row.booking?.bookingNumber}</div>
                  </div>
                ),
              },
              {
                key: 'farmer',
                header: 'Farmer & Field',
                render: (row) => (
                  <div>
                    <div className="font-medium">{row.farmer?.user?.name}</div>
                    <div className="text-xs text-muted">{row.field?.fieldName || '—'}</div>
                  </div>
                ),
              },
              {
                key: 'machinery',
                header: 'Machine & Operator',
                render: (row) => (
                  <div className="text-xs">
                    <div className="font-medium">{row.machinery?.name}</div>
                    <div className="text-muted">
                      {row.operator?.user?.name} ({row.operator?.employeeCode})
                    </div>
                  </div>
                ),
              },
              {
                key: 'schedule',
                header: 'Scheduled Time',
                render: (row) => (
                  <div className="text-xs">
                    <div>{new Date(row.scheduledStart).toLocaleString('en-IN')}</div>
                    <div className="text-muted">
                      to {new Date(row.scheduledEnd).toLocaleTimeString('en-IN')}
                    </div>
                  </div>
                ),
              },
              {
                key: 'requestedArea',
                header: 'Planned Area',
                render: (row) => `${row.requestedArea} ${row.areaUnit}`,
              },
              {
                key: 'status',
                header: 'Status',
                render: (row) => (
                  <Badge variant={getJobBadgeVariant(row.status)}>
                    {row.status.replace('_', ' ')}
                  </Badge>
                ),
              },
              {
                key: 'actions',
                header: 'Actions',
                render: (row) => (
                  <div className="flex items-center gap-xs">
                    {(row.status === 'ASSIGNED' || row.status === 'ACCEPTED') && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={RefreshCw}
                        onClick={() => openReassignModal(row)}
                      >
                        Reassign
                      </Button>
                    )}
                    {row.status === 'SUBMITTED' && (
                      <Button
                        size="sm"
                        variant="primary"
                        icon={ShieldCheck}
                        onClick={() => {
                          setVerifyTarget(row);
                          setVerifyRemarks('');
                          setVerifyError('');
                        }}
                      >
                        Verify
                      </Button>
                    )}
                  </div>
                ),
              },
            ]}
            data={jobs}
            loading={loading}
            emptyTitle="No jobs created yet"
            emptyDescription="Convert a scheduled or approved booking above to assign a job."
          />

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </Card>
      </div>

      <Modal
        isOpen={createOpen}
        title="Create & Assign Job"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={creating}>
              Cancel
            </Button>
            <Button type="submit" form="create-job-form" icon={Briefcase} loading={creating}>
              Create Job
            </Button>
          </>
        }
      >
        {createError && (
          <div className="auth-alert-error" role="alert">
            {createError}
          </div>
        )}
        <form id="create-job-form" onSubmit={handleCreateSubmit} className="flex flex-col gap-md">
          <Select
            id="job-machine"
            label="Assigned Machinery"
            required
            placeholder="Select machine..."
            value={createForm.machineryId}
            onChange={(e) => setCreateForm((p) => ({ ...p, machineryId: e.target.value }))}
            options={machines.map((m) => ({
              value: m.id,
              label: `${m.name} (${m.machineCode})`,
            }))}
          />
          <Select
            id="job-operator"
            label="Assigned Operator"
            required
            placeholder="Select operator..."
            value={createForm.operatorId}
            onChange={(e) => setCreateForm((p) => ({ ...p, operatorId: e.target.value }))}
            options={operators.map((op) => ({
              value: op.id,
              label: `${op.user?.name} (${op.employeeCode})`,
            }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="job-start"
                label="Scheduled Start"
                type="datetime-local"
                required
                value={createForm.scheduledStart}
                onChange={(e) => setCreateForm((p) => ({ ...p, scheduledStart: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="job-end"
                label="Scheduled End"
                type="datetime-local"
                required
                value={createForm.scheduledEnd}
                onChange={(e) => setCreateForm((p) => ({ ...p, scheduledEnd: e.target.value }))}
              />
            </div>
          </div>
          <Textarea
            id="job-notes"
            label="Manager Notes"
            value={createForm.managerNotes}
            onChange={(e) => setCreateForm((p) => ({ ...p, managerNotes: e.target.value }))}
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(reassignTarget)}
        title={`Reassign ${reassignTarget?.jobNumber || ''}`}
        onClose={() => setReassignTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setReassignTarget(null)}
              disabled={reassigning}
            >
              Cancel
            </Button>
            <Button type="submit" form="reassign-job-form" loading={reassigning}>
              Save Assignment
            </Button>
          </>
        }
      >
        {reassignError && (
          <div className="auth-alert-error" role="alert">
            {reassignError}
          </div>
        )}
        <form id="reassign-job-form" onSubmit={handleReassignSubmit} className="flex flex-col gap-md">
          <Select
            id="re-machine"
            label="Machinery"
            required
            value={reassignForm.machineryId || ''}
            onChange={(e) => setReassignForm((p) => ({ ...p, machineryId: e.target.value }))}
            options={machines.map((m) => ({
              value: m.id,
              label: `${m.name} (${m.machineCode})`,
            }))}
          />
          <Select
            id="re-operator"
            label="Operator"
            required
            value={reassignForm.operatorId || ''}
            onChange={(e) => setReassignForm((p) => ({ ...p, operatorId: e.target.value }))}
            options={operators.map((op) => ({
              value: op.id,
              label: `${op.user?.name} (${op.employeeCode})`,
            }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="re-start"
                label="Scheduled Start"
                type="datetime-local"
                required
                value={reassignForm.scheduledStart || ''}
                onChange={(e) =>
                  setReassignForm((p) => ({ ...p, scheduledStart: e.target.value }))
                }
              />
            </div>
            <div className="w-full">
              <Input
                id="re-end"
                label="Scheduled End"
                type="datetime-local"
                required
                value={reassignForm.scheduledEnd || ''}
                onChange={(e) => setReassignForm((p) => ({ ...p, scheduledEnd: e.target.value }))}
              />
            </div>
          </div>
          <Textarea
            id="re-notes"
            label="Manager Notes"
            value={reassignForm.managerNotes || ''}
            onChange={(e) => setReassignForm((p) => ({ ...p, managerNotes: e.target.value }))}
          />
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(verifyTarget)}
        title={`Verify Job ${verifyTarget?.jobNumber || ''}`}
        onClose={() => setVerifyTarget(null)}
        footer={
          <>
            <Button
              variant="danger"
              disabled={verifying}
              onClick={() => handleVerifyDecision('DISPUTED')}
            >
              Dispute
            </Button>
            <Button
              variant="primary"
              loading={verifying}
              onClick={() => handleVerifyDecision('VERIFIED')}
            >
              Approve &amp; Verify
            </Button>
          </>
        }
      >
        {verifyTarget && (
          <div className="flex flex-col gap-md">
            {verifyError && (
              <div className="auth-alert-error" role="alert">
                {verifyError}
              </div>
            )}
            <div className="text-sm">
              <div>
                <strong>Planned Area:</strong> {verifyTarget.requestedArea} {verifyTarget.areaUnit}
              </div>
              <div>
                <strong>Actual Completed Area:</strong> {verifyTarget.completedArea}{' '}
                {verifyTarget.areaUnit}
              </div>
              <div>
                <strong>Actual Working Hours:</strong> {verifyTarget.actualWorkingHours} hrs
              </div>
              <div>
                <strong>Meter Readings:</strong>{' '}
                {verifyTarget.initialMeterReading ?? '—'} → {verifyTarget.finalMeterReading ?? '—'}
              </div>
              <div>
                <strong>Evidence Attached:</strong> {verifyTarget.evidence?.length || 0} file(s)
              </div>
            </div>
            <Textarea
              id="verify-remarks"
              label="Verification Remarks (required if disputing)"
              value={verifyRemarks}
              onChange={(e) => setVerifyRemarks(e.target.value)}
            />
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
