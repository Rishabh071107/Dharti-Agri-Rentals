import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  Input,
  Loader,
  Modal,
  Select,
  Textarea,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import {
  getMachineryById,
  getMachineryCategories,
  updateMachinery,
} from '../../services/machineryService';
import { getStatusBadgeVariant, MACHINERY_STATUS_OPTIONS } from './MachineryListPage';

export default function MachineryDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const backPath = user?.role === 'OWNER' ? '/owner/machinery' : '/manager/machinery';

  const [machinery, setMachinery] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [mRes, cRes] = await Promise.all([
        getMachineryById(id),
        getMachineryCategories(),
      ]);
      setMachinery(mRes.data?.machinery || null);
      setCategories(cRes.data?.categories || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load machinery details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openEditModal() {
    if (!machinery) return;
    setForm({
      categoryId: machinery.categoryId,
      name: machinery.name,
      brand: machinery.brand || '',
      model: machinery.model || '',
      registrationNumber: machinery.registrationNumber || '',
      capacity: machinery.capacity || '',
      hourlyRate: machinery.hourlyRate ?? '',
      acreageRate: machinery.acreageRate ?? '',
      dailyRate: machinery.dailyRate ?? '',
      status: machinery.status,
      notes: machinery.notes || '',
    });
    setFormError('');
    setEditOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      await updateMachinery(machinery.id, {
        categoryId: form.categoryId,
        name: form.name,
        brand: form.brand.trim() || null,
        model: form.model.trim() || null,
        registrationNumber: form.registrationNumber.trim() || null,
        capacity: form.capacity.trim() || null,
        hourlyRate: form.hourlyRate !== '' ? Number(form.hourlyRate) : null,
        acreageRate: form.acreageRate !== '' ? Number(form.acreageRate) : null,
        dailyRate: form.dailyRate !== '' ? Number(form.dailyRate) : null,
        status: form.status,
        notes: form.notes.trim() || null,
      });
      setEditOpen(false);
      await loadData();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to update machinery.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Machinery Details">
        <Loader label="Loading machinery details..." />
      </DashboardLayout>
    );
  }

  if (error || !machinery) {
    return (
      <DashboardLayout title="Machinery Details">
        <Card>
          <div className="auth-alert-error">{error || 'Machinery not found.'}</div>
          <Link to={backPath} className="btn btn--secondary btn--sm">
            <ArrowLeft size={14} />
            Back to Machinery
          </Link>
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={machinery.name}
      subtitle={`Machine Code: ${machinery.machineCode}`}
      actions={
        <>
          <Link to={backPath} className="btn btn--secondary">
            <ArrowLeft size={16} />
            Back
          </Link>
          <Button icon={Pencil} onClick={openEditModal}>
            Edit Machinery
          </Button>
        </>
      }
    >
      <Card
        title="Specifications & Rental Rates"
        actions={
          <Badge variant={getStatusBadgeVariant(machinery.status)}>
            {machinery.status.replace('_', ' ')}
          </Badge>
        }
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '16px',
          }}
        >
          <div>
            <div className="text-xs text-muted">Category</div>
            <div className="font-medium">{machinery.category?.name || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Brand / Model</div>
            <div className="font-medium">
              {[machinery.brand, machinery.model].filter(Boolean).join(' ') || '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Registration Number</div>
            <div className="font-medium">{machinery.registrationNumber || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Capacity</div>
            <div className="font-medium">{machinery.capacity || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-muted">Hourly Rate</div>
            <div className="font-medium">
              {machinery.hourlyRate != null ? `₹${machinery.hourlyRate}` : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Acreage Rate</div>
            <div className="font-medium">
              {machinery.acreageRate != null ? `₹${machinery.acreageRate}` : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Daily Rate</div>
            <div className="font-medium">
              {machinery.dailyRate != null ? `₹${machinery.dailyRate}` : '—'}
            </div>
          </div>
          <div>
            <div className="text-xs text-muted">Notes</div>
            <div className="font-medium">{machinery.notes || '—'}</div>
          </div>
        </div>
      </Card>

      <Modal
        isOpen={editOpen}
        title="Edit Machinery"
        onClose={() => setEditOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="edit-machinery-form" loading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="edit-machinery-form" onSubmit={handleSave} className="flex flex-col gap-md">
          <Select
            id="edit-m-cat"
            label="Category"
            required
            value={form.categoryId || ''}
            onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            id="edit-m-name"
            label="Machine Name"
            required
            value={form.name || ''}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="edit-m-brand"
                label="Brand"
                value={form.brand || ''}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="edit-m-model"
                label="Model"
                value={form.model || ''}
                onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="edit-m-hourly"
                label="Hourly Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.hourlyRate}
                onChange={(e) => setForm((p) => ({ ...p, hourlyRate: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="edit-m-acreage"
                label="Acreage Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.acreageRate}
                onChange={(e) => setForm((p) => ({ ...p, acreageRate: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="edit-m-daily"
                label="Daily Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.dailyRate}
                onChange={(e) => setForm((p) => ({ ...p, dailyRate: e.target.value }))}
              />
            </div>
          </div>
          <Select
            id="edit-m-status"
            label="Operational Status"
            value={form.status || 'AVAILABLE'}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={MACHINERY_STATUS_OPTIONS}
          />
          <Textarea
            id="edit-m-notes"
            label="Notes"
            value={form.notes || ''}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
        </form>
      </Modal>
    </DashboardLayout>
  );
}
