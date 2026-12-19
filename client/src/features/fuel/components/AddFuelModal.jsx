import { useState } from 'react';
import { Button, FormField, Input, Modal, Textarea } from '../../../components/ui';
import { formatCurrency } from '../../invoices/invoiceUtils';
import { createFuelRecord } from '../fuelApi';

const INITIAL_FORM = {
  machineryId: '',
  machineryName: '',
  machineCode: '',
  jobId: '',
  jobNumber: '',
  quantityLitres: '',
  pricePerLitre: '',
  fuelDate: () => new Date().toISOString().slice(0, 16),
  supplier: '',
  meterReading: '',
  notes: '',
};

export default function AddFuelModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState({
    ...INITIAL_FORM,
    fuelDate: new Date().toISOString().slice(0, 16),
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm({
      ...INITIAL_FORM,
      fuelDate: new Date().toISOString().slice(0, 16),
    });
    setError('');
    onClose();
  };

  const qty = Number(form.quantityLitres || 0);
  const price = Number(form.pricePerLitre || 0);
  const estimatedCost = qty > 0 && price > 0 ? qty * price : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.machineryId.trim() || !form.machineryName.trim()) {
      setError('Machinery ID and Machinery Name are required.');
      return;
    }
    if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price) || price <= 0) {
      setError('Quantity (litres) and Price per litre must be greater than 0.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        machineryId: form.machineryId.trim(),
        machineryName: form.machineryName.trim(),
        machineCode: form.machineCode.trim() || undefined,
        jobId: form.jobId.trim() || undefined,
        jobNumber: form.jobNumber.trim() || undefined,
        quantityLitres: qty,
        pricePerLitre: price,
        fuelDate: form.fuelDate ? new Date(form.fuelDate).toISOString() : undefined,
        supplier: form.supplier.trim() || undefined,
        meterReading: form.meterReading !== '' ? Number(form.meterReading) : undefined,
        notes: form.notes.trim() || undefined,
      };

      const res = await createFuelRecord(payload);
      onCreated?.(res.data);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record fuel entry');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Record Fuel Purchase / Usage"
      onClose={handleClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="add-fuel-form" loading={submitting}>
            Save Fuel Record
          </Button>
        </>
      }
    >
      <form id="add-fuel-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <div className="form-grid-2">
          <FormField label="Machinery ID" required>
            <Input
              value={form.machineryId}
              onChange={handleChange('machineryId')}
              placeholder="e.g. seed-mach-9001"
              required
            />
          </FormField>
          <FormField label="Machine Code">
            <Input
              value={form.machineCode}
              onChange={handleChange('machineCode')}
              placeholder="e.g. TR-9001"
            />
          </FormField>
          <FormField label="Machinery Name" required>
            <Input
              value={form.machineryName}
              onChange={handleChange('machineryName')}
              placeholder="e.g. John Deere 5050D"
              required
            />
          </FormField>
          <FormField label="Date & Time" required>
            <Input
              type="datetime-local"
              value={form.fuelDate}
              onChange={handleChange('fuelDate')}
              required
            />
          </FormField>
          <FormField label="Quantity (Litres)" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={form.quantityLitres}
              onChange={handleChange('quantityLitres')}
              placeholder="45.00"
              required
            />
          </FormField>
          <FormField label="Price per Litre (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={form.pricePerLitre}
              onChange={handleChange('pricePerLitre')}
              placeholder="94.50"
              required
            />
          </FormField>
          <FormField label="Supplier / Fuel Station">
            <Input
              value={form.supplier}
              onChange={handleChange('supplier')}
              placeholder="e.g. IndianOil Highway Pump"
            />
          </FormField>
          <FormField label="Meter Reading (Optional)">
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.meterReading}
              onChange={handleChange('meterReading')}
              placeholder="1245.5"
            />
          </FormField>
          <FormField label="Related Job ID (Optional)">
            <Input
              value={form.jobId}
              onChange={handleChange('jobId')}
              placeholder="e.g. job-001"
            />
          </FormField>
          <FormField label="Job Number (Optional)">
            <Input
              value={form.jobNumber}
              onChange={handleChange('jobNumber')}
              placeholder="e.g. JOB-2026-001"
            />
          </FormField>
        </div>

        <div className="invoice-sheet__box">
          <div className="text-xs text-muted font-semibold">CALCULATED FUEL COST (BACKEND AUTHORITATIVE)</div>
          <div className="font-semibold">{formatCurrency(estimatedCost)}</div>
        </div>

        <FormField label="Notes">
          <Textarea
            rows={2}
            value={form.notes}
            onChange={handleChange('notes')}
            placeholder="Optional fuel remarks"
          />
        </FormField>
      </form>
    </Modal>
  );
}
