import { useCallback, useEffect, useState } from 'react';
import { Play, CheckCircle2, Camera, Clock } from 'lucide-react';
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
import { getJobBadgeVariant } from '../jobs/JobsPage';
import {
  completeJob,
  getJobs,
  startJob,
  uploadJobEvidence,
} from '../../services/jobService';

export default function OperatorDashboardPage({ historyOnly = false }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeJob, setActiveJob] = useState(null);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [startForm, setStartForm] = useState({ initialMeterReading: '', operatorNotes: '' });
  const [completeForm, setCompleteForm] = useState({
    finalMeterReading: '',
    completedArea: '',
    actualWorkingHours: '',
    operatorNotes: '',
  });

  const [evidenceType, setEvidenceType] = useState('COMPLETION');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getJobs({ limit: 50 });
      setJobs(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load assigned jobs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  const pendingCount = jobs.filter((j) => j.status === 'ASSIGNED' || j.status === 'ACCEPTED').length;
  const inProgressCount = jobs.filter((j) => j.status === 'IN_PROGRESS').length;
  const submittedCount = jobs.filter((j) => j.status === 'SUBMITTED').length;
  const verifiedCount = jobs.filter((j) => j.status === 'VERIFIED').length;

  const displayedJobs = historyOnly
    ? jobs.filter((j) => ['SUBMITTED', 'VERIFIED', 'DISPUTED', 'CANCELLED'].includes(j.status))
    : jobs;

  function openJobModal(job) {
    setActiveJob(job);
    setModalError('');
    setStartForm({
      initialMeterReading: job.initialMeterReading ?? '',
      operatorNotes: job.operatorNotes || '',
    });
    setCompleteForm({
      finalMeterReading: job.finalMeterReading ?? '',
      completedArea: job.completedArea ?? String(job.requestedArea || ''),
      actualWorkingHours: job.actualWorkingHours ?? '',
      operatorNotes: job.operatorNotes || '',
    });
    setEvidenceFile(null);
    setEvidenceNotes('');
  }

  async function handleStartSubmit(e) {
    e.preventDefault();
    if (!activeJob) return;
    setModalError('');
    setSubmitting(true);
    try {
      const res = await startJob(activeJob.id, {
        initialMeterReading:
          startForm.initialMeterReading !== '' ? Number(startForm.initialMeterReading) : null,
        operatorNotes: startForm.operatorNotes.trim() || null,
      });
      setActiveJob(res.data?.job || null);
      await loadJobs();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to start job.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCompleteSubmit(e) {
    e.preventDefault();
    if (!activeJob) return;
    setModalError('');
    setSubmitting(true);
    try {
      await completeJob(activeJob.id, {
        finalMeterReading:
          completeForm.finalMeterReading !== '' ? Number(completeForm.finalMeterReading) : null,
        completedArea: Number(completeForm.completedArea),
        actualWorkingHours: Number(completeForm.actualWorkingHours),
        operatorNotes: completeForm.operatorNotes.trim() || null,
      });
      setActiveJob(null);
      await loadJobs();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setModalError(firstIssue || err.response?.data?.message || 'Failed to submit job completion.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleEvidenceUpload(e) {
    e.preventDefault();
    if (!activeJob || !evidenceFile) return;
    setModalError('');
    setUploading(true);
    try {
      const res = await uploadJobEvidence(activeJob.id, {
        file: evidenceFile,
        evidenceType,
        notes: evidenceNotes.trim() || null,
      });
      const added = res.data?.evidence;
      if (added) {
        setActiveJob((prev) =>
          prev ? { ...prev, evidence: [added, ...(prev.evidence || [])] } : prev
        );
      }
      setEvidenceFile(null);
      setEvidenceNotes('');
      await loadJobs();
    } catch (err) {
      setModalError(err.response?.data?.message || 'Failed to upload evidence photo.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <DashboardLayout
      title={historyOnly ? 'Job Execution History' : 'Operator Dashboard'}
      subtitle="View assigned agricultural jobs, record meter readings, upload evidence, and submit completion"
    >
      {error && (
        <div className="auth-alert-error" role="alert">
          {error}
        </div>
      )}

      {!historyOnly && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <Card>
            <div className="text-xs text-muted">Assigned / Pending</div>
            <div className="metric-value" style={{ marginTop: '4px' }}>{pendingCount}</div>
          </Card>
          <Card>
            <div className="text-xs text-muted">In Progress</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-primary)' }}>
              {inProgressCount}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Awaiting Verification</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-warning)' }}>
              {submittedCount}
            </div>
          </Card>
          <Card>
            <div className="text-xs text-muted">Verified Completed</div>
            <div className="metric-value" style={{ marginTop: '4px', color: 'var(--color-success)' }}>
              {verifiedCount}
            </div>
          </Card>
        </div>
      )}

      <Card title={historyOnly ? 'Completed & Submitted Jobs' : 'My Assigned Jobs'}>
        <Table
          columns={[
            { key: 'jobNumber', header: 'Job #' },
            {
              key: 'farmer',
              header: 'Farmer & Field',
              render: (row) => (
                <div>
                  <div className="font-medium">{row.farmer?.user?.name}</div>
                  <div className="text-xs text-muted">
                    {row.field?.fieldName || row.booking?.locationDescription} ({row.farmer?.village})
                  </div>
                </div>
              ),
            },
            {
              key: 'machinery',
              header: 'Machinery',
              render: (row) => (
                <div>
                  <div className="font-medium">{row.machinery?.name}</div>
                  <div className="text-xs text-muted">{row.machinery?.machineCode}</div>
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
              key: 'area',
              header: 'Planned / Completed',
              render: (row) => (
                <div className="text-xs">
                  <div>Planned: {row.requestedArea} {row.areaUnit}</div>
                  {row.completedArea != null && (
                    <div className="font-medium">
                      Actual: {row.completedArea} {row.areaUnit} ({row.actualWorkingHours}h)
                    </div>
                  )}
                </div>
              ),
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
                <Button
                  size="sm"
                  variant={row.status === 'IN_PROGRESS' ? 'primary' : 'secondary'}
                  icon={row.status === 'ASSIGNED' ? Play : Clock}
                  onClick={() => openJobModal(row)}
                >
                  {row.status === 'ASSIGNED' || row.status === 'ACCEPTED'
                    ? 'Start Job'
                    : row.status === 'IN_PROGRESS'
                    ? 'Complete Job'
                    : 'Details'}
                </Button>
              ),
            },
          ]}
          data={displayedJobs}
          loading={loading}
          emptyTitle="No assigned jobs"
          emptyDescription="Jobs assigned to you by the Manager will appear here."
        />
      </Card>

      <Modal
        isOpen={Boolean(activeJob)}
        title={`Job ${activeJob?.jobNumber || ''}`}
        onClose={() => setActiveJob(null)}
      >
        {activeJob && (
          <div className="flex flex-col gap-lg">
            {modalError && (
              <div className="auth-alert-error" role="alert">
                {modalError}
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px',
                padding: '12px',
                backgroundColor: 'var(--color-muted-bg)',
                borderRadius: '8px',
                fontSize: '13px',
              }}
            >
              <div>
                <div className="text-xs text-muted">Farmer</div>
                <div className="font-medium">{activeJob.farmer?.user?.name}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Machinery</div>
                <div className="font-medium">{activeJob.machinery?.name}</div>
              </div>
              <div>
                <div className="text-xs text-muted">Registered Field Area</div>
                <div className="font-medium">
                  {activeJob.field ? `${activeJob.field.area} ${activeJob.field.areaUnit}` : '—'}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted">Planned Service Area</div>
                <div className="font-medium">
                  {activeJob.requestedArea} {activeJob.areaUnit}
                </div>
              </div>
            </div>

            {(activeJob.status === 'ASSIGNED' || activeJob.status === 'ACCEPTED') && (
              <form onSubmit={handleStartSubmit} className="flex flex-col gap-md">
                <Input
                  id="start-meter"
                  label="Initial Meter Reading (optional)"
                  type="number"
                  step="0.01"
                  min="0"
                  value={startForm.initialMeterReading}
                  onChange={(e) =>
                    setStartForm((p) => ({ ...p, initialMeterReading: e.target.value }))
                  }
                />
                <Textarea
                  id="start-notes"
                  label="Operator Notes"
                  value={startForm.operatorNotes}
                  onChange={(e) => setStartForm((p) => ({ ...p, operatorNotes: e.target.value }))}
                />
                <Button type="submit" icon={Play} loading={submitting}>
                  Start Job Now
                </Button>
              </form>
            )}

            {activeJob.status === 'IN_PROGRESS' && (
              <>
                <form onSubmit={handleEvidenceUpload} className="flex flex-col gap-sm">
                  <div className="font-semibold text-sm">Upload Job Evidence Photo</div>
                  <div className="flex gap-md">
                    <div className="w-full">
                      <Select
                        id="ev-type"
                        label="Evidence Type"
                        value={evidenceType}
                        onChange={(e) => setEvidenceType(e.target.value)}
                        options={[
                          { value: 'BEFORE', label: 'Before Work' },
                          { value: 'AFTER', label: 'After Work' },
                          { value: 'COMPLETION', label: 'Completion Proof' },
                        ]}
                      />
                    </div>
                    <div className="w-full">
                      <Input
                        id="ev-file"
                        label="Photo (JPG/PNG/WebP)"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)}
                      />
                    </div>
                  </div>
                  <Input
                    id="ev-notes"
                    label="Evidence Notes (optional)"
                    value={evidenceNotes}
                    onChange={(e) => setEvidenceNotes(e.target.value)}
                  />
                  <Button
                    type="submit"
                    variant="secondary"
                    size="sm"
                    icon={Camera}
                    loading={uploading}
                    disabled={!evidenceFile}
                  >
                    Upload Photo ({activeJob.evidence?.length || 0} uploaded)
                  </Button>
                </form>

                <form
                  onSubmit={handleCompleteSubmit}
                  className="flex flex-col gap-md"
                  style={{ borderTop: '1px solid var(--color-border)', paddingTop: '14px' }}
                >
                  <div className="font-semibold text-sm">Submit Completion Details</div>
                  <div className="flex gap-md">
                    <div className="w-full">
                      <Input
                        id="comp-area"
                        label={`Actual Completed Area (${activeJob.areaUnit})`}
                        type="number"
                        step="0.01"
                        min="0.01"
                        required
                        value={completeForm.completedArea}
                        onChange={(e) =>
                          setCompleteForm((p) => ({ ...p, completedArea: e.target.value }))
                        }
                      />
                    </div>
                    <div className="w-full">
                      <Input
                        id="comp-hours"
                        label="Actual Working Hours"
                        type="number"
                        step="0.1"
                        min="0.1"
                        required
                        value={completeForm.actualWorkingHours}
                        onChange={(e) =>
                          setCompleteForm((p) => ({ ...p, actualWorkingHours: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <Input
                    id="comp-meter"
                    label="Final Meter Reading (optional)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={completeForm.finalMeterReading}
                    onChange={(e) =>
                      setCompleteForm((p) => ({ ...p, finalMeterReading: e.target.value }))
                    }
                  />
                  <Textarea
                    id="comp-notes"
                    label="Completion Remarks"
                    value={completeForm.operatorNotes}
                    onChange={(e) =>
                      setCompleteForm((p) => ({ ...p, operatorNotes: e.target.value }))
                    }
                  />
                  <Button type="submit" icon={CheckCircle2} loading={submitting}>
                    Submit for Manager Verification
                  </Button>
                </form>
              </>
            )}

            {['SUBMITTED', 'VERIFIED', 'DISPUTED'].includes(activeJob.status) && (
              <div className="text-sm">
                <div>
                  <strong>Actual Completed:</strong> {activeJob.completedArea} {activeJob.areaUnit} in{' '}
                  {activeJob.actualWorkingHours} hrs
                </div>
                <div>
                  <strong>Evidence Files:</strong> {activeJob.evidence?.length || 0} attached
                </div>
                {activeJob.verificationRemarks && (
                  <div>
                    <strong>Manager Remarks:</strong> {activeJob.verificationRemarks}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
