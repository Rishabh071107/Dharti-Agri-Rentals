import bcrypt from 'bcrypt';
import prisma from '../src/config/prisma.js';

const DEV_PASSWORD = 'Password123!';

const STAFF_USERS = [
  { name: 'Rishabh Owner', email: 'owner@dhartiagri.local', phone: '+91 9800000001', role: 'OWNER' },
  { name: 'Ashwin Manager', email: 'manager@dhartiagri.local', phone: '+91 9800000002', role: 'MANAGER' },
  { name: 'Suresh Mechanic', email: 'mechanic@dhartiagri.local', phone: '+91 9800000005', role: 'MECHANIC' },
];

const OPERATOR_DEFS = [
  { name: 'Vikram Operator', email: 'operator@dhartiagri.local', phone: '+91 9800000003', employeeCode: 'OP-001', hourlyWage: 250 },
  { name: 'Rajesh Operator', email: 'operator2@dhartiagri.local', phone: '+91 9800000006', employeeCode: 'OP-002', hourlyWage: 275 },
  { name: 'Mahesh Operator', email: 'operator3@dhartiagri.local', phone: '+91 9800000011', employeeCode: 'OP-003', hourlyWage: 260 },
  { name: 'Dinesh Operator', email: 'operator4@dhartiagri.local', phone: '+91 9800000012', employeeCode: 'OP-004', hourlyWage: 240 },
];

const FARMER_CONFIGS = [
  {
    name: 'Ramesh Farmer',
    email: 'farmer@dhartiagri.local',
    phone: '+91 9800000004',
    farmerCode: 'FRM-SEED01',
    address: '12 Main Road, Near Panchayat Bhawan',
    village: 'Kharifpur',
    district: 'Indore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'North Canal Plot', area: 5.5, areaUnit: 'ACRE', village: 'Kharifpur', locationDescription: 'Adjacent to main irrigation canal, east gate' },
      { fieldName: 'South Orchard Plot', area: 2.0, areaUnit: 'HECTARE', village: 'Kharifpur', locationDescription: 'Behind village warehouse' },
    ],
  },
  {
    name: 'Sita Devi',
    email: 'sita.farmer@dhartiagri.local',
    phone: '+91 9800000007',
    farmerCode: 'FRM-SEED02',
    address: '45 Temple Lane',
    village: 'Devgarh',
    district: 'Ujjain',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Riverbank Wheat Field', area: 4.0, areaUnit: 'ACRE', village: 'Devgarh', locationDescription: 'Near Kshipra tributary bridge' },
    ],
  },
  {
    name: 'Mohan Yadav',
    email: 'mohan.farmer@dhartiagri.local',
    phone: '+91 9800000008',
    farmerCode: 'FRM-SEED03',
    address: '8 Station Road',
    village: 'Sonpur',
    district: 'Dewas',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'West Soybean Block', area: 6.0, areaUnit: 'BIGHA', village: 'Sonpur', locationDescription: 'Opposite cooperative society' },
    ],
  },
  {
    name: 'Harish Patel',
    email: 'harish.farmer@dhartiagri.local',
    phone: '+91 9811100001',
    farmerCode: 'FRM-SEED04',
    address: '21 Patel Nagar',
    village: 'Nandgaon',
    district: 'Indore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Nandgaon Gram Plot', area: 7.25, areaUnit: 'ACRE', village: 'Nandgaon', locationDescription: 'West highway culvert' },
      { fieldName: 'Borewell Patch', area: 150, areaUnit: 'CENT', village: 'Nandgaon', locationDescription: 'Near community borewell' },
    ],
  },
  {
    name: 'Kamla Bai',
    email: 'kamla.farmer@dhartiagri.local',
    phone: '+91 9811100002',
    farmerCode: 'FRM-SEED05',
    address: '3 School Chowk',
    village: 'Pipariya',
    district: 'Sehore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Pipariya Ridge', area: 3.5, areaUnit: 'HECTARE', village: 'Pipariya', locationDescription: 'Upper ridge road' },
    ],
  },
  {
    name: 'Balram Singh',
    email: 'balram.farmer@dhartiagri.local',
    phone: '+91 9811100003',
    farmerCode: 'FRM-SEED06',
    address: '19 Kisan Gali',
    village: 'Kharifpur',
    district: 'Indore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'East Sugarcane Strip', area: 8.0, areaUnit: 'ACRE', village: 'Kharifpur', locationDescription: 'East boundary road' },
    ],
  },
  {
    name: 'Geeta Sharma',
    email: 'geeta.farmer@dhartiagri.local',
    phone: '+91 9811100004',
    farmerCode: 'FRM-SEED07',
    address: '77 Mandi Marg',
    village: 'Devgarh',
    district: 'Ujjain',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Mandi Backside Plot', area: 4.5, areaUnit: 'BIGHA', village: 'Devgarh', locationDescription: 'Behind grain mandi' },
    ],
  },
  {
    name: 'Prakash Chouhan',
    email: 'prakash.farmer@dhartiagri.local',
    phone: '+91 9811100005',
    farmerCode: 'FRM-SEED08',
    address: '54 Lake View',
    village: 'Sonpur',
    district: 'Dewas',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Tank Bed Field', area: 6.0, areaUnit: 'ACRE', village: 'Sonpur', locationDescription: 'South of village pond' },
    ],
  },
  {
    name: 'Lakshmi Verma',
    email: 'lakshmi.farmer@dhartiagri.local',
    phone: '+91 9811100006',
    farmerCode: 'FRM-SEED09',
    address: '11 Bazar Road',
    village: 'Pipariya',
    district: 'Sehore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Greenhouse Nursery', area: 4500, areaUnit: 'SQ_METER', village: 'Pipariya', locationDescription: 'Near highway toll' },
    ],
  },
  {
    name: 'Omprakash Tiwari',
    email: 'omprakash.farmer@dhartiagri.local',
    phone: '+91 9811100007',
    farmerCode: 'FRM-SEED10',
    address: '62 Hanuman Mandir',
    village: 'Nandgaon',
    district: 'Indore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Temple Meadow', area: 5.0, areaUnit: 'ACRE', village: 'Nandgaon', locationDescription: 'Behind Hanuman temple' },
    ],
  },
  {
    name: 'Sunita Rathore',
    email: 'sunita.farmer@dhartiagri.local',
    phone: '+91 9811100008',
    farmerCode: 'FRM-SEED11',
    address: '9 River Road',
    village: 'Devgarh',
    district: 'Ujjain',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Devgarh Lower Terrace', area: 3.2, areaUnit: 'ACRE', village: 'Devgarh', locationDescription: 'Lower river terrace' },
    ],
  },
  {
    name: 'Gopal Solanki',
    email: 'gopal.farmer@dhartiagri.local',
    phone: '+91 9811100009',
    farmerCode: 'FRM-SEED12',
    address: '30 Old Mill Road',
    village: 'Kharifpur',
    district: 'Indore',
    state: 'Madhya Pradesh',
    fields: [
      { fieldName: 'Mill Corner Plot', area: 9.0, areaUnit: 'ACRE', village: 'Kharifpur', locationDescription: 'Opposite old cotton mill' },
    ],
  },
];

async function main() {
  const passwordHash = await bcrypt.hash(DEV_PASSWORD, 10);
  const usersByEmail = {};

  for (const userData of STAFF_USERS) {
    const user = await prisma.user.upsert({
      where: { email: userData.email },
      update: { name: userData.name, phone: userData.phone, role: userData.role, isActive: true, passwordHash },
      create: { ...userData, isActive: true, passwordHash },
    });
    usersByEmail[user.email] = user;
  }

  const operatorsByCode = {};
  for (const op of OPERATOR_DEFS) {
    const user = await prisma.user.upsert({
      where: { email: op.email },
      update: { name: op.name, phone: op.phone, role: 'OPERATOR', isActive: true, passwordHash },
      create: { name: op.name, email: op.email, phone: op.phone, role: 'OPERATOR', isActive: true, passwordHash },
    });
    usersByEmail[user.email] = user;

    const opProfile = await prisma.operatorProfile.upsert({
      where: { userId: user.id },
      update: { employeeCode: op.employeeCode, hourlyWage: op.hourlyWage, isAvailable: true },
      create: { userId: user.id, employeeCode: op.employeeCode, hourlyWage: op.hourlyWage, isAvailable: true },
    });
    operatorsByCode[op.employeeCode] = opProfile;
  }

  const farmerProfiles = {};
  const farmerFirstField = {};

  for (const cfg of FARMER_CONFIGS) {
    const user = await prisma.user.upsert({
      where: { email: cfg.email },
      update: { name: cfg.name, phone: cfg.phone, role: 'FARMER', isActive: true, passwordHash },
      create: { name: cfg.name, email: cfg.email, phone: cfg.phone, role: 'FARMER', isActive: true, passwordHash },
    });
    usersByEmail[user.email] = user;

    const profile = await prisma.farmerProfile.upsert({
      where: { userId: user.id },
      update: { address: cfg.address, village: cfg.village, district: cfg.district, state: cfg.state, isActive: true },
      create: {
        userId: user.id,
        farmerCode: cfg.farmerCode,
        address: cfg.address,
        village: cfg.village,
        district: cfg.district,
        state: cfg.state,
        preferredLanguage: 'en',
        isActive: true,
      },
    });
    farmerProfiles[cfg.email] = profile;

    const existingFields = await prisma.farmerField.findMany({ where: { farmerId: profile.id } });
    if (existingFields.length === 0) {
      for (const f of cfg.fields) {
        await prisma.farmerField.create({ data: { farmerId: profile.id, ...f, isActive: true } });
      }
    }
    const allFields = await prisma.farmerField.findMany({
      where: { farmerId: profile.id, isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    if (allFields[0]) farmerFirstField[cfg.email] = allFields[0];
  }

  const categoryDefs = [
    { name: 'Tractor', description: 'Heavy-duty agricultural tractors' },
    { name: 'Rotavator', description: 'Rotary tillers for soil preparation' },
    { name: 'Seed Drill', description: 'Precision seed sowing equipment' },
    { name: 'Combine Harvester', description: 'Multi-crop harvesting machinery' },
    { name: 'Straw Reaper', description: 'Post-harvest straw collection equipment' },
    { name: 'Battery Sprayer', description: 'Crop spraying equipment' },
    { name: 'Water Pump', description: 'Irrigation pumping units' },
  ];

  const categoryMap = {};
  for (const cat of categoryDefs) {
    const saved = await prisma.machineryCategory.upsert({
      where: { name: cat.name },
      update: { description: cat.description, isActive: true },
      create: { name: cat.name, description: cat.description, isActive: true },
    });
    categoryMap[cat.name] = saved.id;
  }

  const sampleMachines = [
    { machineCode: 'MCH-TRC-001', categoryId: categoryMap['Tractor'], name: 'Mahindra Arjun Novo 605', brand: 'Mahindra', model: '605 DI-i', registrationNumber: 'MP-09-AG-4101', capacity: '57 HP', hourlyRate: 750, acreageRate: 1200, dailyRate: 5500, status: 'AVAILABLE' },
    { machineCode: 'MCH-TRC-002', categoryId: categoryMap['Tractor'], name: 'John Deere 5310 GearPro', brand: 'John Deere', model: '5310', registrationNumber: 'MP-09-AG-4102', capacity: '55 HP', hourlyRate: 800, acreageRate: 1250, dailyRate: 5800, status: 'AVAILABLE' },
    { machineCode: 'MCH-TRC-003', categoryId: categoryMap['Tractor'], name: 'Swaraj 855 FE', brand: 'Swaraj', model: '855 FE', registrationNumber: 'MP-09-AG-4103', capacity: '52 HP', hourlyRate: 700, acreageRate: 1150, dailyRate: 5200, status: 'AVAILABLE' },
    { machineCode: 'MCH-ROT-001', categoryId: categoryMap['Rotavator'], name: 'Shaktiman Regular 7ft Rotavator', brand: 'Shaktiman', model: 'SRT-7', capacity: '7 Feet Width', hourlyRate: 450, acreageRate: 900, status: 'AVAILABLE' },
    { machineCode: 'MCH-ROT-002', categoryId: categoryMap['Rotavator'], name: 'Maschio Gaspardo 6ft', brand: 'Maschio', model: 'Virat 185', capacity: '6 Feet Width', hourlyRate: 420, acreageRate: 850, status: 'AVAILABLE' },
    { machineCode: 'MCH-SDR-001', categoryId: categoryMap['Seed Drill'], name: 'Fieldking 11-Tyne Seed Drill', brand: 'Fieldking', model: 'FKSD-11', capacity: '11 Rows', hourlyRate: 500, acreageRate: 850, status: 'AVAILABLE' },
    { machineCode: 'MCH-HRV-001', categoryId: categoryMap['Combine Harvester'], name: 'Kartar 4000 Harvester', brand: 'Kartar', model: '4000 Deluxe', registrationNumber: 'MP-09-AG-8802', capacity: '14 Feet Cutter Bar', hourlyRate: 2200, acreageRate: 2800, status: 'MAINTENANCE' },
    { machineCode: 'MCH-HRV-002', categoryId: categoryMap['Combine Harvester'], name: 'Preet 987 Combine', brand: 'Preet', model: '987', registrationNumber: 'MP-09-AG-8803', capacity: '14 Feet Cutter Bar', hourlyRate: 2300, acreageRate: 2900, status: 'AVAILABLE' },
    { machineCode: 'MCH-SRP-001', categoryId: categoryMap['Straw Reaper'], name: 'Vishwakarma Straw Reaper 56', brand: 'Vishwakarma', model: 'SR-56', capacity: '56 Inch', hourlyRate: 650, acreageRate: 1100, status: 'AVAILABLE' },
    { machineCode: 'MCH-PMP-001', categoryId: categoryMap['Water Pump'], name: 'Kirloskar Diesel Pump 8HP', brand: 'Kirloskar', model: 'KDP-8', capacity: '8 HP', hourlyRate: 220, dailyRate: 1400, status: 'AVAILABLE' },
  ];

  const machinesByCode = {};
  for (const m of sampleMachines) {
    const saved = await prisma.machinery.upsert({
      where: { machineCode: m.machineCode },
      update: {},
      create: m,
    });
    machinesByCode[m.machineCode] = saved;
  }

  const managerUser = usersByEmail['manager@dhartiagri.local'];
  const d1 = new Date();
  d1.setDate(d1.getDate() + 1);
  d1.setHours(0, 0, 0, 0);
  const d2 = new Date(d1);
  d2.setDate(d2.getDate() + 1);
  const d3 = new Date(d1);
  d3.setDate(d3.getDate() + 2);

  const sampleBookings = [
    { bookingNumber: 'BKG-SEED-001', email: 'farmer@dhartiagri.local', category: 'Rotavator', area: 4.0, unit: 'ACRE', date: d1, notes: 'Deep tilling before sowing', status: 'PENDING' },
    { bookingNumber: 'BKG-SEED-002', email: 'sita.farmer@dhartiagri.local', category: 'Tractor', area: 3.5, unit: 'ACRE', date: d1, notes: 'Ready for scheduling', status: 'APPROVED' },
    { bookingNumber: 'BKG-SEED-003', email: 'mohan.farmer@dhartiagri.local', category: 'Seed Drill', area: 5.0, unit: 'BIGHA', date: d2, notes: 'Soybean row seeding', status: 'SCHEDULED' },
    { bookingNumber: 'BKG-SEED-004', email: 'farmer@dhartiagri.local', category: 'Combine Harvester', area: 2.0, unit: 'ACRE', date: d1, status: 'REJECTED', rejectionReason: 'Harvester under scheduled maintenance' },
    { bookingNumber: 'BKG-SEED-005', email: 'harish.farmer@dhartiagri.local', category: 'Tractor', area: 6.0, unit: 'ACRE', date: d2, notes: 'Ploughing before rain', status: 'APPROVED' },
    { bookingNumber: 'BKG-SEED-006', email: 'kamla.farmer@dhartiagri.local', category: 'Rotavator', area: 2.5, unit: 'HECTARE', date: d2, notes: 'Leveling and tilling', status: 'PENDING' },
    { bookingNumber: 'BKG-SEED-007', email: 'balram.farmer@dhartiagri.local', category: 'Straw Reaper', area: 7.5, unit: 'ACRE', date: d3, notes: 'Post-harvest clearing', status: 'APPROVED' },
    { bookingNumber: 'BKG-SEED-008', email: 'geeta.farmer@dhartiagri.local', category: 'Combine Harvester', area: 4.0, unit: 'BIGHA', date: d3, notes: 'Wheat harvesting', status: 'SCHEDULED' },
    { bookingNumber: 'BKG-SEED-009', email: 'prakash.farmer@dhartiagri.local', category: 'Water Pump', area: 5.0, unit: 'ACRE', date: d1, notes: 'Irrigation support', status: 'PENDING' },
    { bookingNumber: 'BKG-SEED-010', email: 'omprakash.farmer@dhartiagri.local', category: 'Tractor', area: 4.5, unit: 'ACRE', date: d3, notes: 'Soil preparation', status: 'SCHEDULED' },
    { bookingNumber: 'BKG-SEED-011', email: 'sunita.farmer@dhartiagri.local', category: 'Seed Drill', area: 3.0, unit: 'ACRE', date: d2, status: 'CANCELLED' },
    { bookingNumber: 'BKG-SEED-012', email: 'gopal.farmer@dhartiagri.local', category: 'Rotavator', area: 8.0, unit: 'ACRE', date: d3, notes: 'Full plot tilling', status: 'APPROVED' },
  ];

  const bookingsByNum = {};
  for (const b of sampleBookings) {
    const farmer = farmerProfiles[b.email];
    const field = farmerFirstField[b.email];
    const data = {
      bookingNumber: b.bookingNumber,
      farmerId: farmer.id,
      fieldId: field?.id || null,
      machineryCategoryId: categoryMap[b.category],
      requestedArea: b.area,
      areaUnit: b.unit,
      preferredDate: b.date,
      locationDescription: field?.locationDescription || farmer.village,
      notes: b.notes || null,
      status: b.status,
      rejectionReason: b.rejectionReason || null,
      reviewedById: b.status !== 'PENDING' && b.status !== 'CANCELLED' ? managerUser.id : null,
      reviewedAt: b.status !== 'PENDING' && b.status !== 'CANCELLED' ? new Date() : null,
    };
    const saved = await prisma.booking.upsert({
      where: { bookingNumber: b.bookingNumber },
      update: {},
      create: data,
    });
    bookingsByNum[b.bookingNumber] = saved;
  }

  const scheduleSpecs = [
    { bookingNum: 'BKG-SEED-003', machineCode: 'MCH-SDR-001', opCode: 'OP-001', date: d2, startHour: 9, endHour: 12 },
    { bookingNum: 'BKG-SEED-008', machineCode: 'MCH-HRV-002', opCode: 'OP-002', date: d3, startHour: 8, endHour: 12 },
    { bookingNum: 'BKG-SEED-010', machineCode: 'MCH-TRC-001', opCode: 'OP-003', date: d3, startHour: 13, endHour: 17 },
  ];

  for (const spec of scheduleSpecs) {
    const bkg = bookingsByNum[spec.bookingNum];
    if (!bkg) continue;
    const start = new Date(spec.date.getFullYear(), spec.date.getMonth(), spec.date.getDate(), spec.startHour, 0, 0, 0);
    const end = new Date(spec.date.getFullYear(), spec.date.getMonth(), spec.date.getDate(), spec.endHour, 0, 0, 0);
    await prisma.scheduleAllocation.upsert({
      where: { bookingId: bkg.id },
      update: {},
      create: {
        bookingId: bkg.id,
        machineryId: machinesByCode[spec.machineCode].id,
        operatorId: operatorsByCode[spec.opCode].id,
        scheduledStart: start,
        scheduledEnd: end,
        bufferMinutes: 30,
        estimatedTravelMinutes: 20,
        notes: 'Seeded schedule allocation',
        status: 'ACTIVE',
        approvedById: managerUser.id,
      },
    });
  }

  const jobSpecs = [
    {
      jobNumber: 'JOB-SEED-001',
      bookingNum: 'BKG-SEED-003',
      machineCode: 'MCH-SDR-001',
      opCode: 'OP-001',
      date: d2,
      startHour: 9,
      endHour: 12,
      area: 5.0,
      unit: 'BIGHA',
      status: 'ASSIGNED',
      managerNotes: 'Verify seed drill calibration before starting.',
    },
    {
      jobNumber: 'JOB-SEED-002',
      bookingNum: 'BKG-SEED-008',
      machineCode: 'MCH-HRV-002',
      opCode: 'OP-002',
      date: d3,
      startHour: 8,
      endHour: 12,
      area: 4.0,
      unit: 'BIGHA',
      status: 'ASSIGNED',
      managerNotes: 'Harvest wheat plot before afternoon.',
    },
  ];

  for (const jSpec of jobSpecs) {
    const bkg = bookingsByNum[jSpec.bookingNum];
    if (!bkg) continue;
    const start = new Date(
      jSpec.date.getFullYear(),
      jSpec.date.getMonth(),
      jSpec.date.getDate(),
      jSpec.startHour,
      0,
      0,
      0
    );
    const end = new Date(
      jSpec.date.getFullYear(),
      jSpec.date.getMonth(),
      jSpec.date.getDate(),
      jSpec.endHour,
      0,
      0,
      0
    );
    await prisma.job.upsert({
      where: { bookingId: bkg.id },
      update: {},
      create: {
        jobNumber: jSpec.jobNumber,
        bookingId: bkg.id,
        farmerId: bkg.farmerId,
        fieldId: bkg.fieldId,
        machineryId: machinesByCode[jSpec.machineCode].id,
        operatorId: operatorsByCode[jSpec.opCode].id,
        scheduledStart: start,
        scheduledEnd: end,
        requestedArea: jSpec.area,
        areaUnit: jSpec.unit,
        status: jSpec.status,
        managerNotes: jSpec.managerNotes,
      },
    });
  }

  console.log('Seeded 12 farmers, 14 fields, 4 operators, 10 machines, 12 bookings, 3 schedule allocations, and 2 jobs.');

  const farmerUser = usersByEmail['farmer@dhartiagri.local'];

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
        village: 'Kharifpur',
        item: {
          description: 'Sonalika DI 745 Rotavator — Field Service (JOB-2026-9004)',
          quantity: '2.00',
          unit: 'ACRE',
          unitRate: '1200.00',
          total: '2400.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9005',
        jobId: 'seed-job-9005',
        jobNumberSnapshot: 'JOB-2026-9005',
        machineryNameSnapshot: 'Mahindra Arjun Novo 605',
        completedAreaSnapshot: '5.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '6000.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '6000.00',
        paidAmount: '6000.00',
        balanceAmount: '0.00',
        status: 'PAID',
        dueDate: new Date('2026-12-29T00:00:00.000Z'),
        notes: 'Devgarh ploughing service settled via UPI.',
        village: 'Devgarh',
        item: {
          description: 'Mahindra Arjun Novo 605 — Field Service (JOB-2026-9005)',
          quantity: '5.00',
          unit: 'ACRE',
          unitRate: '1200.00',
          total: '6000.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9006',
        jobId: 'seed-job-9006',
        jobNumberSnapshot: 'JOB-2026-9006',
        machineryNameSnapshot: 'Preet 987 Combine',
        completedAreaSnapshot: '4.50',
        areaUnitSnapshot: 'ACRE',
        subtotal: '12600.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '12600.00',
        paidAmount: '8000.00',
        balanceAmount: '4600.00',
        status: 'PARTIALLY_PAID',
        dueDate: new Date('2026-12-30T00:00:00.000Z'),
        notes: 'Sonpur combine harvesting - partial payment collected.',
        village: 'Sonpur',
        item: {
          description: 'Preet 987 Combine — Harvesting (JOB-2026-9006)',
          quantity: '4.50',
          unit: 'ACRE',
          unitRate: '2800.00',
          total: '12600.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9007',
        jobId: 'seed-job-9007',
        jobNumberSnapshot: 'JOB-2026-9007',
        machineryNameSnapshot: 'Shaktiman Regular 7ft Rotavator',
        completedAreaSnapshot: '6.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '5400.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '5400.00',
        paidAmount: '5400.00',
        balanceAmount: '0.00',
        status: 'PAID',
        dueDate: new Date('2026-12-27T00:00:00.000Z'),
        notes: 'Nandgaon rotavator service paid in full.',
        village: 'Nandgaon',
        item: {
          description: 'Shaktiman Regular 7ft Rotavator — Field Service (JOB-2026-9007)',
          quantity: '6.00',
          unit: 'ACRE',
          unitRate: '900.00',
          total: '5400.00',
        },
      },
      {
        invoiceNumber: 'INV-2026-9008',
        jobId: 'seed-job-9008',
        jobNumberSnapshot: 'JOB-2026-9008',
        machineryNameSnapshot: 'Fieldking 11-Tyne Seed Drill',
        completedAreaSnapshot: '3.00',
        areaUnitSnapshot: 'ACRE',
        subtotal: '2550.00',
        discount: '0.00',
        taxRate: '0.00',
        taxAmount: '0.00',
        totalAmount: '2550.00',
        paidAmount: '1500.00',
        balanceAmount: '1050.00',
        status: 'PARTIALLY_PAID',
        dueDate: new Date('2026-12-31T00:00:00.000Z'),
        notes: 'Pipariya seed drill work - advance paid.',
        village: 'Pipariya',
        item: {
          description: 'Fieldking 11-Tyne Seed Drill — Sowing (JOB-2026-9008)',
          quantity: '3.00',
          unit: 'ACRE',
          unitRate: '850.00',
          total: '2550.00',
        },
      },
    ];

    const farmersByVillage = new Map();
    const allFarmerProfiles = await prisma.farmerProfile.findMany({ include: { user: true } });
    for (const fp of allFarmerProfiles) {
      if (fp.village && !farmersByVillage.has(fp.village.toLowerCase())) {
        farmersByVillage.set(fp.village.toLowerCase(), fp);
      }
    }

    const allMachines = await prisma.machinery.findMany();
    const machinesByCode = Object.fromEntries(allMachines.map((m) => [m.machineCode, m]));

    const invoiceMachineCodeByNumber = {
      'INV-2026-9001': 'MCH-TRC-002',
      'INV-2026-9002': 'MCH-SDR-001',
      'INV-2026-9003': 'MCH-HRV-001',
      'INV-2026-9004': 'MCH-RTV-002',
      'INV-2026-9005': 'MCH-TRC-001',
      'INV-2026-9006': 'MCH-HRV-002',
      'INV-2026-9007': 'MCH-RTV-001',
      'INV-2026-9008': 'MCH-SDR-001',
    };

    const seededInvoices = {};
    for (const inv of sampleInvoices) {
      const existing = await prisma.invoice.findUnique({
        where: { invoiceNumber: inv.invoiceNumber },
      });

      const targetVillage = inv.village || 'Kharifpur';
      const villageFarmer = farmersByVillage.get(targetVillage.toLowerCase());
      const targetUser = villageFarmer?.user || farmerUser;
      const linkedMachine = machinesByCode[invoiceMachineCodeByNumber[inv.invoiceNumber]] || null;

      if (!existing) {
        const created = await prisma.invoice.create({
          data: {
            invoiceNumber: inv.invoiceNumber,
            jobId: inv.jobId,
            farmerId: targetUser.id,
            farmerUserId: targetUser.id,
            farmerNameSnapshot: targetUser.name,
            farmerPhoneSnapshot: targetUser.phone,
            farmerVillageSnapshot: targetVillage,
            machineryId: linkedMachine?.id || null,
            jobNumberSnapshot: inv.jobNumberSnapshot,
            machineryNameSnapshot: linkedMachine?.name || inv.machineryNameSnapshot,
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
      {
        paymentNumber: 'PAY-2026-9004',
        invoiceId: seededInvoices['INV-2026-9005'].id,
        amount: '6000.00',
        paymentMethod: 'UPI',
        paymentReference: 'UPI-SEED-9004',
        notes: 'Devgarh full settlement via UPI',
      },
      {
        paymentNumber: 'PAY-2026-9005',
        invoiceId: seededInvoices['INV-2026-9006'].id,
        amount: '8000.00',
        paymentMethod: 'CASH',
        paymentReference: null,
        notes: 'Sonpur partial cash payment',
      },
      {
        paymentNumber: 'PAY-2026-9006',
        invoiceId: seededInvoices['INV-2026-9007'].id,
        amount: '5400.00',
        paymentMethod: 'UPI',
        paymentReference: 'UPI-SEED-9006',
        notes: 'Nandgaon full settlement via UPI',
      },
      {
        paymentNumber: 'PAY-2026-9007',
        invoiceId: seededInvoices['INV-2026-9008'].id,
        amount: '1500.00',
        paymentMethod: 'CASH',
        paymentReference: null,
        notes: 'Pipariya advance cash payment',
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
