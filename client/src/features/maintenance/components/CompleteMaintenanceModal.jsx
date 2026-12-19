import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal, Textarea } from '../../../components/ui';
import { completeMaintenanceRecord } from '../maintenanceApi';

export default function CompleteMaintenanceModal({ record, onClose, onCompleted }) {
  const [cost, setCost] = useState('');
  const [partsReplaced, setPartsReplaced] = useState('');
  const [serviceProvider, setServiceProvider] = useState('');
  const [performedBy, setPerformedBy] = useState('');
  const [nextServiceDate, setNextServiceDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (record) {
      setCost(record.cost != null ? String(record.cost) : '');
      setPartsReplaced(record.partsReplaced || '');
      setServiceProvider(record.serviceProvider || '');
      setPerformedBy(record.performedBy || '');
      setNextServiceDate(
        record.nextServiceDate ? new Date(record.nextServiceDate).toISOString().slice(0, 10) : ''
      );
      setNotes(record.notes || '');
      setError('');
    }
  }, [record]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!record) return;
    setError('');
    setSubmitting(true);

    try {
      const res = await completeMaintenanceRecord(record.id, {
        cost: cost !== '' ? Number(cost) : undefined,
        partsReplaced: partsReplaced.trim() || undefined,
        serviceProvider: serviceProvider.trim() || undefined,
        performedBy: performedBy.trim() || undefined,
        nextServiceDate: nextServiceDate ? new Date(nextServiceDate).toISOString() : undefined,
        notes: notes.trim() || undefined,
      });
      onCompleted?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete maintenance');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(record)}
      title={record ? `Complete Maintenance — ${record.machineryNameSnapshot}` : 'Complete Maintenance'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="complete-maintenance-form" loading={submitting}>
            Mark Completed & Restore Availability
          </Button>
        </>
      }
    >
      <form id="complete-maintenance-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <div className="form-grid-2">
          <FormField label="Final Cost (INR)">
            <Input
              type="number"
              step="0.01"
              min="0"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
            />
          </FormField>
          <FormField label="Next Service Due Date">
            <Input
              type="date"
              value={nextServiceDate}
              onChange={(e) => setNextServiceDate(e.target.value)}
            />
          </FormField>
          <FormField label="Service Provider">
            <Input
              value={serviceProvider}
              onChange={(e) => setServiceProvider(e.target.value)}
            />
          </FormField>
          <FormField label="Performed By">
            <Input value={performedBy} onChange={(e) => setPerformedBy(e.target.value)} />
          </FormField>
        </div>

        <FormField label="Parts Replaced">
          <Input
            value={partsReplaced}
            onChange={(e) => setPartsReplaced(e.target.value)}
            placeholder="List replaced spare parts"
          />
        </FormField>

        <FormField label="Completion Notes">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </form>
    </Modal>
  );
}
