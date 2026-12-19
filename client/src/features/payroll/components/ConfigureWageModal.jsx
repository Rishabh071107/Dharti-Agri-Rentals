import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal } from '../../../components/ui';
import { updateOperatorWage } from '../payrollApi';

export default function ConfigureWageModal({ operator, onClose, onUpdated }) {
  const [hourlyWage, setHourlyWage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (operator) {
      setHourlyWage(String(operator.hourlyWage ?? '0'));
      setError('');
    }
  }, [operator]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!operator) return;
    setError('');
    const numericWage = Number(hourlyWage);
    if (!Number.isFinite(numericWage) || numericWage < 0) {
      setError('Hourly wage must be 0 or greater.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateOperatorWage(operator.id, numericWage);
      onUpdated?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update hourly wage');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(operator)}
      title={
        operator ? `Configure Wage — ${operator.user?.name || operator.employeeCode}` : 'Configure Wage'
      }
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="configure-wage-form" loading={submitting}>
            Save Hourly Wage
          </Button>
        </>
      }
    >
      <form id="configure-wage-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}
        <p className="text-xs text-muted">
          Updating the hourly wage affects future payroll calculations only. Historical payroll
          snapshots remain unchanged.
        </p>
        <FormField label="Hourly Wage (INR / hour)" required>
          <Input
            type="number"
            step="0.01"
            min="0"
            value={hourlyWage}
            onChange={(e) => setHourlyWage(e.target.value)}
            required
          />
        </FormField>
      </form>
    </Modal>
  );
}
