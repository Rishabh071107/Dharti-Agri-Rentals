import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { createMaintenanceRecord, getMechanics } from '../maintenanceApi';
import { getMachineryList } from '../../../services/machineryService';
import { MAINTENANCE_TYPE_OPTIONS } from '../maintenanceUtils';

const INITIAL_FORM = {
  machineryId: '',
  machineryName: '',
  machineCode: '',
  maintenanceType: 'ROUTINE_SERVICE',
  description: '',
  scheduledDate: '',
  nextServiceDate: '',
  cost: '',
  partsReplaced: '',
  serviceProvider: '',
  assignedMechanicId: '',
  status: 'SCHEDULED',
  notes: '',
};

export default function CreateMaintenanceModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [mechanics, setMechanics] = useState([]);
  const [machineryList, setMachineryList] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    getMechanics()
      .then((res) => setMechanics(res.data || []))
      .catch(() => setMechanics([]));
    getMachineryList({ limit: 100 })
      .then((res) => setMachineryList(res.data || []))
      .catch(() => setMachineryList([]));
  }, [isOpen]);

  const handleMachinerySelect = (e) => {
    const selectedId = e.target.value;
    const selected = machineryList.find((m) => m.id === selectedId);
    setForm((prev) => ({
      ...prev,
      machineryId: selectedId,
      machineryName: selected?.name || selectedId || '',
      machineCode: selected?.machineCode || '',
    }));
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.machineryId.trim() || !form.machineryName.trim() || !form.description.trim()) {
      setError('Machinery ID, Machinery Name, and Description are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        machineryId: form.machineryId.trim(),
        machineryName: form.machineryName.trim(),
        machineCode: form.machineCode.trim() || undefined,
        maintenanceType: form.maintenanceType,
        description: form.description.trim(),
        scheduledDate: form.scheduledDate ? new Date(form.scheduledDate).toISOString() : undefined,
        nextServiceDate: form.nextServiceDate
          ? new Date(form.nextServiceDate).toISOString()
          : undefined,
        cost: form.cost !== '' ? Number(form.cost) : undefined,
        partsReplaced: form.partsReplaced.trim() || undefined,
        serviceProvider: form.serviceProvider.trim() || undefined,
        assignedMechanicId: form.assignedMechanicId || undefined,
        status: form.status,
        notes: form.notes.trim() || undefined,
      };

      const res = await createMaintenanceRecord(payload);
      onCreated?.(res.data);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create maintenance record');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Schedule / Record Maintenance"
      onClose={handleClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="create-maintenance-form" loading={submitting}>
            Save Maintenance
          </Button>
        </>
      }
    >
      <form id="create-maintenance-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <div className="form-grid-2">
          <FormField label="Machinery" required>
            <Select
              required
              placeholder="Select machinery..."
              value={form.machineryId}
              onChange={handleMachinerySelect}
              options={machineryList.map((m) => ({
                value: m.id,
                label: `${m.name} (${m.machineCode}) — ${m.status}`,
              }))}
            />
          </FormField>
          <FormField label="Maintenance Type" required>
            <Select
              value={form.maintenanceType}
              onChange={handleChange('maintenanceType')}
              options={MAINTENANCE_TYPE_OPTIONS}
            />
          </FormField>
          <FormField label="Initial Status">
            <Select
              value={form.status}
              onChange={handleChange('status')}
              options={[
                { value: 'SCHEDULED', label: 'Scheduled' },
                { value: 'IN_PROGRESS', label: 'In Progress (Blocks Allocation)' },
              ]}
            />
          </FormField>
          <FormField label="Scheduled Date">
            <Input
              type="date"
              value={form.scheduledDate}
              onChange={handleChange('scheduledDate')}
            />
          </FormField>
          <FormField label="Assign Mechanic">
            <Select
              value={form.assignedMechanicId}
              onChange={handleChange('assignedMechanicId')}
              options={[
                { value: '', label: 'Unassigned' },
                ...mechanics.map((m) => ({
                  value: m.id,
                  label: `${m.name} (${m.email})`,
                })),
              ]}
            />
          </FormField>
          <FormField label="Service Provider / Workshop">
            <Input
              value={form.serviceProvider}
              onChange={handleChange('serviceProvider')}
              placeholder="e.g. Kisan Agro Workshop"
            />
          </FormField>
          <FormField label="Estimated Cost (INR)">
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.cost}
              onChange={handleChange('cost')}
              placeholder="0.00"
            />
          </FormField>
        </div>

        <FormField label="Issue / Service Description" required>
          <Textarea
            rows={2}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Describe maintenance work or reported breakdown"
            required
          />
        </FormField>

        <div className="form-grid-2">
          <FormField label="Parts Replaced">
            <Input
              value={form.partsReplaced}
              onChange={handleChange('partsReplaced')}
              placeholder="e.g. Air filter, engine oil"
            />
          </FormField>
          <FormField label="Next Service Due Date">
            <Input
              type="date"
              value={form.nextServiceDate}
              onChange={handleChange('nextServiceDate')}
            />
          </FormField>
        </div>

        <FormField label="Notes">
          <Textarea rows={2} value={form.notes} onChange={handleChange('notes')} />
        </FormField>
      </form>
    </Modal>
  );
}
