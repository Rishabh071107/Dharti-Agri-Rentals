import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Eye, Tags, Trash2 } from 'lucide-react';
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
  createMachinery,
  createMachineryCategory,
  deleteMachinery,
  getMachineryCategories,
  getMachineryList,
  updateMachineryStatus,
} from '../../services/machineryService';

export const MACHINERY_STATUS_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'ALLOCATED', label: 'Allocated' },
  { value: 'IN_USE', label: 'In Use' },
  { value: 'MAINTENANCE', label: 'Under Maintenance' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export function getStatusBadgeVariant(status) {
  switch (status) {
    case 'AVAILABLE':
      return 'success';
    case 'ALLOCATED':
      return 'info';
    case 'IN_USE':
      return 'primary';
    case 'MAINTENANCE':
      return 'warning';
    case 'INACTIVE':
      return 'danger';
    default:
      return 'neutral';
  }
}

const INITIAL_FORM = {
  categoryId: '',
  name: '',
  brand: '',
  model: '',
  registrationNumber: '',
  capacity: '',
  hourlyRate: '',
  acreageRate: '',
  dailyRate: '',
  status: 'AVAILABLE',
  notes: '',
};

export default function MachineryListPage() {
  const { user } = useAuth();
  const isOwner = user?.role === 'OWNER';
  const basePath = isOwner ? '/owner/machinery' : '/manager/machinery';

  const [machinery, setMachinery] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [savingCategory, setSavingCategory] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const res = await getMachineryCategories();
      setCategories(res.data?.categories || []);
    } catch {
      // handled on main list
    }
  }, []);

  const loadMachinery = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (categoryFilter) params.categoryId = categoryFilter;
      if (statusFilter) params.status = statusFilter;

      const res = await getMachineryList(params);
      setMachinery(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load machinery.');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, statusFilter]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    loadMachinery();
  }, [loadMachinery]);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await createMachinery({
        categoryId: form.categoryId,
        name: form.name,
        brand: form.brand.trim() || null,
        model: form.model.trim() || null,
        registrationNumber: form.registrationNumber.trim() || null,
        capacity: form.capacity.trim() || null,
        hourlyRate: form.hourlyRate !== '' ? Number(form.hourlyRate) : null,
        acreageRate: form.acreageRate !== '' ? Number(form.acreageRate) : null,
        dailyRate: form.dailyRate !== '' ? Number(form.dailyRate) : null,
        status: form.status,
        notes: form.notes.trim() || null,
      });
      setCreateOpen(false);
      setForm(INITIAL_FORM);
      setPage(1);
      await loadMachinery();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to register machinery.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateCategory(e) {
    e.preventDefault();
    setCategoryError('');
    setSavingCategory(true);
    try {
      await createMachineryCategory({
        name: newCategoryName,
        description: newCategoryDesc.trim() || null,
      });
      setNewCategoryName('');
      setNewCategoryDesc('');
      await loadCategories();
    } catch (err) {
      setCategoryError(err.response?.data?.message || 'Failed to create category.');
    } finally {
      setSavingCategory(false);
    }
  }

  async function handleQuickStatusChange(machineId, newStatus) {
    try {
      await updateMachineryStatus(machineId, newStatus);
      await loadMachinery();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update machinery status.');
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    try {
      await deleteMachinery(deleteTarget.id);
      setDeleteTarget(null);
      await loadMachinery();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete machinery.');
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  const columns = [
    { key: 'machineCode', header: 'Code' },
    {
      key: 'name',
      header: 'Machine',
      render: (row) => (
        <div>
          <div className="font-medium">{row.name}</div>
          <div className="text-xs text-muted">
            {[row.brand, row.model, row.registrationNumber].filter(Boolean).join(' • ') || '—'}
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category?.name || '—',
    },
    {
      key: 'rates',
      header: 'Rental Rates',
      render: (row) => (
        <div className="text-xs">
          {row.hourlyRate != null && <div>₹{row.hourlyRate}/hr</div>}
          {row.acreageRate != null && <div>₹{row.acreageRate}/acre</div>}
          {row.dailyRate != null && <div>₹{row.dailyRate}/day</div>}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge variant={getStatusBadgeVariant(row.status)}>
          {row.status.replace('_', ' ')}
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
          <div style={{ minWidth: '150px' }}>
            <Select
              aria-label={`Change status for ${row.name}`}
              style={{ height: '32px', fontSize: '12px' }}
              value={row.status}
              onChange={(e) => handleQuickStatusChange(row.id, e.target.value)}
              options={MACHINERY_STATUS_OPTIONS}
            />
          </div>
          {isOwner && (
            <Button
              size="sm"
              variant="danger"
              icon={Trash2}
              onClick={() => setDeleteTarget(row)}
              aria-label={`Delete ${row.name}`}
            >
              Delete
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title="Machinery Inventory"
      subtitle={`Manage agricultural fleet, categories, and rental rates (${pagination.total || 0} total)`}
      actions={
        <>
          <Button variant="secondary" icon={Tags} onClick={() => setCategoryOpen(true)}>
            Categories
          </Button>
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            Add Machinery
          </Button>
        </>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center gap-md" style={{ marginBottom: '16px' }}>
          <div style={{ flex: '1 1 240px' }}>
            <SearchInput
              placeholder="Search by name, code, brand, or reg. number..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 200px' }}>
            <Select
              id="machinery-cat-filter"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All Categories"
              options={categories.map((c) => ({ value: c.id, label: c.name }))}
            />
          </div>
          <div style={{ flex: '0 1 180px' }}>
            <Select
              id="machinery-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All Statuses"
              options={MACHINERY_STATUS_OPTIONS}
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
          data={machinery}
          loading={loading}
          emptyTitle="No machinery found"
          emptyDescription="Add agricultural equipment or adjust your category and status filters."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={createOpen}
        title="Register Agricultural Machinery"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="create-machinery-form" loading={submitting}>
              Register Machinery
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="create-machinery-form" onSubmit={handleCreateSubmit} className="flex flex-col gap-md">
          <Select
            id="machinery-category"
            label="Category"
            required
            placeholder="Select category..."
            value={form.categoryId}
            onChange={(e) => setForm((p) => ({ ...p, categoryId: e.target.value }))}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Input
            id="machinery-name"
            label="Machine Name"
            required
            placeholder="e.g. Mahindra Arjun Novo 605"
            value={form.name}
            onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="machinery-brand"
                label="Brand"
                value={form.brand}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="machinery-model"
                label="Model"
                value={form.model}
                onChange={(e) => setForm((p) => ({ ...p, model: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="machinery-reg"
                label="Registration / Serial No."
                value={form.registrationNumber}
                onChange={(e) => setForm((p) => ({ ...p, registrationNumber: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="machinery-cap"
                label="Capacity"
                placeholder="e.g. 57 HP / 7 ft"
                value={form.capacity}
                onChange={(e) => setForm((p) => ({ ...p, capacity: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="machinery-hourly"
                label="Hourly Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.hourlyRate}
                onChange={(e) => setForm((p) => ({ ...p, hourlyRate: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="machinery-acreage"
                label="Acreage Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.acreageRate}
                onChange={(e) => setForm((p) => ({ ...p, acreageRate: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="machinery-daily"
                label="Daily Rate (₹)"
                type="number"
                min="0"
                step="0.01"
                value={form.dailyRate}
                onChange={(e) => setForm((p) => ({ ...p, dailyRate: e.target.value }))}
              />
            </div>
          </div>
          <Select
            id="machinery-status"
            label="Initial Status"
            value={form.status}
            onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
            options={MACHINERY_STATUS_OPTIONS}
          />
        </form>
      </Modal>

      <Modal
        isOpen={categoryOpen}
        title="Machinery Categories"
        onClose={() => setCategoryOpen(false)}
      >
        <div className="flex flex-col gap-lg">
          {categoryError && (
            <div className="auth-alert-error" role="alert">
              {categoryError}
            </div>
          )}
          <form onSubmit={handleCreateCategory} className="flex flex-col gap-sm">
            <Input
              id="new-cat-name"
              label="New Category Name"
              required
              placeholder="e.g. Laser Land Leveler"
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
            />
            <Input
              id="new-cat-desc"
              label="Description (optional)"
              value={newCategoryDesc}
              onChange={(e) => setNewCategoryDesc(e.target.value)}
            />
            <Button type="submit" loading={savingCategory}>
              Add Category
            </Button>
          </form>

          <div className="flex flex-wrap gap-xs">
            {categories.map((cat) => (
              <Badge key={cat.id} variant="primary">
                {cat.name}
              </Badge>
            ))}
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Machinery Permanently"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name || ''}" (${deleteTarget?.machineCode || ''})? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
}
