import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, UserCheck, UserX } from 'lucide-react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Table,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import {
  createFarmer,
  getFarmers,
  updateFarmerStatus,
} from '../../services/farmerService';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  address: '',
  village: '',
  district: '',
  state: '',
  preferredLanguage: 'en',
};

export default function FarmersListPage() {
  const { user } = useAuth();
  const basePath = user?.role === 'OWNER' ? '/owner/farmers' : '/manager/farmers';

  const [farmers, setFarmers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [villageFilter, setVillageFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [statusTarget, setStatusTarget] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const loadFarmers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (villageFilter.trim()) params.village = villageFilter.trim();
      if (statusFilter) params.isActive = statusFilter;

      const res = await getFarmers(params);
      setFarmers(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load farmers.');
    } finally {
      setLoading(false);
    }
  }, [page, search, villageFilter, statusFilter]);

  useEffect(() => {
    loadFarmers();
  }, [loadFarmers]);

  function handleFormChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        password: form.password.trim() ? form.password : undefined,
      };
      await createFarmer(payload);
      setCreateOpen(false);
      setForm(INITIAL_FORM);
      setPage(1);
      await loadFarmers();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to register farmer.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmStatus() {
    if (!statusTarget) return;
    setStatusUpdating(true);
    try {
      await updateFarmerStatus(statusTarget.id, !statusTarget.isActive);
      setStatusTarget(null);
      await loadFarmers();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update farmer status.');
      setStatusTarget(null);
    } finally {
      setStatusUpdating(false);
    }
  }

  const columns = [
    { key: 'farmerCode', header: 'Code' },
    {
      key: 'name',
      header: 'Farmer Name',
      render: (row) => (
        <div>
          <div className="font-medium">{row.user?.name}</div>
          <div className="text-xs text-muted">{row.user?.email}</div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone',
      render: (row) => row.user?.phone || '—',
    },
    { key: 'village', header: 'Village' },
    { key: 'district', header: 'District' },
    {
      key: 'isActive',
      header: 'Status',
      render: (row) => (
        <Badge variant={row.isActive ? 'success' : 'danger'}>
          {row.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-xs">
          <Link to={`${basePath}/${row.id}`} className="btn btn--secondary btn--sm">
            <Eye size={14} />
            View
          </Link>
          <Button
            variant="ghost"
            size="sm"
            icon={row.isActive ? UserX : UserCheck}
            onClick={() => setStatusTarget(row)}
          >
            {row.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Farmer Management"
      subtitle={`Manage registered farmers (${pagination.total || 0} total)`}
      actions={
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>
          Register Farmer
        </Button>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center gap-md" style={{ marginBottom: '16px' }}>
          <div style={{ flex: '1 1 240px' }}>
            <SearchInput
              placeholder="Search by name, phone, email, or code..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 200px' }}>
            <Input
              id="village-filter"
              placeholder="Filter by village..."
              value={villageFilter}
              onChange={(e) => {
                setVillageFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 160px' }}>
            <Select
              id="status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All Statuses"
              options={[
                { value: 'true', label: 'Active' },
                { value: 'false', label: 'Inactive' },
              ]}
            />
          </div>
        </div>

        {error && (
          <div className="auth-alert-error" role="alert">
            {error}
          </div>
        )}

        <Table
          columns={columns}
          data={farmers}
          loading={loading}
          emptyTitle="No farmers found"
          emptyDescription="Register a farmer or adjust your search and village filters."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={createOpen}
        title="Register New Farmer"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="create-farmer-form" loading={submitting}>
              Register Farmer
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="create-farmer-form" onSubmit={handleCreateSubmit} className="flex flex-col gap-md">
          <Input
            id="farmer-name"
            label="Full Name"
            required
            value={form.name}
            onChange={(e) => handleFormChange('name', e.target.value)}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="farmer-email"
                label="Email"
                type="email"
                required
                value={form.email}
                onChange={(e) => handleFormChange('email', e.target.value)}
              />
            </div>
            <div className="w-full">
              <Input
                id="farmer-phone"
                label="Phone"
                required
                value={form.phone}
                onChange={(e) => handleFormChange('phone', e.target.value)}
              />
            </div>
          </div>
          <Input
            id="farmer-password"
            label="Initial Password (optional)"
            type="password"
            minLength={8}
            placeholder="Leave blank to auto-generate"
            value={form.password}
            onChange={(e) => handleFormChange('password', e.target.value)}
          />
          <Input
            id="farmer-address"
            label="Address"
            required
            value={form.address}
            onChange={(e) => handleFormChange('address', e.target.value)}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="farmer-village"
                label="Village"
                required
                value={form.village}
                onChange={(e) => handleFormChange('village', e.target.value)}
              />
            </div>
            <div className="w-full">
              <Input
                id="farmer-district"
                label="District"
                required
                value={form.district}
                onChange={(e) => handleFormChange('district', e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="farmer-state"
                label="State"
                required
                value={form.state}
                onChange={(e) => handleFormChange('state', e.target.value)}
              />
            </div>
            <div className="w-full">
              <Select
                id="farmer-lang"
                label="Preferred Language"
                value={form.preferredLanguage}
                onChange={(e) => handleFormChange('preferredLanguage', e.target.value)}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'hi', label: 'Hindi' },
                ]}
              />
            </div>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        title={statusTarget?.isActive ? 'Deactivate Farmer' : 'Activate Farmer'}
        message={`Are you sure you want to ${statusTarget?.isActive ? 'deactivate' : 'activate'} ${statusTarget?.user?.name || 'this farmer'}?`}
        confirmLabel={statusTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={statusTarget?.isActive ? 'danger' : 'primary'}
        loading={statusUpdating}
        onConfirm={handleConfirmStatus}
        onCancel={() => setStatusTarget(null)}
      />
    </DashboardLayout>
  );
}
