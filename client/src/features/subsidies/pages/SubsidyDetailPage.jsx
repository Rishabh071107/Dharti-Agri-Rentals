import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, FilePlus2, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import { Badge, Button, Card, Input, Loader } from '../../../components/ui';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import { addSubsidyDocument, getSubsidyById, openSubsidyDocument } from '../subsidyApi';
import {
  ALLOWED_NEXT_STATUSES,
  getSubsidyBasePath,
  SUBSIDY_STATUS_META,
} from '../subsidyUtils';
import UpdateSubsidyStatusModal from '../components/UpdateSubsidyStatusModal';

export default function SubsidyDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const basePath = getSubsidyBasePath(user?.role);
  const fileInputRef = useRef(null);

  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  const [docName, setDocName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [docError, setDocError] = useState('');
  const [addingDoc, setAddingDoc] = useState(false);

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getSubsidyById(id);
      setApplication(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load subsidy application');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadApplication();
  }, [loadApplication]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setDocError('');
    if (!file) {
      setSelectedFile(null);
      return;
    }
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      setDocError('Only PDF, JPEG, PNG, or WEBP files are permitted.');
      setSelectedFile(null);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setDocError('File size cannot exceed 5 MB.');
      setSelectedFile(null);
      return;
    }
    setSelectedFile(file);
    if (!docName.trim()) {
      setDocName(file.name);
    }
  };

  const handleAddDocument = async (e) => {
    e.preventDefault();
    setDocError('');
    if (!selectedFile) {
      setDocError('Please choose a PDF or image file to attach.');
      return;
    }

    setAddingDoc(true);
    try {
      const contentBase64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Failed to read selected file'));
        reader.readAsDataURL(selectedFile);
      });

      const res = await addSubsidyDocument(id, {
        name: docName.trim() || selectedFile.name,
        fileType: selectedFile.type,
        sizeBytes: selectedFile.size,
        contentBase64,
      });
      setApplication(res.data);
      setDocName('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setDocError(err.response?.data?.message || err.message || 'Failed to attach document');
    } finally {
      setAddingDoc(false);
    }
  };

  const handleOpenDocument = async (doc) => {
    setDocError('');
    try {
      await openSubsidyDocument(application.id, doc.id);
    } catch (err) {
      setDocError(err.response?.data?.message || 'Unable to open document file');
    }
  };

  if (loading) {
    return (
      <DashboardLayout title="Subsidy Application">
        <Loader label="Loading application..." />
      </DashboardLayout>
    );
  }

  if (error || !application) {
    return (
      <DashboardLayout
        title="Subsidy Application"
        actions={
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back to Subsidies
          </Button>
        }
      >
        <div className="alert alert--danger">{error || 'Application not found'}</div>
      </DashboardLayout>
    );
  }

  const meta = SUBSIDY_STATUS_META[application.status] || {
    label: application.status,
    variant: 'neutral',
  };
  const rawNextStatuses = ALLOWED_NEXT_STATUSES[application.status] || [];
  const nextStatuses =
    user?.role === 'OWNER'
      ? rawNextStatuses
      : rawNextStatuses.filter((opt) => !['APPROVED', 'REJECTED', 'RECEIVED'].includes(opt.value));
  const docs = Array.isArray(application.documents) ? application.documents : [];

  return (
    <DashboardLayout
      title={`Subsidy ${application.applicationNumber}`}
      subtitle={application.schemeName}
      actions={
        <div className="flex items-center gap-sm">
          <Button variant="secondary" onClick={() => navigate(basePath)}>
            <ArrowLeft size={16} /> Back
          </Button>
          {nextStatuses.length > 0 && (
            <Button onClick={() => setIsStatusOpen(true)}>
              <RefreshCw size={16} /> Update Status
            </Button>
          )}
        </div>
      }
    >
      <Card
        title="Application & Financial Breakdown"
        actions={<Badge variant={meta.variant}>{meta.label}</Badge>}
      >
        <div className="invoice-sheet__grid">
          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">SCHEME & ASSET DETAILS</div>
            <div className="font-semibold">{application.schemeName}</div>
            <div className="text-sm text-muted">
              Portal Ref: {application.externalReference || 'Not assigned'}
            </div>
            <div className="text-sm text-muted">
              Machinery: {application.machineryNameSnapshot || application.machineryId || '—'}
            </div>
            <div className="text-sm text-muted">
              Farmer: {application.farmerNameSnapshot || application.farmerId || '—'}
            </div>
            <div className="text-sm text-muted">
              Applied: {formatDate(application.applicationDate)} | Approved:{' '}
              {formatDate(application.approvalDate)} | Received:{' '}
              {formatDate(application.receivedDate)}
            </div>
          </div>

          <div className="invoice-sheet__box">
            <div className="text-xs text-muted font-semibold">SUBSIDY AMOUNTS (SEPARATE TRACKING)</div>
            <div className="text-sm">Eligible Cost: {formatCurrency(application.eligibleCost)}</div>
            <div className="text-sm">
              Applied Amount: <strong>{formatCurrency(application.appliedAmount)}</strong>
            </div>
            <div className="text-sm">
              Approved Amount:{' '}
              <strong>
                {application.approvedAmount != null
                  ? formatCurrency(application.approvedAmount)
                  : 'Pending Approval'}
              </strong>
            </div>
            <div className="text-sm">
              Received Amount: <strong>{formatCurrency(application.receivedAmount)}</strong>
            </div>
            <div className="text-sm text-muted">
              Pending Amount (Not Counted as Income): {formatCurrency(application.pendingAmount)}
            </div>
          </div>
        </div>

        {application.remarks && (
          <div className="text-sm text-muted" style={{ marginTop: 'var(--space-md)' }}>
            Remarks: {application.remarks}
          </div>
        )}
      </Card>

      <Card title={`Supporting Documents (${docs.length})`}>
        {docError && <div className="alert alert--danger">{docError}</div>}

        <form onSubmit={handleAddDocument} className="filter-bar">
          <Input
            ref={fileInputRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
          />
          <Input
            placeholder="Document label (e.g. Purchase Invoice PDF)"
            value={docName}
            onChange={(e) => setDocName(e.target.value)}
          />
          <Button type="submit" loading={addingDoc}>
            <FilePlus2 size={15} /> Attach File
          </Button>
        </form>

        {docs.length === 0 ? (
          <p className="text-sm text-muted">No supporting documents attached yet.</p>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Type</th>
                  <th>Size</th>
                  <th>Uploaded By</th>
                  <th>Uploaded At</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {docs.map((doc) => (
                  <tr key={doc.id}>
                    <td className="font-medium">{doc.name}</td>
                    <td>{doc.fileType}</td>
                    <td className="text-sm text-muted">
                      {doc.sizeBytes ? `${Math.max(1, Math.round(doc.sizeBytes / 1024))} KB` : '—'}
                    </td>
                    <td>{doc.uploadedByName || 'Staff'}</td>
                    <td>{formatDate(doc.uploadedAt)}</td>
                    <td>
                      {doc.storedFilename ? (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenDocument(doc)}
                        >
                          <ExternalLink size={14} /> Open
                        </Button>
                      ) : (
                        <span className="text-xs text-muted">{doc.referenceUrl}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <UpdateSubsidyStatusModal
        application={isStatusOpen ? application : null}
        onClose={() => setIsStatusOpen(false)}
        onUpdated={(updated) => setApplication(updated)}
      />
    </DashboardLayout>
  );
}
