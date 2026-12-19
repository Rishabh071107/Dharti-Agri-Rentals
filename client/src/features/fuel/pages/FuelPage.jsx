import { useCallback, useEffect, useState } from 'react';
import { Droplets, Fuel, IndianRupee, PlusCircle, Receipt } from 'lucide-react';
import DashboardLayout from '../../../components/layout/DashboardLayout';
import {
  Button,
  Card,
  Input,
  Pagination,
  SearchInput,
  Table,
} from '../../../components/ui';
import { formatCurrency, formatDate } from '../../invoices/invoiceUtils';
import { getFuelRecords, getFuelSummary } from '../fuelApi';
import AddFuelModal from '../components/AddFuelModal';

export default function FuelPage() {
  const [activeTab, setActiveTab] = useState('history');
  const [records, setRecords] = useState([]);
  const [summary, setSummary] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [filters, setFilters] = useState({
    search: '',
    machineryId: '',
    fromDate: '',
    toDate: '',
    page: 1,
    limit: 10,
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [recordsRes, summaryRes] = await Promise.all([
        getFuelRecords(filters),
        getFuelSummary({
          machineryId: filters.machineryId,
          fromDate: filters.fromDate,
          toDate: filters.toDate,
        }),
      ]);
      setRecords(recordsRes.data || []);
      setPagination(recordsRes.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
      setSummary(summaryRes.data || null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load fuel records');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const historyColumns = [
    {
      key: 'fuelDate',
      header: 'Date',
      render: (row) => formatDate(row.fuelDate),
    },
    {
      key: 'machineryNameSnapshot',
      header: 'Machinery',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.machineryNameSnapshot}</div>
          <div className="text-xs text-muted">{row.machineCodeSnapshot || row.machineryId}</div>
        </div>
      ),
    },
    {
      key: 'quantityLitres',
      header: 'Quantity',
      render: (row) => `${row.quantityLitres} L`,
    },
    {
      key: 'pricePerLitre',
      header: 'Rate / L',
      render: (row) => formatCurrency(row.pricePerLitre),
    },
    {
      key: 'totalCost',
      header: 'Total Cost',
      render: (row) => <span className="font-semibold">{formatCurrency(row.totalCost)}</span>,
    },
    {
      key: 'supplier',
      header: 'Supplier / Job',
      render: (row) => (
        <div>
          <div>{row.supplier || '—'}</div>
          {row.jobNumberSnapshot && (
            <div className="text-xs text-muted">Job: {row.jobNumberSnapshot}</div>
          )}
        </div>
      ),
    },
    {
      key: 'recordedBy',
      header: 'Recorded By',
      render: (row) => row.recordedBy?.name || '—',
    },
  ];

  const machineryColumns = [
    {
      key: 'machineryName',
      header: 'Machinery',
      render: (row) => (
        <div>
          <div className="font-semibold">{row.machineryName}</div>
          <div className="text-xs text-muted">{row.machineCode || row.machineryId}</div>
        </div>
      ),
    },
    {
      key: 'entries',
      header: 'Refuel Entries',
    },
    {
      key: 'totalLitres',
      header: 'Total Litres',
      render: (row) => `${row.totalLitres} L`,
    },
    {
      key: 'totalCost',
      header: 'Total Fuel Cost',
      render: (row) => <span className="font-semibold">{formatCurrency(row.totalCost)}</span>,
    },
  ];

  return (
    <DashboardLayout
      title="Fuel Management"
      subtitle="Track diesel & fuel purchases, machinery-wise fuel expenditure, and job-linked fuel usage"
      actions={
        <Button onClick={() => setIsAddOpen(true)}>
          <PlusCircle size={16} /> Add Fuel Record
        </Button>
      }
    >
      {error && <div className="alert alert--danger">{error}</div>}
      {successMessage && <div className="alert alert--success">{successMessage}</div>}

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-card__label">
            <IndianRupee size={15} /> Total Fuel Cost
          </div>
          <div className="kpi-card__value">{formatCurrency(summary?.totalCost ?? 0)}</div>
          <div className="kpi-card__sub">Backend-verified expenditure</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Droplets size={15} /> Total Litres
          </div>
          <div className="kpi-card__value">{summary?.totalLitres ?? '0.00'} L</div>
          <div className="kpi-card__sub">Across filtered records</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Fuel size={15} /> Average Rate / Litre
          </div>
          <div className="kpi-card__value">
            {formatCurrency(summary?.averagePricePerLitre ?? 0)}
          </div>
          <div className="kpi-card__sub">Recorded purchase average</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-card__label">
            <Receipt size={15} /> Fuel Entries
          </div>
          <div className="kpi-card__value">{summary?.totalEntries ?? 0}</div>
          <div className="kpi-card__sub">Auditable fuel logs</div>
        </div>
      </div>

      <div className="flex gap-sm" style={{ marginBottom: 'var(--space-md)' }}>
        <Button
          variant={activeTab === 'history' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('history')}
        >
          Fuel History ({pagination.total})
        </Button>
        <Button
          variant={activeTab === 'machinery' ? 'primary' : 'secondary'}
          size="sm"
          onClick={() => setActiveTab('machinery')}
        >
          Machinery-wise Cost Report ({summary?.byMachinery?.length ?? 0})
        </Button>
      </div>

      <Card title={activeTab === 'history' ? 'Fuel Purchase & Usage History' : 'Machinery-wise Fuel Expenditure'}>
        <div className="filter-bar">
          <SearchInput
            value={filters.search}
            onChange={(val) => setFilters((prev) => ({ ...prev, search: val, page: 1 }))}
            placeholder="Search machine, code, supplier, or job..."
          />
          <Input
            placeholder="Filter Machinery ID"
            value={filters.machineryId}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, machineryId: e.target.value, page: 1 }))
            }
          />
          <Input
            type="date"
            value={filters.fromDate}
            onChange={(e) => setFilters((prev) => ({ ...prev, fromDate: e.target.value, page: 1 }))}
            aria-label="From date"
          />
          <Input
            type="date"
            value={filters.toDate}
            onChange={(e) => setFilters((prev) => ({ ...prev, toDate: e.target.value, page: 1 }))}
            aria-label="To date"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setFilters({
                search: '',
                machineryId: '',
                fromDate: '',
                toDate: '',
                page: 1,
                limit: 10,
              })
            }
          >
            Reset
          </Button>
        </div>

        {activeTab === 'history' ? (
          <>
            <Table
              columns={historyColumns}
              data={records}
              loading={loading}
              emptyTitle="No fuel records found"
              emptyDescription="Record a fuel purchase or adjust your machine/date filters."
            />
            <Pagination
              page={pagination.page}
              totalPages={pagination.totalPages}
              onPageChange={(nextPage) => setFilters((prev) => ({ ...prev, page: nextPage }))}
            />
          </>
        ) : (
          <Table
            columns={machineryColumns}
            data={summary?.byMachinery || []}
            loading={loading}
            emptyTitle="No machinery fuel data"
            emptyDescription="Machinery fuel cost totals will appear once fuel records are added."
          />
        )}
      </Card>

      <AddFuelModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onCreated={(created) => {
          setSuccessMessage(
            `Recorded ${created.quantityLitres} L (${formatCurrency(created.totalCost)}) for ${created.machineryNameSnapshot}.`
          );
          loadData();
        }}
      />
    </DashboardLayout>
  );
}
