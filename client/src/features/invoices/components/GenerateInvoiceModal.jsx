import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { generateInvoice, getInvoiceFarmers, getInvoiceMachinery } from '../invoiceApi';

const INITIAL_FORM = {
  jobId: '',
  jobNumber: '',
  farmerId: '',
  farmerUserId: '',
  farmerName: '',
  farmerPhone: '',
  farmerVillage: '',
  machineryId: '',
  machineryName: '',
  completedArea: '',
  areaUnit: 'ACRE',
  unitRate: '',
  discount: '0',
  taxRate: '0',
  dueDate: '',
  status: 'ISSUED',
  notes: '',
};

export default function GenerateInvoiceModal({ isOpen, onClose, onCreated }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [farmers, setFarmers] = useState([]);
  const [selectedFarmerKey, setSelectedFarmerKey] = useState('');
  const [machineryList, setMachineryList] = useState([]);
  const [selectedMachineryKey, setSelectedMachineryKey] = useState('');
  const [additionalItems, setAdditionalItems] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      getInvoiceFarmers().catch(() => ({ data: [] })),
      getInvoiceMachinery().catch(() => ({ data: [] })),
    ]).then(([farmersRes, machRes]) => {
      const fList = farmersRes.data || [];
      setFarmers(fList);
      if (fList.length > 0) {
        const first = fList[0];
        setSelectedFarmerKey(first.farmerId);
        setForm((prev) => ({
          ...prev,
          farmerId: first.farmerId,
          farmerUserId: first.farmerUserId || '',
          farmerName: first.name,
          farmerPhone: first.phone || '',
          farmerVillage: first.village || prev.farmerVillage,
        }));
      }

      const mList = machRes.data || [];
      setMachineryList(mList);
      if (mList.length > 0) {
        const firstM = mList[0];
        setSelectedMachineryKey(firstM.name);
        setForm((prev) => ({
          ...prev,
          machineryId: firstM.machineryId || '',
          machineryName: firstM.name,
          unitRate:
            prev.unitRate ||
            (firstM.acreageRate != null ? String(firstM.acreageRate) : ''),
        }));
      } else {
        setSelectedMachineryKey('__custom__');
      }
    });
  }, [isOpen]);

  const handleMachinerySelect = (e) => {
    const val = e.target.value;
    setSelectedMachineryKey(val);
    if (val === '__custom__') {
      setForm((prev) => ({ ...prev, machineryId: '', machineryName: '' }));
      return;
    }
    const match = machineryList.find((m) => m.name === val);
    if (match) {
      setForm((prev) => ({
        ...prev,
        machineryId: match.machineryId || '',
        machineryName: match.name,
        unitRate:
          match.acreageRate != null
            ? String(match.acreageRate)
            : match.hourlyRate != null
              ? String(match.hourlyRate)
              : prev.unitRate,
      }));
    }
  };

  const handleFarmerSelect = (e) => {
    const val = e.target.value;
    setSelectedFarmerKey(val);
    if (val === '__custom__') {
      setForm((prev) => ({
        ...prev,
        farmerId: '',
        farmerUserId: '',
        farmerName: '',
        farmerPhone: '',
      }));
      return;
    }
    const match = farmers.find((f) => f.farmerId === val);
    if (match) {
      setForm((prev) => ({
        ...prev,
        farmerId: match.farmerId,
        farmerUserId: match.farmerUserId || '',
        farmerName: match.name,
        farmerPhone: match.phone || '',
        farmerVillage: match.village || prev.farmerVillage,
      }));
    }
  };

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const addLineItem = () => {
    setAdditionalItems((prev) => [
      ...prev,
      { description: '', quantity: '1', unit: 'UNIT', unitRate: '0' },
    ]);
  };

  const updateLineItem = (index, field, value) => {
    setAdditionalItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeLineItem = (index) => {
    setAdditionalItems((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleResetAndClose = () => {
    setForm(INITIAL_FORM);
    setAdditionalItems([]);
    setError('');
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!form.jobId.trim() || !form.farmerId.trim() || !form.farmerName.trim() || !form.machineryName.trim()) {
      setError('Job ID, Farmer ID, Farmer Name, and Machinery Name are required.');
      return;
    }

    const completedArea = Number(form.completedArea);
    const unitRate = Number(form.unitRate);
    if (!Number.isFinite(completedArea) || completedArea <= 0) {
      setError('Completed area/quantity must be greater than 0.');
      return;
    }
    if (!Number.isFinite(unitRate) || unitRate < 0) {
      setError('Rental rate must be 0 or greater.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        status: form.status,
        discount: Number(form.discount || 0),
        taxRate: Number(form.taxRate || 0),
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : undefined,
        notes: form.notes.trim() || undefined,
        additionalItems: additionalItems
          .filter((item) => item.description.trim())
          .map((item) => ({
            description: item.description.trim(),
            quantity: Number(item.quantity),
            unit: item.unit.trim() || 'UNIT',
            unitRate: Number(item.unitRate),
          })),
        jobContext: {
          jobNumber: form.jobNumber.trim() || undefined,
          farmerId: form.farmerId.trim(),
          farmerUserId: form.farmerUserId || undefined,
          farmerName: form.farmerName.trim(),
          farmerPhone: form.farmerPhone.trim() || undefined,
          farmerVillage: form.farmerVillage.trim() || undefined,
          machineryId: form.machineryId || undefined,
          machineryName: form.machineryName.trim(),
          status: 'VERIFIED',
          completedArea,
          areaUnit: form.areaUnit,
          unitRate,
          rateUnit: form.areaUnit,
        },
      };

      const res = await generateInvoice(form.jobId.trim(), payload);
      onCreated?.(res.data);
      handleResetAndClose();
    } catch (err) {
      const message =
        err.response?.data?.message || err.message || 'Failed to generate invoice';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Generate Invoice from Verified Job"
      onClose={handleResetAndClose}
      footer={
        <>
          <Button variant="secondary" onClick={handleResetAndClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="generate-invoice-form" loading={submitting}>
            Generate Invoice
          </Button>
        </>
      }
    >
      <form id="generate-invoice-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <p className="text-xs text-muted">
          Totals are calculated on the backend and the rental rate is preserved as a historical snapshot.
        </p>

        <FormField label="Select Registered Farmer" required>
          <Select
            value={selectedFarmerKey}
            onChange={handleFarmerSelect}
            options={[
              ...farmers.map((f) => ({
                value: f.farmerId,
                label: `${f.name}${f.email ? ` (${f.email})` : ''}`,
              })),
              { value: '__custom__', label: 'Custom / Manual Farmer Entry' },
            ]}
          />
        </FormField>

        <div className="form-grid-2">
          <FormField label="Verified Job ID" required>
            <Input
              value={form.jobId}
              onChange={handleChange('jobId')}
              placeholder="e.g. job-2026-001"
              required
            />
          </FormField>
          <FormField label="Job Number">
            <Input
              value={form.jobNumber}
              onChange={handleChange('jobNumber')}
              placeholder="e.g. JOB-2026-001"
            />
          </FormField>
          <FormField label="Farmer ID" required>
            <Input
              value={form.farmerId}
              onChange={handleChange('farmerId')}
              placeholder="e.g. farmer-001"
              readOnly={selectedFarmerKey !== '__custom__' && farmers.length > 0}
              required
            />
          </FormField>
          <FormField label="Farmer Name" required>
            <Input
              value={form.farmerName}
              onChange={handleChange('farmerName')}
              placeholder="e.g. Ramesh Patel"
              readOnly={selectedFarmerKey !== '__custom__' && farmers.length > 0}
              required
            />
          </FormField>
          <FormField label="Farmer Village">
            <Input
              value={form.farmerVillage}
              onChange={handleChange('farmerVillage')}
              placeholder="e.g. Anandpur"
            />
          </FormField>
          <FormField label="Machinery" required>
            <Select
              value={selectedMachineryKey}
              onChange={handleMachinerySelect}
              options={[
                ...machineryList.map((m) => ({
                  value: m.name,
                  label: m.machineCode ? `${m.name} (${m.machineCode})` : m.name,
                })),
                { value: '__custom__', label: 'Custom / Manual Machinery Entry' },
              ]}
            />
          </FormField>
          {selectedMachineryKey === '__custom__' && (
            <FormField label="Custom Machinery Name" required>
              <Input
                value={form.machineryName}
                onChange={handleChange('machineryName')}
                placeholder="e.g. John Deere 5050D Tractor"
                required
              />
            </FormField>
          )}
          <FormField label="Completed Area / Qty" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={form.completedArea}
              onChange={handleChange('completedArea')}
              placeholder="3.50"
              required
            />
          </FormField>
          <FormField label="Area / Billing Unit" required>
            <Select
              value={form.areaUnit}
              onChange={handleChange('areaUnit')}
              options={[
                { value: 'ACRE', label: 'Acre' },
                { value: 'HECTARE', label: 'Hectare' },
                { value: 'HOUR', label: 'Hour' },
                { value: 'BIGHA', label: 'Bigha' },
              ]}
            />
          </FormField>
          <FormField label="Rental Rate (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.unitRate}
              onChange={handleChange('unitRate')}
              placeholder="1500.00"
              required
            />
          </FormField>
          <FormField label="Discount (INR)">
            <Input
              type="number"
              step="0.01"
              min="0"
              value={form.discount}
              onChange={handleChange('discount')}
            />
          </FormField>
          <FormField label="Tax Rate (%)">
            <Input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={form.taxRate}
              onChange={handleChange('taxRate')}
            />
          </FormField>
          <FormField label="Due Date">
            <Input type="date" value={form.dueDate} onChange={handleChange('dueDate')} />
          </FormField>
        </div>

        <FormField label="Initial Status">
          <Select
            value={form.status}
            onChange={handleChange('status')}
            options={[
              { value: 'ISSUED', label: 'Issued' },
              { value: 'DRAFT', label: 'Draft' },
            ]}
          />
        </FormField>

        <div className="invoice-extra-items">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Additional Line Items (Optional)</span>
            <Button type="button" variant="secondary" size="sm" onClick={addLineItem}>
              <Plus size={14} /> Add Item
            </Button>
          </div>
          {additionalItems.map((item, index) => (
            <div key={index} className="invoice-extra-item-row">
              <Input
                placeholder="Description"
                value={item.description}
                onChange={(e) => updateLineItem(index, 'description', e.target.value)}
              />
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Qty"
                value={item.quantity}
                onChange={(e) => updateLineItem(index, 'quantity', e.target.value)}
              />
              <Input
                placeholder="Unit"
                value={item.unit}
                onChange={(e) => updateLineItem(index, 'unit', e.target.value)}
              />
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="Rate"
                value={item.unitRate}
                onChange={(e) => updateLineItem(index, 'unitRate', e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeLineItem(index)}
                aria-label="Remove line item"
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>

        <FormField label="Invoice Notes">
          <Textarea
            rows={2}
            value={form.notes}
            onChange={handleChange('notes')}
            placeholder="Optional billing remarks or payment instructions"
          />
        </FormField>
      </form>
    </Modal>
  );
}
