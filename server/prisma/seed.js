import bcrypt from 'bcrypt';
import prisma from '../src/config/prisma.js';

const DEV_PASSWORD = 'Password123!';

const SEED_USERS = [
  {
    name: 'Rishabh Owner',
    email: 'owner@dhartiagri.local',
    phone: '+91 9800000001',
    role: 'OWNER',
  },
  {
    name: 'Ashwin Manager',
    email: 'manager@dhartiagri.local',
    phone: '+91 9800000002',
    role: 'MANAGER',
  },
  {
    name: 'Vikram Operator',
    email: 'operator@dhartiagri.local',
    phone: '+91 9800000003',
    role: 'OPERATOR',
  },
  {
    name: 'Ramesh Farmer',
    email: 'farmer@dhartiagri.local',
    phone: '+91 9800000004',
    role: 'FARMER',
  },
  {
    name: 'Suresh Mechanic',
    email: 'mechanic@dhartiagri.local',
    phone: '+91 9800000005',
    role: 'MECHANIC',
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 10);

  for (const userData of SEED_USERS) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: {
        name: userData.name,
        phone: userData.phone,
        role: userData.role,
        isActive: true,
        passwordHash,
      },
      create: {
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        role: userData.role,
        isActive: true,
        passwordHash,
      },
    });

    if (user.role === 'OPERATOR') {
      await prisma.operatorProfile.upsert({
        where: { userId: user.id },
        update: {
          employeeCode: 'OP-001',
          hourlyWage: 250.0,
          isAvailable: true,
        },
        create: {
          userId: user.id,
          employeeCode: 'OP-001',
          hourlyWage: 250.0,
          isAvailable: true,
        },
      });
    }
  }

  const managerUser = await prisma.user.findUnique({
    where: { email: 'manager@dhartiagri.local' },
  });
  const farmerUser = await prisma.user.findUnique({
    where: { email: 'farmer@dhartiagri.local' },
  });

  if (managerUser && farmerUser) {
    const sampleInvoices = [
      {
        invoiceNumber: 'INV-2026-9001',
        jobId: 'seed-job-9001',
        jobNumberSnapshot: 'JOB-2026-9001',
        machineryNameSnapshot: 'John Deere 5050D Tractor',
        completedAreaSnapshot: '3.50',
        areaUnitSnapshot: 'ACRE',
        subtotal: '5250.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '5250.00',
        paidAmount: '5250.00',
        balanceAmount: '0.00',
        status: 'PAID',
        dueDate: new Date('2026-12-30T00:00:00.000Z'),
        notes: 'Ploughing and rotavator service - settled in two installments.',
        item: {
          description: 'John Deere 5050D Tractor — Field Service (JOB-2026-9001)',
          quantity: '3.50',
          unit: 'ACRE',
          unitRate: '1500.00',
          total: '5250.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9002',
        jobId: 'seed-job-9002',
        jobNumberSnapshot: 'JOB-2026-9002',
        machineryNameSnapshot: 'Mahindra 575 DI + Seed Drill',
        completedAreaSnapshot: '4.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '4800.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '4800.00',
        paidAmount: '2000.00',
        balanceAmount: '2800.00',
        status: 'PARTIALLY_PAID',
        dueDate: new Date('2026-12-28T00:00:00.000Z'),
        notes: 'Seed drilling work - partial payment received.',
        item: {
          description: 'Mahindra 575 DI + Seed Drill — Field Service (JOB-2026-9002)',
          quantity: '4.00',
          unit: 'ACRE',
          unitRate: '1200.00',
          total: '4800.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9003',
        jobId: 'seed-job-9003',
        jobNumberSnapshot: 'JOB-2026-9003',
        machineryNameSnapshot: 'Swaraj 744 FE Harvester',
        completedAreaSnapshot: '2.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '3600.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '3600.00',
        paidAmount: '0.00',
        balanceAmount: '3600.00',
        status: 'ISSUED',
        dueDate: new Date('2026-12-31T00:00:00.000Z'),
        notes: 'Awaiting farmer payment.',
        item: {
          description: 'Swaraj 744 FE Harvester — Field Service (JOB-2026-9003)',
          quantity: '2.00',
          unit: 'ACRE',
          unitRate: '1800.00',
          total: '3600.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9004',
        jobId: 'seed-job-9004',
        jobNumberSnapshot: 'JOB-2026-9004',
        machineryNameSnapshot: 'Sonalika DI 745 Rotavator',
        completedAreaSnapshot: '2.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '2400.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '2400.00',
        paidAmount: '0.00',
        balanceAmount: '2400.00',
        status: 'OVERDUE',
        dueDate: new Date('2026-12-10T00:00:00.000Z'),
        notes: 'Overdue invoice for testing follow-up collections.',
        item: {
          description: 'Sonalika DI 745 Rotavator — Field Service (JOB-2026-9004)',
          quantity: '2.00',
          unit: 'ACRE',
          unitRate: '1200.00',
          total: '2400.00',
        },
      },
    ];

    const seededInvoices = {};
    for (const inv of sampleInvoices) {
      const existing = await prisma.invoice.findUnique({
        where: { invoiceNumber: inv.invoiceNumber },
      });

      if (!existing) {
        const created = await prisma.invoice.create({
          data: {
            invoiceNumber: inv.invoiceNumber,
            jobId: inv.jobId,
            farmerId: farmerUser.id,
            farmerUserId: farmerUser.id,
            farmerNameSnapshot: farmerUser.name,
            farmerPhoneSnapshot: farmerUser.phone,
            farmerVillageSnapshot: 'Anandpur',
            jobNumberSnapshot: inv.jobNumberSnapshot,
            machineryNameSnapshot: inv.machineryNameSnapshot,
            completedAreaSnapshot: inv.completedAreaSnapshot,
            areaUnitSnapshot: inv.areaUnitSnapshot,
            subtotal: inv.subtotal,
            discount: inv.discount,
            taxRate: inv.taxRate,
            taxAmount: inv.taxAmount,
            totalAmount: inv.totalAmount,
            paidAmount: inv.paidAmount,
            balanceAmount: inv.balanceAmount,
            status: inv.status,
            dueDate: inv.dueDate,
            notes: inv.notes,
            createdById: managerUser.id,
            items: {
              create: [inv.item],
            },
          },
        });
        seededInvoices[inv.invoiceNumber] = created;
      } else {
        seededInvoices[inv.invoiceNumber] = existing;
      }
    }

    const samplePayments = [
      {
        paymentNumber: 'PAY-2026-9001',
        invoiceId: seededInvoices['INV-2026-9001'].id,
        amount: '3000.00',
        paymentMethod: 'UPI',
        paymentReference: 'UPI-SEED-9001',
        notes: 'First installment via UPI',
      },
      {
        paymentNumber: 'PAY-2026-9002',
        invoiceId: seededInvoices['INV-2026-9001'].id,
        amount: '2250.00',
        paymentMethod: 'CASH',
        paymentReference: null,
        notes: 'Final cash settlement',
      },
      {
        paymentNumber: 'PAY-2026-9003',
        invoiceId: seededInvoices['INV-2026-9002'].id,
        amount: '2000.00',
        paymentMethod: 'BANK_TRANSFER',
        paymentReference: 'NEFT-SEED-9003',
        notes: 'Advance bank transfer',
      },
    ];

    for (const pay of samplePayments) {
      await prisma.payment.upsert({
        where: { paymentNumber: pay.paymentNumber },
        update: {},
        create: {
          ...pay,
          recordedById: managerUser.id,
        },
      });
    }
  }

  const mechanicUser = await prisma.user.findUnique({
    where: { email: 'mechanic@dhartiagri.local' },
  });

  if (managerUser && mechanicUser) {
    const sampleMaintenance = [
      {
        id: '00000000-0000-4000-8000-000000009001',
        machineryId: 'seed-mach-9001',
        machineryNameSnapshot: 'John Deere 5050D Tractor',
        machineCodeSnapshot: 'TR-9001',
        maintenanceType: 'BREAKDOWN',
        description: 'Hydraulic pump seal leak repair',
        scheduledDate: new Date('2026-12-19T09:00:00.000Z'),
        startedAt: new Date('2026-12-19T09:30:00.000Z'),
        status: 'IN_PROGRESS',
        serviceProvider: 'Kisan Agro Workshop',
        assignedMechanicId: mechanicUser.id,
        createdById: managerUser.id,
        notes: 'Machine unavailable for allocation until hydraulic pressure test passes.',
      },
      {
        id: '00000000-0000-4000-8000-000000009002',
        machineryId: 'seed-mach-9002',
        machineryNameSnapshot: 'Mahindra 575 DI',
        machineCodeSnapshot: 'TR-9002',
        maintenanceType: 'ROUTINE_SERVICE',
        description: '500-hour clutch and brake inspection (Overdue)',
        scheduledDate: new Date('2026-12-15T10:00:00.000Z'),
        status: 'SCHEDULED',
        serviceProvider: 'In-House Bay 1',
        assignedMechanicId: mechanicUser.id,
        createdById: managerUser.id,
      },
      {
        id: '00000000-0000-4000-8000-000000009003',
        machineryId: 'seed-mach-9003',
        machineryNameSnapshot: 'Swaraj 744 FE Harvester',
        machineCodeSnapshot: 'HV-9003',
        maintenanceType: 'INSPECTION',
        description: 'Pre-harvest cutter bar alignment check',
        scheduledDate: new Date('2026-12-26T08:00:00.000Z'),
        status: 'SCHEDULED',
        serviceProvider: 'In-House Bay 2',
        assignedMechanicId: mechanicUser.id,
        createdById: managerUser.id,
      },
      {
        id: '00000000-0000-4000-8000-000000009004',
        machineryId: 'seed-mach-9001',
        machineryNameSnapshot: 'John Deere 5050D Tractor',
        machineCodeSnapshot: 'TR-9001',
        maintenanceType: 'OIL_CHANGE',
        description: 'Engine oil & primary fuel filter replacement',
        scheduledDate: new Date('2026-11-20T09:00:00.000Z'),
        startedAt: new Date('2026-11-20T09:15:00.000Z'),
        completedAt: new Date('2026-11-20T12:00:00.000Z'),
        nextServiceDate: new Date('2027-02-20T00:00:00.000Z'),
        cost: '3250.00',
        partsReplaced: '15W40 Engine Oil (8L), Oil Filter, Fuel Filter',
        serviceProvider: 'Kisan Agro Workshop',
        performedBy: mechanicUser.name,
        status: 'COMPLETED',
        assignedMechanicId: mechanicUser.id,
        createdById: managerUser.id,
      },
    ];

    for (const rec of sampleMaintenance) {
      await prisma.maintenanceRecord.upsert({
        where: { id: rec.id },
        update: {},
        create: rec,
      });
    }
  }

  const operatorUser = await prisma.user.findUnique({
    where: { email: 'operator@dhartiagri.local' },
    include: { operatorProfile: true },
  });

  if (managerUser && operatorUser) {
    const sampleFuel = [
      {
        id: '00000000-0000-4000-8000-000000009101',
        machineryId: 'seed-mach-9001',
        machineryNameSnapshot: 'John Deere 5050D Tractor',
        machineCodeSnapshot: 'TR-9001',
        jobId: 'seed-job-9001',
        jobNumberSnapshot: 'JOB-2026-9001',
        quantityLitres: '45.00',
        pricePerLitre: '94.00',
        totalCost: '4230.00',
        fuelDate: new Date('2026-12-16T08:30:00.000Z'),
        supplier: 'IndianOil Highway Pump',
        meterReading: '1245.50',
        recordedById: operatorUser.id,
        notes: 'Full tank before ploughing job.',
      },
      {
        id: '00000000-0000-4000-8000-000000009102',
        machineryId: 'seed-mach-9002',
        machineryNameSnapshot: 'Mahindra 575 DI',
        machineCodeSnapshot: 'TR-9002',
        jobId: 'seed-job-9002',
        jobNumberSnapshot: 'JOB-2026-9002',
        quantityLitres: '30.00',
        pricePerLitre: '94.50',
        totalCost: '2835.00',
        fuelDate: new Date('2026-12-17T11:00:00.000Z'),
        supplier: 'HPCL Kisan Seva Kendra',
        meterReading: '890.00',
        recordedById: managerUser.id,
        notes: 'Diesel top-up for seed drill run.',
      },
      {
        id: '00000000-0000-4000-8000-000000009103',
        machineryId: 'seed-mach-9003',
        machineryNameSnapshot: 'Swaraj 744 FE Harvester',
        machineCodeSnapshot: 'HV-9003',
        quantityLitres: '60.00',
        pricePerLitre: '95.00',
        totalCost: '5700.00',
        fuelDate: new Date('2026-12-18T07:45:00.000Z'),
        supplier: 'Bharat Petroleum Station',
        recordedById: operatorUser.id,
        notes: 'Harvester bulk diesel purchase.',
      },
    ];

    for (const fuel of sampleFuel) {
      await prisma.fuelRecord.upsert({
        where: { id: fuel.id },
        update: {},
        create: fuel,
      });
    }

    if (operatorUser.operatorProfile) {
      const samplePayrolls = [
        {
          payrollNumber: 'PAYROLL-2026-9001',
          operatorId: operatorUser.operatorProfile.id,
          periodStart: new Date('2026-11-16T00:00:00.000Z'),
          periodEnd: new Date('2026-11-30T23:59:59.000Z'),
          totalVerifiedHours: '18.00',
          hourlyRateSnapshot: '250.00',
          grossAmount: '4500.00',
          adjustments: '0.00',
          finalAmount: '4500.00',
          status: 'PAID',
          approvedById: managerUser.id,
          approvedAt: new Date('2026-12-01T10:00:00.000Z'),
          paidAt: new Date('2026-12-02T14:00:00.000Z'),
          paymentReference: 'NEFT-PAYROLL-9001',
          createdById: managerUser.id,
          notes: 'November second-half verified hours payout.',
          items: [
            {
              jobId: 'seed-payroll-job-9001',
              jobNumberSnapshot: 'JOB-2026-9001',
              workDate: new Date('2026-11-22T12:00:00.000Z'),
              verifiedHours: '10.00',
              hourlyRateSnapshot: '250.00',
              amount: '2500.00',
            },
            {
              jobId: 'seed-payroll-job-9002',
              jobNumberSnapshot: 'JOB-2026-9002',
              workDate: new Date('2026-11-28T16:00:00.000Z'),
              verifiedHours: '8.00',
              hourlyRateSnapshot: '250.00',
              amount: '2000.00',
            },
          ],
        },
        {
          payrollNumber: 'PAYROLL-2026-9002',
          operatorId: operatorUser.operatorProfile.id,
          periodStart: new Date('2026-12-01T00:00:00.000Z'),
          periodEnd: new Date('2026-12-15T23:59:59.000Z'),
          totalVerifiedHours: '12.00',
          hourlyRateSnapshot: '250.00',
          grossAmount: '3000.00',
          adjustments: '200.00',
          adjustmentReason: 'Inter-village travel allowance',
          finalAmount: '3200.00',
          status: 'CALCULATED',
          createdById: managerUser.id,
          notes: 'Awaiting manager approval and payout.',
          items: [
            {
              jobId: 'seed-payroll-job-9003',
              jobNumberSnapshot: 'JOB-2026-9003',
              workDate: new Date('2026-12-10T15:00:00.000Z'),
              verifiedHours: '12.00',
              hourlyRateSnapshot: '250.00',
              amount: '3000.00',
            },
          ],
        },
      ];

      for (const pr of samplePayrolls) {
        const existing = await prisma.payrollRecord.findUnique({
          where: { payrollNumber: pr.payrollNumber },
        });
        if (!existing) {
          const { items, ...payrollData } = pr;
          await prisma.payrollRecord.create({
            data: {
              ...payrollData,
              items: { create: items },
            },
          });
        }
      }
    }
  }

  const ownerUser = await prisma.user.findUnique({
    where: { email: 'owner@dhartiagri.local' },
  });

  if (ownerUser) {
    const sampleSubsidies = [
      {
        applicationNumber: 'SUB-2026-9001',
        externalReference: 'SMAM-TN-2026-4410',
        machineryId: 'seed-mach-9001',
        machineryNameSnapshot: 'John Deere 5050D Tractor',
        schemeName: 'Sub-Mission on Agricultural Mechanization (SMAM)',
        eligibleCost: '850000.00',
        subsidyPercentage: '40.00',
        appliedAmount: '340000.00',
        approvedAmount: '320000.00',
        receivedAmount: '320000.00',
        applicationDate: new Date('2026-10-05T00:00:00.000Z'),
        approvalDate: new Date('2026-11-01T00:00:00.000Z'),
        receivedDate: new Date('2026-11-20T00:00:00.000Z'),
        status: 'RECEIVED',
        documents: [],
        remarks: 'Sanctioned and credited to business bank account.',
        createdById: ownerUser.id,
      },
      {
        applicationNumber: 'SUB-2026-9002',
        externalReference: 'CHC-AGRI-2026-8821',
        machineryId: 'seed-mach-9003',
        machineryNameSnapshot: 'Swaraj 744 FE Harvester',
        schemeName: 'State Custom Hiring Center (CHC) Machinery Grant',
        eligibleCost: '1200000.00',
        subsidyPercentage: '40.00',
        appliedAmount: '480000.00',
        approvedAmount: '450000.00',
        receivedAmount: '0.00',
        applicationDate: new Date('2026-11-12T00:00:00.000Z'),
        approvalDate: new Date('2026-12-10T00:00:00.000Z'),
        status: 'APPROVED',
        documents: [],
        remarks: 'Approved by district agriculture office; awaiting disbursement.',
        createdById: ownerUser.id,
      },
      {
        applicationNumber: 'SUB-2026-9003',
        externalReference: 'AGRI-MECH-2026-9104',
        machineryId: 'seed-mach-9002',
        machineryNameSnapshot: 'Mahindra 575 DI',
        schemeName: 'District Farm Mechanization Support Scheme',
        eligibleCost: '700000.00',
        subsidyPercentage: '35.00',
        appliedAmount: '245000.00',
        approvedAmount: null,
        receivedAmount: '0.00',
        applicationDate: new Date('2026-12-08T00:00:00.000Z'),
        status: 'UNDER_REVIEW',
        documents: [],
        remarks: 'Verification inspection pending.',
        createdById: managerUser?.id || ownerUser.id,
      },
    ];

    for (const sub of sampleSubsidies) {
      await prisma.subsidyApplication.upsert({
        where: { applicationNumber: sub.applicationNumber },
        update: {},
        create: sub,
      });
    }
  }

  console.log(
    'Seeded 5 development role accounts, 4 invoices, 3 payments, 4 maintenance, 3 fuel, 2 payroll, and 3 subsidy records successfully.'
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
