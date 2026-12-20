import { useCallback, useEffect, useMemo, useState } from 'react';
import { Plus, CheckCircle2, XCircle, Ban, Calculator } from 'lucide-react';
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
  Textarea,
} from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { getFarmers } from '../../services/farmerService';
import { getFields } from '../../services/fieldService';
import { createMachineryCategory, getMachineryCategories, getMachineryList } from '../../services/machineryService';
import { getOperationalDefaults } from '../../services/settingsService';
import {
  approveBooking,
  cancelBooking,
  createBooking,
  getBookings,
  rejectBooking,
} from '../../services/bookingService';

const BOOKING_STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'SCHEDULED', label: 'Scheduled' },
  { value: 'IN_PROGRESS', label: 'In Progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'CANCELLED', label: 'Cancelled' },
];

const AREA_UNIT_OPTIONS = [
  { value: 'ACRE', label: 'Acre' },
  { value: 'HECTARE', label: 'Hectare' },
  { value: 'CENT', label: 'Cent' },
  { value: 'SQ_METER', label: 'Sq. Meter' },
  { value: 'BIGHA', label: 'Bigha' },
];

const STANDARD_ACRE_FACTORS = {
  ACRE: 1,
  HECTARE: 2.47105,
  CENT: 0.01,
  SQ_METER: 0.000247105,
};

function formatInr(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(amount);
}

function parseDurationHours(startTime, endTime) {
  if (!startTime || !endTime) return null;
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return null;
  const diffMins = eh * 60 + em - (sh * 60 + sm);
  return diffMins > 0 ? diffMins / 60 : null;
}

export function getBookingBadgeVariant(status) {
  switch (status) {
    case 'PENDING':
      return 'warning';
    case 'APPROVED':
    case 'SCHEDULED':
      return 'info';
    case 'IN_PROGRESS':
      return 'primary';
    case 'COMPLETED':
      return 'success';
    case 'REJECTED':
    case 'CANCELLED':
      return 'danger';
    default:
      return 'neutral';
  }
}

const INITIAL_FORM = {
  farmerId: '',
  fieldId: '',
  machineryCategoryId: '',
  requestedArea: '',
  areaUnit: 'ACRE',
  preferredDate: '',
  preferredStartTime: '',
  preferredEndTime: '',
  locationDescription: '',
  notes: '',
};

export default function BookingsPage({ openCreateByDefault = false }) {
  const { user } = useAuth();
  const isStaff = user?.role === 'OWNER' || user?.role === 'MANAGER';

  const [bookings, setBookings] = useState([]);
  const [farmers, setFarmers] = useState([]);
  const [fields, setFields] = useState([]);
  const [categories, setCategories] = useState([]);
  const [machineryList, setMachineryList] = useState([]);
  const [opDefaults, setOpDefaults] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [createOpen, setCreateOpen] = useState(openCreateByDefault);
  const [form, setForm] = useState(INITIAL_FORM);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectError, setRejectError] = useState('');
  const [rejecting, setRejecting] = useState(false);

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 10 };
      if (search.trim()) params.search = search.trim();
      if (statusFilter) params.status = statusFilter;

      const res = await getBookings(params);
      setBookings(res.data || []);
      setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load bookings.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    getMachineryCategories()
      .then((res) => setCategories(res.data?.categories || []))
      .catch(() => {});

    getMachineryList({ limit: 100 })
      .then((res) => setMachineryList(res.data || []))
      .catch(() => {});

    getOperationalDefaults()
      .then((res) => {
        const defaults = res.data?.defaults || null;
        setOpDefaults(defaults);
        if (defaults?.defaultAreaUnit) {
          setForm((prev) =>
            prev.fieldId || prev.requestedArea ? prev : { ...prev, areaUnit: defaults.defaultAreaUnit }
          );
        }
      })
      .catch(() => {});

    if (isStaff) {
      getFarmers({ limit: 100, isActive: 'true' })
        .then((res) => setFarmers(res.data || []))
        .catch(() => {});
    } else {
      getFields({ limit: 100, isActive: 'true' })
        .then((res) => setFields(res.data || []))
        .catch(() => {});
    }
  }, [isStaff]);

  useEffect(() => {
    if (!createOpen) return;
    if (categories.length === 0) {
      getMachineryCategories()
        .then((res) => setCategories(res.data?.categories || []))
        .catch(() => {});
    }
    if (machineryList.length === 0) {
      getMachineryList({ limit: 100 })
        .then((res) => setMachineryList(res.data || []))
        .catch(() => {});
    }
  }, [createOpen, categories.length, machineryList.length]);

  useEffect(() => {
    if (!isStaff || !form.farmerId) return;
    getFields({ farmerId: form.farmerId, limit: 100, isActive: 'true' })
      .then((res) => setFields(res.data || []))
      .catch(() => setFields([]));
  }, [isStaff, form.farmerId]);

  function handleFieldSelect(fieldId) {
    const selected = fields.find((f) => f.id === fieldId);
    setForm((prev) => ({
      ...prev,
      fieldId,
      requestedArea: selected?.area != null ? String(selected.area) : prev.requestedArea,
      locationDescription: selected?.locationDescription || prev.locationDescription,
      areaUnit: selected?.areaUnit || prev.areaUnit,
    }));
  }

  const selectedField = useMemo(
    () => fields.find((f) => f.id === form.fieldId) || null,
    [fields, form.fieldId]
  );

  const maxAllowedArea = useMemo(() => {
    if (!selectedField || selectedField.area == null) return undefined;
    const regArea = Number(selectedField.area);
    if (!Number.isFinite(regArea) || regArea <= 0) return undefined;
    if (form.areaUnit === selectedField.areaUnit) return regArea;
    const fromFactor = STANDARD_ACRE_FACTORS[selectedField.areaUnit];
    const toFactor = STANDARD_ACRE_FACTORS[form.areaUnit];
    if (!fromFactor || !toFactor) return undefined;
    return Number(((regArea * fromFactor) / toFactor).toFixed(2));
  }, [selectedField, form.areaUnit]);

  const areaExceedsMax =
    maxAllowedArea !== undefined &&
    form.requestedArea !== '' &&
    Number(form.requestedArea) > maxAllowedArea;

  const billEstimate = useMemo(() => {
    if (!form.machineryCategoryId) return null;

    const selectedCategory = categories.find((c) => c.id === form.machineryCategoryId);
    const fromList = machineryList.filter(
      (m) => m.categoryId === form.machineryCategoryId
    );
    const categoryMachines =
      fromList.length > 0 ? fromList : selectedCategory?.machinery || [];
    const activeMachines = categoryMachines.filter((m) => m.status !== 'INACTIVE');
    const pool = activeMachines.length > 0 ? activeMachines : categoryMachines;

    if (pool.length === 0) {
      return {
        amountText: 'Rate unavailable',
        basisText: 'No machinery rates configured for this category yet.',
        secondaryText: null,
      };
    }

    const acreageRates = pool
      .map((m) => Number(m.acreageRate))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (acreageRates.length === 0) {
      const catDefault = Number(opDefaults?.categoryDefaultRates?.[form.machineryCategoryId]?.acreageRate);
      const globalDefault = Number(opDefaults?.defaultAcreageRate);
      if (Number.isFinite(catDefault) && catDefault > 0) acreageRates.push(catDefault);
      else if (Number.isFinite(globalDefault) && globalDefault > 0) acreageRates.push(globalDefault);
    }
    const hourlyRates = pool
      .map((m) => Number(m.hourlyRate))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (hourlyRates.length === 0 && Number(opDefaults?.defaultHourlyRate) > 0) {
      hourlyRates.push(Number(opDefaults.defaultHourlyRate));
    }
    const dailyRates = pool
      .map((m) => Number(m.dailyRate))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (dailyRates.length === 0 && Number(opDefaults?.defaultDailyRate) > 0) {
      dailyRates.push(Number(opDefaults.defaultDailyRate));
    }

    const areaNum = Number(form.requestedArea);
    const factor =
      form.areaUnit === 'BIGHA' && Number(opDefaults?.bighaToAcreFactor) > 0
        ? Number(opDefaults.bighaToAcreFactor)
        : STANDARD_ACRE_FACTORS[form.areaUnit];
    const areaInAcres = Number.isFinite(areaNum) && areaNum > 0 && factor ? areaNum * factor : null;
    const durationHours = parseDurationHours(form.preferredStartTime, form.preferredEndTime);

    const formatRange = (min, max, suffix = '') =>
      min === max ? `${formatInr(min)}${suffix}` : `${formatInr(min)} – ${formatInr(max)}${suffix}`;

    if (areaInAcres !== null && acreageRates.length > 0) {
      const minRate = Math.min(...acreageRates);
      const maxRate = Math.max(...acreageRates);
      const minTotal = areaInAcres * minRate;
      const maxTotal = areaInAcres * maxRate;

      let secondaryText = null;
      if (durationHours && hourlyRates.length > 0) {
        const minHr = Math.min(...hourlyRates);
        const maxHr = Math.max(...hourlyRates);
        secondaryText = `Time-based reference (${durationHours.toFixed(2)} hrs): ${formatRange(
          durationHours * minHr,
          durationHours * maxHr
        )}`;
      }

      return {
        amountText: formatRange(minTotal, maxTotal),
        basisText: `Based on ${areaInAcres.toFixed(2)} acre${areaInAcres === 1 ? '' : 's'} × ${formatRange(
          minRate,
          maxRate,
          '/acre'
        )}`,
        secondaryText,
      };
    }

    if (durationHours && hourlyRates.length > 0) {
      const minHr = Math.min(...hourlyRates);
      const maxHr = Math.max(...hourlyRates);
      return {
        amountText: formatRange(durationHours * minHr, durationHours * maxHr),
        basisText: `Based on ${durationHours.toFixed(2)} hr${durationHours === 1 ? '' : 's'} × ${formatRange(
          minHr,
          maxHr,
          '/hr'
        )}`,
        secondaryText: null,
      };
    }

    if (form.areaUnit === 'BIGHA' && Number.isFinite(areaNum) && areaNum > 0 && acreageRates.length > 0) {
      const minRate = Math.min(...acreageRates);
      const maxRate = Math.max(...acreageRates);
      return {
        amountText: formatRange(minRate, maxRate, '/acre'),
        basisText: 'Bigha-to-acre conversion depends on regional factor; category acreage rate shown.',
        secondaryText: null,
      };
    }

    if (acreageRates.length > 0) {
      return {
        amountText: formatRange(Math.min(...acreageRates), Math.max(...acreageRates), '/acre'),
        basisText: 'Enter requested area to calculate rough bill estimate.',
        secondaryText: null,
      };
    }

    if (hourlyRates.length > 0) {
      return {
        amountText: formatRange(Math.min(...hourlyRates), Math.max(...hourlyRates), '/hr'),
        basisText: 'Enter preferred start and end time to calculate hourly estimate.',
        secondaryText: null,
      };
    }

    if (dailyRates.length > 0) {
      return {
        amountText: formatRange(Math.min(...dailyRates), Math.max(...dailyRates), '/day'),
        basisText: 'Category billed on daily rate.',
        secondaryText: null,
      };
    }

    return {
      amountText: 'Rate unavailable',
      basisText: 'No rental rates configured for machinery in this category.',
      secondaryText: null,
    };
  }, [
    form.machineryCategoryId,
    form.requestedArea,
    form.areaUnit,
    form.preferredStartTime,
    form.preferredEndTime,
    categories,
    machineryList,
  ]);

  async function handleCreateSubmit(e) {
    e.preventDefault();
    setFormError('');
    if (areaExceedsMax) {
      setFormError(
        `Requested area cannot exceed ${maxAllowedArea} ${form.areaUnit} (registered area of ${selectedField.fieldName}: ${selectedField.area} ${selectedField.areaUnit}).`
      );
      return;
    }
    setSubmitting(true);
    try {
      let resolvedCategoryId = form.machineryCategoryId;
      const isKnownCategory = categories.some((c) => c.id === resolvedCategoryId);
      if (!isKnownCategory && resolvedCategoryId) {
        const matchedByName = categories.find(
          (c) => c.name.toLowerCase() === String(resolvedCategoryId).trim().toLowerCase()
        );
        if (matchedByName) {
          resolvedCategoryId = matchedByName.id;
        } else if (isStaff) {
          const catRes = await createMachineryCategory({ name: String(resolvedCategoryId).trim() });
          const newCat = catRes.data?.category;
          if (newCat?.id) {
            resolvedCategoryId = newCat.id;
            setCategories((prev) => [...prev, newCat]);
          }
        } else {
          setFormError('Please select an available machinery category from the list.');
          setSubmitting(false);
          return;
        }
      }

      const startIso =
        form.preferredDate && form.preferredStartTime
          ? new Date(`${form.preferredDate}T${form.preferredStartTime}`).toISOString()
          : null;
      const endIso =
        form.preferredDate && form.preferredEndTime
          ? new Date(`${form.preferredDate}T${form.preferredEndTime}`).toISOString()
          : null;

      const payload = {
        ...(isStaff ? { farmerId: form.farmerId } : {}),
        fieldId: form.fieldId || null,
        machineryCategoryId: resolvedCategoryId,
        requestedArea: Number(form.requestedArea),
        areaUnit: form.areaUnit,
        preferredDate: form.preferredDate,
        preferredStartTime: startIso,
        preferredEndTime: endIso,
        locationDescription: form.locationDescription,
        notes: form.notes.trim() || null,
      };
      await createBooking(payload);
      setCreateOpen(false);
      setForm(INITIAL_FORM);
      setPage(1);
      await loadBookings();
    } catch (err) {
      const firstIssue = err.response?.data?.errors?.[0]?.message;
      setFormError(firstIssue || err.response?.data?.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleApprove(id) {
    try {
      await approveBooking(id);
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve booking.');
    }
  }

  async function handleRejectSubmit(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    setRejectError('');
    setRejecting(true);
    try {
      await rejectBooking(rejectTarget.id, rejectionReason);
      setRejectTarget(null);
      setRejectionReason('');
      await loadBookings();
    } catch (err) {
      setRejectError(err.response?.data?.message || 'Failed to reject booking.');
    } finally {
      setRejecting(false);
    }
  }

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await cancelBooking(cancelTarget.id);
      setCancelTarget(null);
      await loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel booking.');
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  }

  const columns = [
    { key: 'bookingNumber', header: 'Booking #' },
    ...(isStaff
      ? [
          {
            key: 'farmer',
            header: 'Farmer',
            render: (row) => (
              <div>
                <div className="font-medium">{row.farmer?.user?.name || '—'}</div>
                <div className="text-xs text-muted">{row.farmer?.village}</div>
              </div>
            ),
          },
        ]
      : []),
    {
      key: 'category',
      header: 'Equipment & Field',
      render: (row) => (
        <div>
          <div className="font-medium">{row.machineryCategory?.name || '—'}</div>
          <div className="text-xs text-muted">
            {row.field?.fieldName || row.locationDescription}
          </div>
        </div>
      ),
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
      render: (row) => (
        <div>
          <Badge variant={getBookingBadgeVariant(row.status)}>
            {row.status.replace('_', ' ')}
          </Badge>
          {row.rejectionReason && (
            <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
              {row.rejectionReason}
            </div>
          )}
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-xs">
          {isStaff && row.status === 'PENDING' && (
            <>
              <Button
                size="sm"
                variant="success"
                icon={CheckCircle2}
                onClick={() => handleApprove(row.id)}
              >
                Approve
              </Button>
              <Button
                size="sm"
                variant="danger"
                icon={XCircle}
                onClick={() => {
                  setRejectTarget(row);
                  setRejectionReason('');
                  setRejectError('');
                }}
              >
                Reject
              </Button>
            </>
          )}
          {!isStaff && row.status === 'PENDING' && (
            <Button
              size="sm"
              variant="ghost"
              icon={Ban}
              onClick={() => setCancelTarget(row)}
            >
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout
      title={isStaff ? 'Booking Requests' : 'My Bookings'}
      subtitle={`Machinery rental requests (${pagination.total || 0} total)`}
      actions={
        <Button icon={Plus} onClick={() => setCreateOpen(true)}>
          New Booking Request
        </Button>
      }
    >
      <Card>
        <div className="flex flex-wrap items-center gap-md" style={{ marginBottom: '16px' }}>
          <div style={{ flex: '1 1 240px' }}>
            <SearchInput
              placeholder="Search by booking #, farmer, or location..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
          <div style={{ flex: '0 1 180px' }}>
            <Select
              id="booking-status-filter"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              placeholder="All Statuses"
              options={BOOKING_STATUS_OPTIONS}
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
          data={bookings}
          loading={loading}
          emptyTitle="No bookings found"
          emptyDescription="Submit a machinery booking request or adjust your filters."
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setPage}
        />
      </Card>

      <Modal
        isOpen={createOpen}
        title="New Machinery Booking Request"
        onClose={() => setCreateOpen(false)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateOpen(false)} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" form="create-booking-form" loading={submitting}>
              Submit Request
            </Button>
          </>
        }
      >
        {formError && (
          <div className="auth-alert-error" role="alert">
            {formError}
          </div>
        )}
        <form id="create-booking-form" onSubmit={handleCreateSubmit} className="flex flex-col gap-md">
          {isStaff && (
            <Select
              id="bkg-farmer"
              label="Farmer"
              required
              placeholder="Select farmer..."
              value={form.farmerId}
              onChange={(e) =>
                setForm((p) => ({ ...p, farmerId: e.target.value, fieldId: '' }))
              }
              options={farmers.map((f) => ({
                value: f.id,
                label: `${f.user?.name} (${f.farmerCode})`,
              }))}
            />
          )}
          <Select
            id="bkg-field"
            label="Registered Field (optional)"
            placeholder="Select field..."
            value={form.fieldId}
            onChange={(e) => handleFieldSelect(e.target.value)}
            options={fields.map((f) => ({
              value: f.id,
              label: `${f.fieldName} (${f.area} ${f.areaUnit})`,
            }))}
          />
          <Select
            id="bkg-category"
            label="Machinery Category"
            required
            placeholder="Select equipment category..."
            value={form.machineryCategoryId}
            onChange={(e) => setForm((p) => ({ ...p, machineryCategoryId: e.target.value }))}
            options={categories.map((c) => ({ value: c.id, label: c.name }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="bkg-area"
                label="Requested Area"
                type="number"
                step="0.01"
                min="0.01"
                max={maxAllowedArea}
                required
                value={form.requestedArea}
                error={areaExceedsMax ? `Max allowed: ${maxAllowedArea} ${form.areaUnit}` : undefined}
                hint={
                  selectedField && maxAllowedArea !== undefined
                    ? `Max ${maxAllowedArea} ${form.areaUnit} (registered field area)`
                    : undefined
                }
                onChange={(e) => setForm((p) => ({ ...p, requestedArea: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Select
                id="bkg-unit"
                label="Area Unit"
                value={form.areaUnit}
                onChange={(e) => setForm((p) => ({ ...p, areaUnit: e.target.value }))}
                options={AREA_UNIT_OPTIONS}
              />
            </div>
          </div>
          <Input
            id="bkg-date"
            label="Preferred Service Date"
            type="date"
            required
            value={form.preferredDate}
            onChange={(e) => setForm((p) => ({ ...p, preferredDate: e.target.value }))}
          />
          <div className="flex gap-md">
            <div className="w-full">
              <Input
                id="bkg-start"
                label="Preferred Start Time (optional)"
                type="time"
                value={form.preferredStartTime}
                onChange={(e) => setForm((p) => ({ ...p, preferredStartTime: e.target.value }))}
              />
            </div>
            <div className="w-full">
              <Input
                id="bkg-end"
                label="Preferred End Time (optional)"
                type="time"
                value={form.preferredEndTime}
                onChange={(e) => setForm((p) => ({ ...p, preferredEndTime: e.target.value }))}
              />
            </div>
          </div>
          <Input
            id="bkg-location"
            label="Service Location"
            required
            value={form.locationDescription}
            onChange={(e) => setForm((p) => ({ ...p, locationDescription: e.target.value }))}
          />
          <Textarea
            id="bkg-notes"
            label="Notes / Requirements"
            value={form.notes}
            onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
          />
          {billEstimate && (
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface-subtle, #f8f6f9)',
              }}
            >
              <div className="flex items-center justify-between gap-sm">
                <span className="flex items-center gap-xs text-sm font-semibold">
                  <Calculator size={16} />
                  Rough Bill Estimate
                </span>
                <span
                  className="font-semibold"
                  style={{ fontSize: '1.05rem', color: 'var(--color-primary)' }}
                >
                  {billEstimate.amountText}
                </span>
              </div>
              <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                {billEstimate.basisText}
              </div>
              {billEstimate.secondaryText && (
                <div className="text-xs text-muted" style={{ marginTop: '2px' }}>
                  {billEstimate.secondaryText}
                </div>
              )}
              <div className="text-xs text-muted" style={{ marginTop: '4px' }}>
                Indicative only — final invoice depends on assigned machine and verified work.
              </div>
            </div>
          )}
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(rejectTarget)}
        title={`Reject Booking ${rejectTarget?.bookingNumber || ''}`}
        onClose={() => setRejectTarget(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRejectTarget(null)} disabled={rejecting}>
              Cancel
            </Button>
            <Button type="submit" form="reject-booking-form" variant="danger" loading={rejecting}>
              Reject Booking
            </Button>
          </>
        }
      >
        {rejectError && (
          <div className="auth-alert-error" role="alert">
            {rejectError}
          </div>
        )}
        <form id="reject-booking-form" onSubmit={handleRejectSubmit}>
          <Textarea
            id="reject-reason"
            label="Rejection Reason"
            required
            placeholder="Explain why this booking request cannot be fulfilled..."
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
          />
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Booking"
        message={`Are you sure you want to cancel booking ${cancelTarget?.bookingNumber || ''}?`}
        confirmLabel="Cancel Booking"
        variant="danger"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
}
