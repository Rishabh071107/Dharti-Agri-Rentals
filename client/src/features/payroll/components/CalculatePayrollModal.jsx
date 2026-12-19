import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { formatCurrency } from '../../invoices/invoiceUtils';
import { calculatePayroll, getEligibleJobsForPayroll, getOperators } from '../payrollApi';

export default function CalculatePayrollModal({ isOpen, onClose, onCreated }) {
  const formRef = useRef(null);
  const [operators, setOperators] = useState([]);
  const [eligibleJobs, setEligibleJobs] = useState([]);
  const [operatorId, setOperatorId] = useState('');
  const [periodStart, setPeriodStart] = useState('2026-12-16');
  const [periodEnd, setPeriodEnd] = useState('2026-12-31');
  const [adjustments, setAdjustments] = useState('0');
  const [adjustmentReason, setAdjustmentReason] = useState('');
  const [notes, setNotes] = useState('');
  const [jobs, setJobs] = useState([
    { jobId: '', jobNumber: '', verifiedHours: '4', workDate: '2026-12-20' },
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPeriodStart('2026-12-16');
    setPeriodEnd('2026-12-31');
    setAdjustments('0');
    setAdjustmentReason('');
    setNotes('');

    Promise.all([
      getOperators().catch(() => ({ data: [] })),
      getEligibleJobsForPayroll().catch(() => ({ data: [] })),
    ]).then(([opRes, jobRes]) => {
      const list = opRes.data || [];
      setOperators(list);
      if (list.length > 0) setOperatorId(list[0].id);

      const eJobs = jobRes.data || [];
      setEligibleJobs(eJobs);
      if (eJobs.length > 0) {
        const first = eJobs[0];
        setJobs([
          {
            jobId: first.jobId,
            jobNumber: first.jobNumber,
            verifiedHours: String(first.suggestedHours || 4),
            workDate: first.workDate || '2026-12-20',
          },
        ]);
      } else {
        setJobs([
          {
            jobId: `job-${Date.now().toString().slice(-5)}`,
            jobNumber: `JOB-${Date.now().toString().slice(-4)}`,
            verifiedHours: '4',
            workDate: '2026-12-20',
          },
        ]);
      }
    });
  }, [isOpen]);

  const handleQuickPickJob = (e) => {
    const pickedId = e.target.value;
    if (!pickedId) return;
    const match = eligibleJobs.find((j) => j.jobId === pickedId);
    if (!match) return;
    setJobs([
      {
        jobId: match.jobId,
        jobNumber: match.jobNumber,
        verifiedHours: String(match.suggestedHours || 4),
        workDate: match.workDate || '2026-12-20',
      },
    ]);
  };

  const selectedOp = operators.find((op) => op.id === operatorId);
  const totalHours = jobs.reduce((sum, j) => sum + Number(j.verifiedHours || 0), 0);
  const wage = Number(selectedOp?.hourlyWage || 0);
  const estFinal = totalHours * wage + Number(adjustments || 0);

  const addJobRow = () => {
    setJobs((prev) => [...prev, { jobId: '', jobNumber: '', verifiedHours: '', workDate: '' }]);
  };

  const updateJobRow = (idx, field, value) => {
    setJobs((prev) => prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row)));
  };

  const removeJobRow = (idx) => {
    setJobs((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!operatorId || !periodStart || !periodEnd) {
      setError('Operator, Period Start, and Period End are required.');
      return;
    }

    const validJobs = jobs
      .filter((j) => j.jobId.trim() && Number(j.verifiedHours) > 0)
      .map((j) => ({
        jobId: j.jobId.trim(),
        jobNumber: j.jobNumber.trim() || undefined,
        status: 'VERIFIED',
        verifiedHours: Number(j.verifiedHours),
        workDate: j.workDate ? new Date(j.workDate).toISOString() : undefined,
      }));

    if (validJobs.length === 0) {
      setError('Add at least one VERIFIED job with positive working hours.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await calculatePayroll({
        operatorId,
        periodStart: new Date(periodStart).toISOString(),
        periodEnd: new Date(periodEnd).toISOString(),
        adjustments: Number(adjustments || 0),
        adjustmentReason: adjustmentReason.trim() || undefined,
        notes: notes.trim() || undefined,
        verifiedJobs: validJobs,
      });
      onCreated?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to calculate payroll');
      formRef.current?.closest('.modal__body')?.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Calculate Operator Payroll"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="calculate-payroll-form" loading={submitting}>
            Calculate & Save Payroll
          </Button>
        </>
      }
    >
      <form ref={formRef} id="calculate-payroll-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <FormField label="Operator" required>
          <Select
            value={operatorId}
            onChange={(e) => setOperatorId(e.target.value)}
            options={
              operators.length > 0
                ? operators.map((op) => ({
                    value: op.id,
                    label: `${op.user?.name} (${op.employeeCode}) — ${formatCurrency(op.hourlyWage)}/hr`,
                  }))
                : [{ value: '', label: 'No operators available' }]
            }
          />
        </FormField>

        <div className="form-grid-2">
          <FormField label="Period Start" required>
            <Input
              type="date"
              value={periodStart}
              onChange={(e) => setPeriodStart(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Period End" required>
            <Input
              type="date"
              value={periodEnd}
              onChange={(e) => setPeriodEnd(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Adjustments (INR)">
            <Input
              type="number"
              step="0.01"
              value={adjustments}
              onChange={(e) => setAdjustments(e.target.value)}
            />
          </FormField>
          <FormField label="Adjustment Reason">
            <Input
              value={adjustmentReason}
              onChange={(e) => setAdjustmentReason(e.target.value)}
              placeholder="Required if adjustment != 0"
            />
          </FormField>
        </div>

        <div className="invoice-extra-items">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Verified Jobs in Period</span>
            <Button type="button" variant="secondary" size="sm" onClick={addJobRow}>
              <Plus size={14} /> Add Job
            </Button>
          </div>
          {eligibleJobs.length > 0 && (
            <FormField label="Quick-Fill from Unpaid Verified Jobs">
              <Select
                value=""
                onChange={handleQuickPickJob}
                options={[
                  { value: '', label: 'Select a verified job to auto-fill...' },
                  ...eligibleJobs.map((j) => ({
                    value: j.jobId,
                    label: `${j.jobNumber} — ${j.machineryName}${j.farmerName ? ` (${j.farmerName})` : ''}`,
                  })),
                ]}
              />
            </FormField>
          )}
          {jobs.map((job, idx) => (
            <div key={idx} className="invoice-extra-item-row">
              <Input
                placeholder="Verified Job ID"
                value={job.jobId}
                onChange={(e) => updateJobRow(idx, 'jobId', e.target.value)}
              />
              <Input
                placeholder="Job #"
                value={job.jobNumber}
                onChange={(e) => updateJobRow(idx, 'jobNumber', e.target.value)}
              />
              <Input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Hours"
                value={job.verifiedHours}
                onChange={(e) => updateJobRow(idx, 'verifiedHours', e.target.value)}
              />
              <Input
                type="date"
                value={job.workDate}
                onChange={(e) => updateJobRow(idx, 'workDate', e.target.value)}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeJobRow(idx)}
                disabled={jobs.length === 1}
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
        </div>

        <div className="invoice-sheet__box">
          <div className="text-xs text-muted font-semibold">ESTIMATED PAYROLL (BACKEND AUTHORITATIVE)</div>
          <div className="text-sm">
            Verified Hours: <strong>{totalHours.toFixed(2)} hrs</strong> ×{' '}
            <strong>{formatCurrency(wage)}/hr</strong> = <strong>{formatCurrency(estFinal)}</strong>
          </div>
        </div>

        <FormField label="Notes">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </FormField>
      </form>
    </Modal>
  );
}
