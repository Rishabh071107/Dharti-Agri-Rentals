import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { updateSubsidyStatus } from '../subsidyApi';
import { ALLOWED_NEXT_STATUSES } from '../subsidyUtils';

export default function UpdateSubsidyStatusModal({ application, onClose, onUpdated }) {
  const { user } = useAuth();
  const isOwner = user?.role === 'OWNER';
  const rawOptions = application ? ALLOWED_NEXT_STATUSES[application.status] || [] : [];
  const options = isOwner
    ? rawOptions
    : rawOptions.filter((opt) => !['APPROVED', 'REJECTED', 'RECEIVED'].includes(opt.value));
  const [status, setStatus] = useState('');
  const [approvedAmount, setApprovedAmount] = useState('');
  const [receivedAmount, setReceivedAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (application) {
      const nextOpts = ALLOWED_NEXT_STATUSES[application.status] || [];
      setStatus(nextOpts[0]?.value || '');
      setApprovedAmount(
        application.approvedAmount != null
          ? String(application.approvedAmount)
          : String(application.appliedAmount || '')
      );
      setReceivedAmount(
        application.approvedAmount != null ? String(application.approvedAmount) : ''
      );
      setRemarks(application.remarks || '');
      setError('');
    }
  }, [application]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!application || !status) return;
    setError('');
    setSubmitting(true);

    try {
      const payload = {
        status,
        remarks: remarks.trim() || undefined,
      };
      if (status === 'APPROVED') {
        payload.approvedAmount = Number(approvedAmount);
      }
      if (status === 'RECEIVED') {
        payload.receivedAmount = Number(receivedAmount);
      }

      const res = await updateSubsidyStatus(application.id, payload);
      onUpdated?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update subsidy status');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(application)}
      title={application ? `Update Status — ${application.applicationNumber}` : 'Update Status'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="update-subsidy-status-form"
            loading={submitting}
            disabled={!status}
          >
            Update Status
          </Button>
        </>
      }
    >
      <form id="update-subsidy-status-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <FormField label="Next Status" required>
          <Select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={options}
          />
        </FormField>

        {status === 'APPROVED' && (
          <FormField label="Approved Amount (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={approvedAmount}
              onChange={(e) => setApprovedAmount(e.target.value)}
              required
            />
          </FormField>
        )}

        {status === 'RECEIVED' && (
          <FormField label="Actual Received Amount (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={receivedAmount}
              onChange={(e) => setReceivedAmount(e.target.value)}
              required
            />
          </FormField>
        )}

        <FormField label="Remarks">
          <Textarea rows={2} value={remarks} onChange={(e) => setRemarks(e.target.value)} />
        </FormField>
      </form>
    </Modal>
  );
}
