import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, CreditCard } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, ConfirmDialog, Loader } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import { approvePayroll, getPayrollById, payPayroll } from '../payrollApi';
import { getPayrollBasePath, PAYROLL_STATUS_META } from '../payrollUtils';

export default function PayrollDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canManage = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const basePath = getPayrollBasePath(user?.role);

  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [processing, setProcessing] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const loadRecord = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getPayrollById(id);
      setRecord(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load payroll details');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadRecord();
  }, [loadRecord]);

  const handleConfirm = async () => {
    if (!confirmAction) return;
    setProcessing(true);
    setActionError('');
    try {
      if (confirmAction === 'approve') {
        await approvePayroll(id);
      } else if (confirmAction === 'pay') {
        await payPayroll(id, {});
      }
      setConfirmAction(null);
      await loadRecord();
    } catch (err) {
      setActionError(err.response?.data?.message || 'Action failed');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Payroll Details">
        <Loader label="Loading payroll..." />
      </DashboardLayout>
    );
  }

  if (error || !record) {
    return (
      <DashboardLayout
        title="Payroll Details"
        actions={
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back to Payroll
          </Button>
        }
      >
        <div className="alert alert--danger">{error || 'Payroll record not found'}</div>
      </DashboardLayout>
    );
  }

  const meta = PAYROLL_STATUS_META[record.status] || {
    label: record.status,
    variant: 'neutral',
  };

  const canApprove = canManage && ['DRAFT', 'CALCULATED'].includes(record.status);
  const canPay = canManage && record.status === 'APPROVED';

  return (
    <DashboardLayout
      title={`Payroll ${record.payrollNumber}`}
      subtitle={`${record.operator?.user?.name} (${record.operator?.employeeCode}) • ${formatDate(record.periodStart)} to ${formatDate(record.periodEnd)}`}
      actions={
        <div className="flex items-center gap-sm">
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back
          </Button>
          {canApprove && (
            <Button onClick={() => setConfirmAction('approve')}>
              <CheckCircle2 size={16} /> Approve Payroll
            </Button>
          )}
          {canPay && (
            <Button onClick={() => setConfirmAction('pay')}>
              <CreditCard size={16} /> Mark Paid
            </Button>
          )}
        </div>
      }
    >
      {actionError && <div className="alert alert--danger">{actionError}</div>}

      <Card
        title="Payroll Summary"
        actions={<Badge variant={meta.variant}>{meta.label}</Badge>}
      >
        <div className="invoice-sheet__grid">
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">OPERATOR</div>
            <div className="font-semibold">{record.operator?.user?.name}</div>
            <div className="text-sm text-muted">Code: {record.operator?.employeeCode}</div>
            <div className="text-sm text-muted">
              Wage Snapshot: {formatCurrency(record.hourlyRateSnapshot)} / hr
            </div>
          </div>

          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">EARNINGS BREAKDOWN</div>
            <div className="text-sm">Verified Hours: {record.totalVerifiedHours} hrs</div>
            <div className="text-sm">Gross Amount: {formatCurrency(record.grossAmount)}</div>
            <div className="text-sm">
              Adjustments: {formatCurrency(record.adjustments)}
              {record.adjustmentReason ? ` (${record.adjustmentReason})` : ''}
            </div>
            <div className="text-sm font-semibold">
              Final Payable: {formatCurrency(record.finalAmount)}
            </div>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Verified Job</th>
                <th>Work Date</th>
                <th>Verified Hours</th>
                <th>Hourly Rate Snapshot</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(record.items || []).map((item) => (
                <tr key={item.id}>
                  <td className="font-medium">{item.jobNumberSnapshot || item.jobId}</td>
                  <td>{formatDate(item.workDate)}</td>
                  <td>{item.verifiedHours} hrs</td>
                  <td>{formatCurrency(item.hourlyRateSnapshot)}/hr</td>
                  <td className="font-semibold">{formatCurrency(item.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={Boolean(confirmAction)}
        title={confirmAction === 'approve' ? 'Approve Payroll' : 'Mark Payroll as Paid'}
        message={
          confirmAction === 'approve'
            ? `Approve payroll ${record.payrollNumber} for ${formatCurrency(record.finalAmount)}?`
            : `Record payout of ${formatCurrency(record.finalAmount)} for payroll ${record.payrollNumber}?`
        }
        confirmLabel={confirmAction === 'approve' ? 'Approve' : 'Confirm Payout'}
        loading={processing}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirm}
      />
    </DashboardLayout>
  );
}
