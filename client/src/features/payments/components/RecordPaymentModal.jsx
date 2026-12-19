import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal, Select, Textarea } from '../../../components/ui';
import { formatCurrency } from '../../invoices/invoiceUtils';
import { getOutstandingInvoices, recordPayment } from '../paymentApi';
import { PAYMENT_METHOD_OPTIONS } from '../paymentUtils';

export default function RecordPaymentModal({
  isOpen,
  initialInvoice = null,
  onClose,
  onRecorded,
}) {
  const [outstandingList, setOutstandingList] = useState([]);
  const [invoiceId, setInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentReference, setPaymentReference] = useState('');
  const [paidAt, setPaidAt] = useState(() => new Date().toISOString().slice(0, 10));
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPaidAt(new Date().toISOString().slice(0, 10));
    setPaymentReference('');
    setNotes('');

    if (initialInvoice) {
      setInvoiceId(initialInvoice.id);
      setAmount(String(initialInvoice.balanceAmount ?? ''));
      setOutstandingList([initialInvoice]);
    } else {
      getOutstandingInvoices({ limit: 50 })
        .then((res) => {
          const list = res.data || [];
          setOutstandingList(list);
          if (list.length > 0) {
            setInvoiceId(list[0].id);
            setAmount(String(list[0].balanceAmount ?? ''));
          } else {
            setInvoiceId('');
            setAmount('');
          }
        })
        .catch(() => setOutstandingList([]));
    }
  }, [isOpen, initialInvoice]);

  const selectedInvoice = outstandingList.find((inv) => inv.id === invoiceId) || initialInvoice;

  const handleInvoiceSelect = (e) => {
    const nextId = e.target.value;
    setInvoiceId(nextId);
    const match = outstandingList.find((inv) => inv.id === nextId);
    if (match) {
      setAmount(String(match.balanceAmount ?? ''));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const numericAmount = Number(amount);
    if (!invoiceId) {
      setError('Please select an outstanding invoice.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Payment amount must be greater than 0.');
      return;
    }
    if (selectedInvoice && numericAmount > Number(selectedInvoice.balanceAmount)) {
      setError(
        `Amount cannot exceed the remaining balance (${formatCurrency(selectedInvoice.balanceAmount)}).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey = `pay-${invoiceId}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const res = await recordPayment({
        invoiceId,
        amount: numericAmount,
        paymentMethod,
        paymentReference: paymentReference.trim() || undefined,
        idempotencyKey,
        paidAt: paidAt ? new Date(paidAt).toISOString() : undefined,
        notes: notes.trim() || undefined,
      });
      onRecorded?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to record payment');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title="Record Farmer Payment"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="record-payment-form"
            loading={submitting}
            disabled={!invoiceId}
          >
            Record Payment
          </Button>
        </>
      }
    >
      <form id="record-payment-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        <FormField label="Invoice" required>
          <Select
            value={invoiceId}
            onChange={handleInvoiceSelect}
            disabled={Boolean(initialInvoice)}
            options={
              outstandingList.length > 0
                ? outstandingList.map((inv) => ({
                    value: inv.id,
                    label: `${inv.invoiceNumber} — ${inv.farmerNameSnapshot} (Due: ${formatCurrency(inv.balanceAmount)})`,
                  }))
                : [{ value: '', label: 'No outstanding invoices available' }]
            }
          />
        </FormField>

        {selectedInvoice && (
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">INVOICE BALANCE SUMMARY</div>
            <div className="text-sm">
              Total: <strong>{formatCurrency(selectedInvoice.totalAmount)}</strong> | Paid:{' '}
              <strong>{formatCurrency(selectedInvoice.paidAmount)}</strong> | Remaining:{' '}
              <strong>{formatCurrency(selectedInvoice.balanceAmount)}</strong>
            </div>
          </div>
        )}

        <div className="form-grid-2">
          <FormField label="Amount Received (INR)" required>
            <Input
              type="number"
              step="0.01"
              min="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </FormField>
          <FormField label="Payment Method" required>
            <Select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              options={PAYMENT_METHOD_OPTIONS}
            />
          </FormField>
          <FormField label="Transaction / Reference #">
            <Input
              value={paymentReference}
              onChange={(e) => setPaymentReference(e.target.value)}
              placeholder="e.g. UPI-99887766"
            />
          </FormField>
          <FormField label="Payment Date" required>
            <Input
              type="date"
              value={paidAt}
              onChange={(e) => setPaidAt(e.target.value)}
              required
            />
          </FormField>
        </div>

        <FormField label="Notes / Remarks">
          <Textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional collection notes"
          />
        </FormField>
      </form>
    </Modal>
  );
}
