import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Calendar } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Loader,
  Modal,
  Select,
  Table,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import {
  getFarmerBookings,
  getFarmerById,
  getMyFarmerProfile,
  updateFarmer,
} from '../../services/farmerService';
import { getFarmerFields } from '../../services/fieldService';

export default function FarmerDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const isStaff = user?.role === 'OWNER' || user?.role === 'MANAGER';
  const backPath = user?.role === 'OWNER' ? '/owner/farmers' : '/manager/farmers';

  const [farmer, setFarmer] = useState(null);
  const [fields, setFields] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const profileRes = id ? await getFarmerById(id) : await getMyFarmerProfile();
      const loaded = profileRes.data?.farmer;
      setFarmer(loaded);

      if (loaded?.id) {
        const [fieldsRes, bookingsRes] = await Promise.all([
          getFarmerFields(loaded.id),
          getFarmerBookings(loaded.id),
        ]);
        setFields(fieldsRes.data?.fields || []);
        setBookings(bookingsRes.data?.bookings || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load farmer profile.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function openEditModal() {
    if (!farmer) return;
    setForm({
      name: farmer.user?.name || '',
      phone: farmer.user?.phone || '',
      address: farmer.address || '',
      village: farmer.village || '',
      district: farmer.district || '',
      state: farmer.state || '',
      preferredLanguage: farmer.preferredLanguage || 'en',
    });
    setFormError('');
    setEditOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    if (!farmer) return;
    setSaving(true);
    setFormError('');
    try {
      await updateFarmer(farmer.id, form);
      setEditOpen(false);
      await loadData();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to update farmer.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <DashboardLayout title="Farmer Profile">
        <Loader label="Loading farmer details..." />
      </DashboardLayout>
    );
  }

  if (error || !farmer) {
    return (
      <DashboardLayout title="Farmer Profile">
        <Card>
          <div className="auth-alert-error">{error || 'Farmer profile not found.'}</div>
          {isStaff && (
            <Link to={backPath} className="btn btn--secondary btn--sm">
              <ArrowLeft size={14} />
              Back to Farmers
            </Link>
          )}
        </Card>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title={farmer.user?.name || 'Farmer Profile'}
      subtitle={`Farmer Code: ${farmer.farmerCode}`}
      actions={
        <>
          {isStaff && (
            <Link to={backPath} className="btn btn--secondary">
              <ArrowLeft size={16} />
              Back
            </Link>
          )}
          <Button icon={Pencil} onClick={openEditModal}>
            Edit Profile
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-xl">
        <Card
          title="Profile Details"
          actions={
            <Badge variant={farmer.isActive ? 'success' : 'danger'}>
              {farmer.isActive ? 'Active' : 'Inactive'}
            </Badge>
          }
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <div className="text-xs text-muted">Full Name</div>
              <div className="font-medium">{farmer.user?.name}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Email</div>
              <div className="font-medium">{farmer.user?.email}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Phone</div>
              <div className="font-medium">{farmer.user?.phone || '—'}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Village</div>
              <div className="font-medium">{farmer.village}</div>
            </div>
            <div>
              <div className="text-xs text-muted">District</div>
              <div className="font-medium">{farmer.district}</div>
            </div>
            <div>
              <div className="text-xs text-muted">State</div>
              <div className="font-medium">{farmer.state}</div>
            </div>
            <div>
              <div className="text-xs text-muted">Preferred Language</div>
              <div className="font-medium">
                {farmer.preferredLanguage === 'hi' ? 'Hindi' : 'English'}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted">Address</div>
              <div className="font-medium">{farmer.address}</div>
            </div>
          </div>
        </Card>

        <Card title="Registered Fields">
          <Table
            columns={[
              { key: 'fieldName', header: 'Field Name' },
              {
                key: 'area',
                header: 'Registered Area',
                render: (row) => `${row.area} ${row.areaUnit}`,
              },
              { key: 'village', header: 'Village' },
              { key: 'locationDescription', header: 'Location' },
              {
                key: 'isActive',
                header: 'Status',
                render: (row) => (
                  <Badge variant={row.isActive ? 'success' : 'danger'}>
                    {row.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                ),
              },
            ]}
            data={fields}
            emptyTitle="No registered fields"
            emptyDescription="No agricultural fields have been registered for this farmer yet."
          />
        </Card>

        <Card title="Booking History">
          {bookings.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No bookings yet"
              description="Machinery booking history for this farmer will appear here once bookings are created."
            />
          ) : (
            <Table
              columns={[
                { key: 'bookingNumber', header: 'Booking #' },
                {
                  key: 'category',
                  header: 'Equipment',
                  render: (row) => row.machineryCategory?.name || '—',
                },
                {
                  key: 'requestedArea',
                  header: 'Requested Area',
                  render: (row) => `${row.requestedArea} ${row.areaUnit}`,
                },
                {
                  key: 'preferredDate',
                  header: 'Preferred Date',
                  render: (row) => new Date(row.preferredDate).toLocaleDateString('en-IN'),
                },
                {
                  key: 'status',
                  header: 'Status',
                  render: (row) => <Badge variant="info">{row.status}</Badge>,
                },
              ]}
              data={bookings}
            />
          )}
        </Card>
      </div>

      <Modal
        isOpen={editOpen}
        title="Edit Farmer Profile"
        onClose={() => setEditOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="edit-farmer-form" loading={saving}>
              Save Changes
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="edit-farmer-form" onSubmit={handleSave} className="flex flex-col gap-md">
          <Input
            id="edit-name"
            label="Full Name"
            required
            value={form.name || ''}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            id="edit-phone"
            label="Phone"
            required
            value={form.phone || ''}
            onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <Input
            id="edit-address"
            label="Address"
            required
            value={form.address || ''}
            onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="edit-village"
                label="Village"
                required
                value={form.village || ''}
                onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="edit-district"
                label="District"
                required
                value={form.district || ''}
                onChange={(e) => setForm((p) => ({ ...p, district: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="edit-state"
                label="State"
                required
                value={form.state || ''}
                onChange={(e) => setForm((p) => ({ ...p, state: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Select
                id="edit-lang"
                label="Preferred Language"
                value={form.preferredLanguage || 'en'}
                onChange={(e) => setForm((p) => ({ ...p, preferredLanguage: e.target.value }))}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'hi', label: 'Hindi' },
                ]}
              />
            </div>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
