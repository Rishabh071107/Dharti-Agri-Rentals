import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, ToggleLeft, ToggleRight } from 'lucide-react';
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
import { getFarmers } from '../../services/farmerService';
import {
  createField,
  getFields,
  updateField,
  updateFieldStatus,
} from '../../services/fieldService';

const AREA_UNIT_OPTIONS = [
  { value: 'ACRE', label: 'Acre' },
  { value: 'HECTARE', label: 'Hectare' },
  { value: 'CENT', label: 'Cent' },
  { value: 'SQ_METER', label: 'Sq. Meter' },
  { value: 'BIGHA', label: 'Bigha (Regional)' },
];

const INITIAL_FORM = {
  farmerId: '',
  fieldName: '',
  area: '',
  areaUnit: 'ACRE',
  village: '',
  locationDescription: '',
};

export default function FieldsPage() {
  const { user } = useAuth();
  const isStaff = user?.role === 'OWNER' || user?.role === 'MANAGER';

  const [fields, setFields] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [villageFilter, setVillageFilter] = useState('');
  const [unitFilter, setUnitFilter] = useState('');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingField, setEditingField] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [statusTarget, setStatusTarget] = useState(null);
  const [statusUpdating, setStatusUpdating] = useState(false);

  const loadFields = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (villageFilter.trim()) params.village = villageFilter.trim();
      if (unitFilter) params.areaUnit = unitFilter;

      const res = await getFields(params);
      setFields(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load fields.');
    } finally {
      setLoading(false);
    }
  }, [page, search, villageFilter, unitFilter]);

  useEffect(() => {
    loadFields();
  }, [loadFields]);

  useEffect(() => {
    if (!isStaff) return;
    getFarmers({ limit: 100 })
      .then((res) => setFarmers(res.data || []))
      .catch(() => {});
  }, [isStaff]);

  function openCreateModal() {
    setEditingField(null);
    setForm(INITIAL_FORM);
    setFormError('');
    setModalOpen(true);
  }

  function openEditModal(field) {
    setEditingField(field);
    setForm({
      farmerId: field.farmerId,
      fieldName: field.fieldName,
      area: String(field.area),
      areaUnit: field.areaUnit,
      village: field.village,
      locationDescription: field.locationDescription,
    });
    setFormError('');
    setModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      if (editingField) {
        await updateField(editingField.id, {
          fieldName: form.fieldName,
          area: Number(form.area),
          areaUnit: form.areaUnit,
          village: form.village,
          locationDescription: form.locationDescription,
        });
      } else {
        const payload = {
          fieldName: form.fieldName,
          area: Number(form.area),
          areaUnit: form.areaUnit,
          village: form.village,
          locationDescription: form.locationDescription,
        };
        if (isStaff) payload.farmerId = form.farmerId;
        await createField(payload);
      }
      setModalOpen(false);
      await loadFields();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to save field.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmStatus() {
    if (!statusTarget) return;
    setStatusUpdating(true);
    try {
      await updateFieldStatus(statusTarget.id, !statusTarget.isActive);
      setStatusTarget(null);
      await loadFields();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update field status.');
      setStatusTarget(null);
    } finally {
      setStatusUpdating(false);
    }
  }

  const columns = [
    {
      key: 'fieldName',
      header: 'Field Name',
      render: (row) => (
        <div>
          <div className="font-medium">{row.fieldName}</div>
          <div className="text-xs text-muted">{row.locationDescription}</div>
        </div>
      ),
    },
    ...(isStaff
      ? [
          {
            key: 'farmer',
            header: 'Farmer',
            render: (row) => (
              <div>
                <div className="font-medium">{row.farmer?.user?.name || '—'}</div>
                <div className="text-xs text-muted">{row.farmer?.farmerCode}</div>
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'area',
      header: 'Registered Area',
      render: (row) => (
        <div>
          <div className="font-medium">
            {row.area} {row.areaUnit}
          </div>
          <div className="text-xs text-muted">
            {row.areaInAcres !== null
              ? `~${row.areaInAcres} acres`
              : 'Regional unit (configure factor)'}
          </div>
        </div>
      ),
    },
    { key: 'village', header: 'Village' },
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
          <Button variant="secondary" size="sm" icon={Pencil} onClick={() => openEditModal(row)}>
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={row.isActive ? ToggleRight : ToggleLeft}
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
      title={isStaff ? 'Field Management' : 'My Fields'}
      subtitle={`Registered agricultural fields (${pagination.total || 0} total)`}
      actions={
        <Button icon={Plus} onClick={openCreateModal}>
          Register Field
        </Button>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center gap-md" style={{ marginBottom: '16px' }}>
          <div style={{ flex: '1 1 240px' }}>
            <SearchInput
              placeholder="Search by field name, village, or location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 180px' }}>
            <Input
              id="field-village-filter"
              placeholder="Filter by village..."
              value={villageFilter}
              onChange={(e) => {
                setVillageFilter(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 180px' }}>
            <Select
              id="field-unit-filter"
              value={unitFilter}
              onChange={(e) => {
                setUnitFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All Area Units"
              options={AREA_UNIT_OPTIONS}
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
          data={fields}
          loading={loading}
          emptyTitle="No fields registered"
          emptyDescription="Register an agricultural field to associate land area and location for bookings."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={modalOpen}
        title={editingField ? 'Edit Field' : 'Register Agricultural Field'}
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="field-form" loading={submitting}>
              {editingField ? 'Save Changes' : 'Register Field'}
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="field-form" onSubmit={handleSubmit} className="flex flex-col gap-md">
          {isStaff && !editingField && (
            <Select
              id="field-farmer"
              label="Farmer"
              required
              placeholder="Select a farmer..."
              value={form.farmerId}
              onChange={(e) => setForm((p) => ({ ...p, farmerId: e.target.value }))}
              options={farmers.map((f) => ({
                value: f.id,
                label: `${f.user?.name} (${f.farmerCode})`,
              }))}
            />
          )}
          <Input
            id="field-name"
            label="Field Name / Identifier"
            required
            placeholder="e.g. North Canal Plot"
            value={form.fieldName}
            onChange={(e) => setForm((p) => ({ ...p, fieldName: e.target.value }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="field-area"
                label="Registered Area"
                type="number"
                step="0.01"
                min="0.01"
                required
                value={form.area}
                onChange={(e) => setForm((p) => ({ ...p, area: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Select
                id="field-unit"
                label="Area Unit"
                required
                value={form.areaUnit}
                onChange={(e) => setForm((p) => ({ ...p, areaUnit: e.target.value }))}
                options={AREA_UNIT_OPTIONS}
              />
            </div>
          </div>
          {form.areaUnit === 'BIGHA' && (
            <p className="text-xs text-muted">
              Note: Bigha varies by region. The system preserves the original Bigha unit without assuming a universal acre conversion.
            </p>
          )}
          <Input
            id="field-village"
            label="Village"
            required
            value={form.village}
            onChange={(e) => setForm((p) => ({ ...p, village: e.target.value }))}
          />
          <Input
            id="field-location"
            label="Location Description"
            required
            placeholder="Landmark, canal, or road details"
            value={form.locationDescription}
            onChange={(e) => setForm((p) => ({ ...p, locationDescription: e.target.value }))}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(statusTarget)}
        title={statusTarget?.isActive ? 'Deactivate Field' : 'Activate Field'}
        message={`Are you sure you want to ${statusTarget?.isActive ? 'deactivate' : 'activate'} ${statusTarget?.fieldName || 'this field'}?`}
        confirmLabel={statusTarget?.isActive ? 'Deactivate' : 'Activate'}
        variant={statusTarget?.isActive ? 'danger' : 'primary'}
        loading={statusUpdating}
        onConfirm={handleConfirmStatus}
        onCancel={() => setStatusTarget(null)}
      />
    </DashboardLayout>
  );
}
