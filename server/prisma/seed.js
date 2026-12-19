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
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
