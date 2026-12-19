import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, CheckCircle2, Play } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, ConfirmDialog, Loader } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import {
  getMachineryMaintenanceHistory,
  getMaintenanceById,
  updateMaintenanceRecord,
} from '../maintenanceApi';
import { getMaintenanceBasePath, MAINTENANCE_STATUS_META } from '../maintenanceUtils';
import CompleteMaintenanceModal from '../components/CompleteMaintenanceModal';

export default function MaintenanceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const basePath = getMaintenanceBasePath(user?.role);

  const [record, setRecord] = useState(null);
  const [availability, setAvailability] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const loadRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getMaintenanceById(id);
      setRecord(res.data);
      if (res.data?.machineryId) {
        const histRes = await getMachineryMaintenanceHistory(res.data.machineryId);
        setAvailability(histRes.data?.availability || null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load maintenance record');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  const handleStatusChange = async (nextStatus) => {
    setUpdating(true);
    setActionError('');
    try {
      await updateMaintenanceRecord(id, { status: nextStatus });
      setConfirmCancel(false);
      await loadRecord();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update maintenance status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Maintenance Details">
        <Loader label="Loading maintenance record..." />
      </DashboardLayout>
    );
  }

  if (error || !record) {
    return (
      <DashboardLayout
        title="Maintenance Details"
        actions={
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back to Maintenance
          </Button>
        }
      >
        <div className="alert alert--danger">{error || 'Maintenance record not found'}</div>
      </DashboardLayout>
    );
  }

  const meta = MAINTENANCE_STATUS_META[record.status] || {
    label: record.status,
    variant: 'neutral',
  };

  const canStart = record.status === 'SCHEDULED';
  const canComplete = record.status === 'SCHEDULED' || record.status === 'IN_PROGRESS';
  const canCancel = record.status === 'SCHEDULED' || record.status === 'IN_PROGRESS';

  return (
    <DashboardLayout
      title={`${record.machineryNameSnapshot} — ${record.maintenanceType}`}
      subtitle={`Machine ID: ${record.machineryId} • Created ${formatDate(record.createdAt)}`}
      actions={
        <div className="flex items-center gap-sm">
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back
          </Button>
          {canStart && (
            <Button onClick={() => handleStatusChange('IN_PROGRESS')} loading={updating}>
              <Play size={16} /> Start Maintenance
            </Button>
          )}
          {canComplete && (
            <Button onClick={() => setIsCompleteOpen(true)}>
              <CheckCircle2 size={16} /> Complete
            </Button>
          )}
          {canCancel && (
            <Button variant="danger" onClick={() => setConfirmCancel(true)}>
              <Ban size={16} /> Cancel
            </Button>
          )}
        </div>
      }
    >
      {actionError && <div className="alert alert--danger">{actionError}</div>}

      <Card
        title="Maintenance Summary"
        actions={<Badge variant={meta.variant}>{meta.label}</Badge>}
      >
        <div className="invoice-sheet__grid">
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">MACHINERY & AVAILABILITY</div>
            <div className="font-semibold">{record.machineryNameSnapshot}</div>
            <div className="text-sm text-muted">
              Code: {record.machineCodeSnapshot || record.machineryId}
            </div>
            {availability && (
              <div className="text-sm" style={{ marginTop: '4px' }}>
                Allocation Status:{' '}
                <Badge variant={availability.isUnderMaintenance ? 'danger' : 'success'}>
                  {availability.isUnderMaintenance ? 'Blocked (Under Maintenance)' : 'Available'}
                </Badge>
              </div>
            )}
          </div>

          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">SERVICE SCHEDULE & COST</div>
            <div className="text-sm">Scheduled: {formatDate(record.scheduledDate)}</div>
            <div className="text-sm">Completed: {formatDate(record.completedAt)}</div>
            <div className="text-sm">Next Service Due: {formatDate(record.nextServiceDate)}</div>
            <div className="text-sm font-semibold">
              Cost: {record.cost != null ? formatCurrency(record.cost) : 'Not recorded'}
            </div>
          </div>
        </div>

        <div className="invoice-sheet__box">
          <div className="text-xs text-muted font-semibold">DETAILS & PARTS</div>
          <p className="text-sm">{record.description}</p>
          <div className="text-sm text-muted">
            Service Provider: {record.serviceProvider || '—'} | Performed By:{' '}
            {record.performedBy || record.assignedMechanic?.name || '—'}
          </div>
          {record.partsReplaced && (
            <div className="text-sm">Parts Replaced: {record.partsReplaced}</div>
          )}
          {record.notes && <div className="text-sm text-muted">Notes: {record.notes}</div>}
        </div>
      </Card>

      <CompleteMaintenanceModal
        record={isCompleteOpen ? record : null}
        onClose={() => setIsCompleteOpen(false)}
        onCompleted={() => loadRecord()}
      />

      <ConfirmDialog
        isOpen={confirmCancel}
        title="Cancel Maintenance"
        message="Are you sure you want to cancel this maintenance record? If no other maintenance is in progress, machine availability will be restored."
        confirmLabel="Cancel Maintenance"
        variant="danger"
        loading={updating}
        onCancel={() => setConfirmCancel(false)}
        onConfirm={() => handleStatusChange('CANCELLED')}
      />
    </DashboardLayout>
  );
}
