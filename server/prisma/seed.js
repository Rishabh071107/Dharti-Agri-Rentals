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

  console.log('Seeded 5 development role accounts, 4 sample invoices, and 3 sample payments successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
