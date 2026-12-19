import prisma from '../../config/prisma.js';

function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function toFixedMoney(value) {
  return roundCurrency(value).toFixed(2);
}

export function resolveDateRange({ preset = 'ALL_TIME', fromDate, toDate } = {}) {
  const now = new Date();
  let start = null;
  let end = null;

  switch (preset) {
    case 'TODAY': {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    }
    case 'LAST_7_DAYS': {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    }
    case 'LAST_30_DAYS': {
      start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      break;
    }
    case 'CURRENT_MONTH': {
      start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
      break;
    }
    case 'PREVIOUS_MONTH': {
      start = new Date(now.getFullYear(), now.getMonth() - 1, 1, 0, 0, 0, 0);
      end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
      break;
    }
    case 'CUSTOM': {
      if (fromDate) start = new Date(fromDate);
      if (toDate) {
        end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
      }
      break;
    }
    case 'ALL_TIME':
    default:
      break;
  }

  return { start, end };
}

function buildDateFilter(field, { start, end }) {
  if (!start && !end) return {};
  const filter = {};
  if (start) filter.gte = start;
  if (end) filter.lte = end;
  return { [field]: filter };
}

function toMonthKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

async function getOperationalDataSnapshot(query, range) {
  const hasJobs = typeof prisma.job?.findMany === 'function';
  const hasBookings = typeof prisma.booking?.findMany === 'function';
  const hasMachinery = typeof prisma.machinery?.findMany === 'function';

  let completedJobs = 0;
  let pendingJobs = 0;
  let jobStatusBreakdown = [];

  if (hasJobs) {
    const jobWhere = {
      ...buildDateFilter('createdAt', range),
      ...(query.machineryId ? { machineryId: query.machineryId } : {}),
      ...(query.operatorId ? { operatorId: query.operatorId } : {}),
      ...(query.jobStatus ? { status: query.jobStatus } : {}),
      ...(query.village
        ? { farmer: { village: { contains: query.village, mode: 'insensitive' } } }
        : {}),
    };
    const jobs = await prisma.job.findMany({
      where: jobWhere,
      select: { status: true },
    });
    const counts = {};
    for (const j of jobs) {
      counts[j.status] = (counts[j.status] || 0) + 1;
      if (j.status === 'VERIFIED') completedJobs += 1;
      else if (j.status !== 'CANCELLED') pendingJobs += 1;
    }
    jobStatusBreakdown = Object.entries(counts).map(([status, count]) => ({ status, count }));
  }

  let totalBookings = 0;
  let bookingTrends = [];
  if (hasBookings) {
    const bookingWhere = {
      ...buildDateFilter('createdAt', range),
      ...(query.village
        ? { farmer: { village: { contains: query.village, mode: 'insensitive' } } }
        : {}),
    };
    const bookings = await prisma.booking.findMany({
      where: bookingWhere,
      select: { status: true, createdAt: true },
    });
    totalBookings = bookings.length;
    const byMonth = {};
    for (const b of bookings) {
      const m = toMonthKey(b.createdAt);
      byMonth[m] = (byMonth[m] || 0) + 1;
    }
    bookingTrends = Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([period, count]) => ({ period, bookings: count }));
  }

  let machineryCount = 0;
  if (hasMachinery) {
    machineryCount = await prisma.machinery.count({ where: { status: { not: 'INACTIVE' } } });
  } else {
    const [m1, m2, m3] = await Promise.all([
      prisma.maintenanceRecord.findMany({ distinct: ['machineryId'], select: { machineryId: true } }),
      prisma.fuelRecord.findMany({ distinct: ['machineryId'], select: { machineryId: true } }),
      prisma.invoice.findMany({
        where: { machineryId: { not: null } },
        distinct: ['machineryId'],
        select: { machineryId: true },
      }),
    ]);
    const uniqueMach = new Set([
      ...m1.map((r) => r.machineryId),
      ...m2.map((r) => r.machineryId),
      ...m3.map((r) => r.machineryId),
    ]);
    machineryCount = uniqueMach.size;
  }

  return {
    operationalModelsLinked: hasJobs && hasBookings && hasMachinery,
    completedJobs,
    pendingJobs,
    totalBookings,
    machineryCount,
    jobStatusBreakdown,
    bookingTrends,
  };
}

export async function getOwnerDashboardAnalytics(query = {}) {
  const range = resolveDateRange(query);

  const invoiceWhere = {
    status: { not: 'CANCELLED' },
    ...buildDateFilter('issuedAt', range),
    ...(query.village
      ? { farmerVillageSnapshot: { contains: query.village, mode: 'insensitive' } }
      : {}),
    ...(query.machineryId ? { machineryId: query.machineryId } : {}),
  };

  const paymentWhere = {
    ...buildDateFilter('paidAt', range),
    invoice: {
      status: { not: 'CANCELLED' },
      ...(query.village
        ? { farmerVillageSnapshot: { contains: query.village, mode: 'insensitive' } }
        : {}),
      ...(query.machineryId ? { machineryId: query.machineryId } : {}),
    },
  };

  const maintenanceWhere = {
    status: { not: 'CANCELLED' },
    ...buildDateFilter('createdAt', range),
    ...(query.machineryId ? { machineryId: query.machineryId } : {}),
  };

  const fuelWhere = {
    ...buildDateFilter('fuelDate', range),
    ...(query.machineryId ? { machineryId: query.machineryId } : {}),
  };

  const payrollWhere = {
    status: { not: 'CANCELLED' },
    ...buildDateFilter('periodEnd', range),
    ...(query.operatorId ? { operatorId: query.operatorId } : {}),
  };

  const [
    invoices,
    payments,
    maintenanceRecords,
    activeMaintenanceMachinery,
    fuelRecords,
    payrollRecords,
    subsidyApps,
    operational,
  ] = await Promise.all([
    prisma.invoice.findMany({
      where: invoiceWhere,
      select: {
        id: true,
        invoiceNumber: true,
        farmerNameSnapshot: true,
        farmerVillageSnapshot: true,
        machineryId: true,
        machineryNameSnapshot: true,
        totalAmount: true,
        paidAmount: true,
        balanceAmount: true,
        status: true,
        issuedAt: true,
        dueDate: true,
      },
    }),
    prisma.payment.findMany({
      where: paymentWhere,
      select: {
        id: true,
        amount: true,
        paymentMethod: true,
        paidAt: true,
      },
    }),
    prisma.maintenanceRecord.findMany({
      where: maintenanceWhere,
      select: {
        machineryId: true,
        machineryNameSnapshot: true,
        cost: true,
        status: true,
      },
    }),
    prisma.maintenanceRecord.findMany({
      where: { status: 'IN_PROGRESS' },
      distinct: ['machineryId'],
      select: { machineryId: true },
    }),
    prisma.fuelRecord.findMany({
      where: fuelWhere,
      select: {
        machineryId: true,
        machineryNameSnapshot: true,
        quantityLitres: true,
        totalCost: true,
      },
    }),
    prisma.payrollRecord.findMany({
      where: payrollWhere,
      select: {
        finalAmount: true,
        totalVerifiedHours: true,
        status: true,
      },
    }),
    prisma.subsidyApplication.findMany({
      where: {
        ...buildDateFilter('createdAt', range),
        ...(query.machineryId ? { machineryId: query.machineryId } : {}),
      },
      select: {
        status: true,
        appliedAmount: true,
        approvedAmount: true,
        receivedAmount: true,
      },
    }),
    getOperationalDataSnapshot(query, range),
  ]);

  const totalRevenue = roundCurrency(
    invoices.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0)
  );
  const amountCollected = roundCurrency(
    payments.reduce((sum, pay) => sum + Number(pay.amount || 0), 0)
  );
  const outstandingPayments = roundCurrency(
    invoices
      .filter((inv) => ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'].includes(inv.status))
      .reduce((sum, inv) => sum + Number(inv.balanceAmount || 0), 0)
  );

  const maintenanceExpenditure = roundCurrency(
    maintenanceRecords.reduce((sum, rec) => sum + Number(rec.cost || 0), 0)
  );
  const fuelExpenditure = roundCurrency(
    fuelRecords.reduce((sum, rec) => sum + Number(rec.totalCost || 0), 0)
  );
  const payrollExpenditure = roundCurrency(
    payrollRecords.reduce((sum, rec) => sum + Number(rec.finalAmount || 0), 0)
  );

  let subsidyReceived = 0;
  let pendingSubsidy = 0;
  for (const sub of subsidyApps) {
    if (sub.status === 'RECEIVED') {
      subsidyReceived += Number(sub.receivedAmount || 0);
    } else if (sub.status !== 'REJECTED') {
      const target = sub.approvedAmount != null ? Number(sub.approvedAmount) : Number(sub.appliedAmount);
      pendingSubsidy += Math.max(0, target - Number(sub.receivedAmount || 0));
    }
  }
  subsidyReceived = roundCurrency(subsidyReceived);
  pendingSubsidy = roundCurrency(pendingSubsidy);

  const totalOperatingExpenses = roundCurrency(
    fuelExpenditure + maintenanceExpenditure + payrollExpenditure
  );
  const estimatedContribution = roundCurrency(totalRevenue - totalOperatingExpenses);

  // Revenue & Collection monthly trends
  const trendMap = new Map();
  for (const inv of invoices) {
    const key = toMonthKey(inv.issuedAt);
    const entry = trendMap.get(key) || { period: key, invoiced: 0, collected: 0 };
    entry.invoiced = roundCurrency(entry.invoiced + Number(inv.totalAmount || 0));
    trendMap.set(key, entry);
  }
  for (const pay of payments) {
    const key = toMonthKey(pay.paidAt);
    const entry = trendMap.get(key) || { period: key, invoiced: 0, collected: 0 };
    entry.collected = roundCurrency(entry.collected + Number(pay.amount || 0));
    trendMap.set(key, entry);
  }
  const revenueTrends = Array.from(trendMap.values()).sort((a, b) =>
    a.period.localeCompare(b.period)
  );

  // Payment method breakdown
  const methodMap = new Map();
  for (const pay of payments) {
    const current = methodMap.get(pay.paymentMethod) || {
      method: pay.paymentMethod,
      count: 0,
      amount: 0,
    };
    current.count += 1;
    current.amount = roundCurrency(current.amount + Number(pay.amount || 0));
    methodMap.set(pay.paymentMethod, current);
  }
  const paymentMethodBreakdown = Array.from(methodMap.values());

  // Machinery-wise revenue & expenses
  const machMap = new Map();
  const getOrInitMach = (id, name) => {
    const key = name || id || 'Unspecified';
    if (!machMap.has(key)) {
      machMap.set(key, {
        machineryName: key,
        invoicedRevenue: 0,
        fuelCost: 0,
        maintenanceCost: 0,
        netContribution: 0,
        invoiceCount: 0,
      });
    }
    return machMap.get(key);
  };

  for (const inv of invoices) {
    const m = getOrInitMach(inv.machineryId, inv.machineryNameSnapshot);
    m.invoicedRevenue = roundCurrency(m.invoicedRevenue + Number(inv.totalAmount || 0));
    m.invoiceCount += 1;
  }
  for (const f of fuelRecords) {
    const m = getOrInitMach(f.machineryId, f.machineryNameSnapshot);
    m.fuelCost = roundCurrency(m.fuelCost + Number(f.totalCost || 0));
  }
  for (const mr of maintenanceRecords) {
    const m = getOrInitMach(mr.machineryId, mr.machineryNameSnapshot);
    m.maintenanceCost = roundCurrency(m.maintenanceCost + Number(mr.cost || 0));
  }
  const machineryPerformance = Array.from(machMap.values())
    .map((m) => ({
      ...m,
      netContribution: roundCurrency(m.invoicedRevenue - m.fuelCost - m.maintenanceCost),
    }))
    .sort((a, b) => b.invoicedRevenue - a.invoicedRevenue);

  // Village-wise demand
  const villageMap = new Map();
  for (const inv of invoices) {
    const v = inv.farmerVillageSnapshot || 'Unspecified';
    const curr = villageMap.get(v) || { village: v, invoices: 0, revenue: 0 };
    curr.invoices += 1;
    curr.revenue = roundCurrency(curr.revenue + Number(inv.totalAmount || 0));
    villageMap.set(v, curr);
  }
  const villageDemand = Array.from(villageMap.values()).sort((a, b) => b.revenue - a.revenue);

  // Outstanding dues list
  const outstandingDues = invoices
    .filter((inv) => ['ISSUED', 'PARTIALLY_PAID', 'OVERDUE'].includes(inv.status) && Number(inv.balanceAmount) > 0)
    .sort((a, b) => Number(b.balanceAmount) - Number(a.balanceAmount))
    .slice(0, 10)
    .map((inv) => ({
      id: inv.id,
      invoiceNumber: inv.invoiceNumber,
      farmerName: inv.farmerNameSnapshot,
      village: inv.farmerVillageSnapshot,
      totalAmount: toFixedMoney(inv.totalAmount),
      balanceAmount: toFixedMoney(inv.balanceAmount),
      status: inv.status,
      dueDate: inv.dueDate,
    }));

  const machinesUnderMaintenance = activeMaintenanceMachinery.length;
  const availableMachinery = Math.max(0, operational.machineryCount - machinesUnderMaintenance);
  const machineryUtilizationPct =
    operational.machineryCount > 0
      ? roundCurrency((availableMachinery / operational.machineryCount) * 100)
      : 0;

  return {
    kpis: {
      totalRevenue: toFixedMoney(totalRevenue),
      amountCollected: toFixedMoney(amountCollected),
      outstandingPayments: toFixedMoney(outstandingPayments),
      totalInvoices: invoices.length,
      completedJobs: operational.completedJobs,
      pendingJobs: operational.pendingJobs,
      totalBookings: operational.totalBookings,
      machineryCount: operational.machineryCount,
      machinesUnderMaintenance,
      machineryUtilizationPct,
      maintenanceExpenditure: toFixedMoney(maintenanceExpenditure),
      fuelExpenditure: toFixedMoney(fuelExpenditure),
      payrollExpenditure: toFixedMoney(payrollExpenditure),
      totalOperatingExpenses: toFixedMoney(totalOperatingExpenses),
      estimatedContribution: toFixedMoney(estimatedContribution),
      subsidyReceived: toFixedMoney(subsidyReceived),
      pendingSubsidy: toFixedMoney(pendingSubsidy),
    },
    expenseBreakdown: [
      { category: 'Fuel', amount: fuelExpenditure },
      { category: 'Maintenance', amount: maintenanceExpenditure },
      { category: 'Operator Payroll', amount: payrollExpenditure },
    ],
    revenueTrends,
    paymentMethodBreakdown,
    machineryPerformance,
    villageDemand,
    outstandingDues,
    jobStatusBreakdown: operational.jobStatusBreakdown,
    bookingTrends: operational.bookingTrends,
    operationalModelsLinked: operational.operationalModelsLinked,
    accountingNote:
      'Estimated Operating Contribution = Invoiced Revenue − (Fuel + Maintenance + Operator Payroll). Pending subsidy claims are excluded from revenue and received cash.',
  };
}

export async function getManagerDashboardAnalytics(query = {}) {
  const ownerData = await getOwnerDashboardAnalytics(query);
  const now = new Date();

  const [overdueMaintenance, upcomingMaintenance, recentInvoices, pendingPayrolls] =
    await Promise.all([
      prisma.maintenanceRecord.count({
        where: { status: 'SCHEDULED', scheduledDate: { lt: now } },
      }),
      prisma.maintenanceRecord.findMany({
        where: { status: { in: ['SCHEDULED', 'IN_PROGRESS'] } },
        orderBy: [{ scheduledDate: 'asc' }, { createdAt: 'asc' }],
        take: 5,
      }),
      prisma.invoice.findMany({
        where: { status: { not: 'CANCELLED' } },
        orderBy: { issuedAt: 'desc' },
        take: 5,
      }),
      prisma.payrollRecord.count({
        where: { status: 'CALCULATED' },
      }),
    ]);

  return {
    kpis: {
      totalInvoices: ownerData.kpis.totalInvoices,
      outstandingPayments: ownerData.kpis.outstandingPayments,
      machineryCount: ownerData.kpis.machineryCount,
      machinesUnderMaintenance: ownerData.kpis.machinesUnderMaintenance,
      overdueMaintenance,
      pendingPayrolls,
      completedJobs: ownerData.kpis.completedJobs,
      pendingJobs: ownerData.kpis.pendingJobs,
    },
    outstandingDues: ownerData.outstandingDues,
    upcomingMaintenance,
    recentInvoices,
  };
}
