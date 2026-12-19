import { useState } from 'react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { formatCurrency } from '../../invoices/invoiceUtils';
import { createSubsidy } from '../subsidyApi';

const INITIAL_FORM = {
  schemeName: '',
  externalReference: '',
  machineryId: '',
  machineryName: '',
  farmerId: '',
  farmerName: '',
  eligibleCost: '',
  subsidyPercentage: '',
  appliedAmount: '',
  applicationDate: '',
  status: 'SUBMITTED',
  remarks: '',
};

export default function CreateSubsidyModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setError('');
    onClose();
  };

  const eligible = Number(form.eligibleCost || 0);
  const pct = form.subsidyPercentage !== '' ? Number(form.subsidyPercentage) : null;
  const computedApplied =
    form.appliedAmount !== ''
      ? Number(form.appliedAmount)
      : pct != null && eligible > 0
        ? (eligible * pct) / 100
        : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.schemeName.trim() || !Number.isFinite(eligible) || eligible <= 0) {
      setError('Scheme name and a positive eligible cost are required.');
      return;
    }

    if (computedApplied <= 0) {
      setError('Provide either a positive subsidy percentage or an applied amount.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        schemeName: form.schemeName.trim(),
        externalReference: form.externalReference.trim() || undefined,
        machineryId: form.machineryId.trim() || undefined,
        machineryName: form.machineryName.trim() || undefined,
        farmerId: form.farmerId.trim() || undefined,
        farmerName: form.farmerName.trim() || undefined,
        eligibleCost: eligible,
        subsidyPercentage: pct != null ? pct : undefined,
        appliedAmount: form.appliedAmount !== '' ? Number(form.appliedAmount) : undefined,
        applicationDate: form.applicationDate
          ? new Date(form.applicationDate).toISOString()
          : undefined,
        status: form.status,
        remarks: form.remarks.trim() || undefined,
      };

      const res = await createSubsidy(payload);
      onCreated?.(res.data);
      handleClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create subsidy application');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="New Subsidy Application"
      onClose={handleClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="create-subsidy-form" loading={submitting}>
            Save Application
          </Button>
        </>
      }
    >
      <form id="create-subsidy-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <p className="text-xs text-muted">
          Eligibility, limits, and final approval depend on the applicable government scheme and
          sanctioning authority. Pending claims are never counted as received income.
        </p>

        <FormField label="Scheme Name" required>
          <Input
            value={form.schemeName}
            onChange={handleChange('schemeName')}
            placeholder="e.g. Sub-Mission on Agricultural Mechanization (SMAM)"
            required
          />
        </FormField>

        <div className="form-grid-2">
          <FormField label="Portal / External Reference #">
            <Input
              value={form.externalReference}
              onChange={handleChange('externalReference')}
              placeholder="e.g. AGRI-SUB-2026-102"
            />
          </FormField>
          <FormField label="Initial Status">
            <Select
              value={form.status}
              onChange={handleChange('status')}
              options={[
                { value: 'SUBMITTED', label: 'Submitted' },
                { value: 'DRAFT', label: 'Draft' },
              ]}
            />
          </FormField>
          <FormField label="Machinery ID (Optional)">
            <Input
              value={form.machineryId}
              onChange={handleChange('machineryId')}
              placeholder="e.g. seed-mach-9001"
            />
          </FormField>
          <FormField label="Machinery Name (Optional)">
            <Input
              value={form.machineryName}
              onChange={handleChange('machineryName')}
              placeholder="e.g. John Deere 5050D Tractor"
            />
          </FormField>
          <FormField label="Farmer ID (Optional)">
            <Input value={form.farmerId} onChange={handleChange('farmerId')} />
          </FormField>
          <FormField label="Farmer Name (Optional)">
            <Input value={form.farmerName} onChange={handleChange('farmerName')} />
          </FormField>
          <FormField label="Eligible Cost (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="1"
              value={form.eligibleCost}
              onChange={handleChange('eligibleCost')}
              placeholder="1000000"
              required
            />
          </FormField>
          <FormField label="Illustrative Subsidy (%)">
            <Input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.subsidyPercentage}
              onChange={handleChange('subsidyPercentage')}
              placeholder="40"
            />
          </FormField>
          <FormField label="Applied Amount Override (INR)">
            <Input
              type="number"
              step="0.01"
              min="1"
              value={form.appliedAmount}
              onChange={handleChange('appliedAmount')}
              placeholder="Auto-calculated if blank"
            />
          </FormField>
          <FormField label="Application Date">
            <Input
              type="date"
              value={form.applicationDate}
              onChange={handleChange('applicationDate')}
            />
          </FormField>
        </div>

        <div className="invoice-sheet__box">
          <div className="text-xs text-muted font-semibold">APPLIED / CLAIMED AMOUNT (NOT RECEIVED INCOME)</div>
          <div className="font-semibold">{formatCurrency(computedApplied)}</div>
        </div>

        <FormField label="Remarks">
          <Textarea rows={2} value={form.remarks} onChange={handleChange('remarks')} />
        </FormField>
      </form>
    </Modal>
  );
}
