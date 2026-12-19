import { useEffect, useState } from 'react';
import { Button, FormField, Input, Modal, Textarea } from '../../../components/ui';
import { updateInvoice } from '../invoiceApi';
import { formatCurrency } from '../invoiceUtils';

export default function EditInvoiceModal({ invoice, onClose, onUpdated }) {
  const [discount, setDiscount] = useState('0');
  const [taxRate, setTaxRate] = useState('0');
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (invoice) {
      setDiscount(String(invoice.discount ?? '0'));
      setTaxRate(String(invoice.taxRate ?? '0'));
      setDueDate(invoice.dueDate ? new Date(invoice.dueDate).toISOString().slice(0, 10) : '');
      setNotes(invoice.notes || '');
      setError('');
    }
  }, [invoice]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!invoice) return;
    setError('');
    setSubmitting(true);

    try {
      const res = await updateInvoice(invoice.id, {
        discount: Number(discount || 0),
        taxRate: Number(taxRate || 0),
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
        notes: notes.trim() || null,
      });
      onUpdated?.(res.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update invoice');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(invoice)}
      title={invoice ? `Edit Invoice ${invoice.invoiceNumber}` : 'Edit Invoice'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="edit-invoice-form" loading={submitting}>
            Save Changes
          </Button>
        </>
      }
    >
      <form id="edit-invoice-form" onSubmit={handleSubmit} className="invoice-form">
        {error && <div className="alert alert--danger">{error}</div>}

        {invoice && (
          <p className="text-xs text-muted">
            Subtotal: <strong>{formatCurrency(invoice.subtotal)}</strong> (historical line-item
            rates remain locked; backend recalculates tax and total).
          </p>
        )}

        <div className="form-grid-2">
          <FormField label="Discount (INR)">
            <Input
              type="number"
              step="0.01"
              min="0"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </FormField>
          <FormField label="Tax Rate (%)">
            <Input
              type="number"
              step="0.01"
              min="0"
              max="100"
              value={taxRate}
              onChange={(e) => setTaxRate(e.target.value)}
            />
          </FormField>
        </div>

        <FormField label="Due Date">
          <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </FormField>

        <FormField label="Invoice Notes">
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional billing remarks"
          />
        </FormField>
      </form>
    </Modal>
  );
}
