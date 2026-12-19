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
    name: 'Rajesh Operator',
    email: 'operator2@dhartiagri.local',
    phone: '+91 9800000006',
    role: 'OPERATOR',
  },
  {
    name: 'Ramesh Farmer',
    email: 'farmer@dhartiagri.local',
    phone: '+91 9800000004',
    role: 'FARMER',
  },
  {
    name: 'Sita Devi',
    email: 'sita.farmer@dhartiagri.local',
    phone: '+91 9800000007',
    role: 'FARMER',
  },
  {
    name: 'Mohan Yadav',
    email: 'mohan.farmer@dhartiagri.local',
    phone: '+91 9800000008',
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
  const usersByEmail = {};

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
    usersByEmail[user.email] = user;
  }

  const op1 = await prisma.operatorProfile.upsert({
    where: { userId: usersByEmail['operator@dhartiagri.local'].id },
    update: { employeeCode: 'OP-001', hourlyWage: 250.0, isAvailable: true },
    create: {
      userId: usersByEmail['operator@dhartiagri.local'].id,
      employeeCode: 'OP-001',
      hourlyWage: 250.0,
      isAvailable: true,
    },
  });

  await prisma.operatorProfile.upsert({
    where: { userId: usersByEmail['operator2@dhartiagri.local'].id },
    update: { employeeCode: 'OP-002', hourlyWage: 275.0, isAvailable: true },
    create: {
      userId: usersByEmail['operator2@dhartiagri.local'].id,
      employeeCode: 'OP-002',
      hourlyWage: 275.0,
      isAvailable: true,
    },
  });

  const farmerConfigs = [
    {
      email: 'farmer@dhartiagri.local',
      farmerCode: 'FRM-SEED01',
      address: '12 Main Road, Near Panchayat Bhawan',
      village: 'Kharifpur',
      district: 'Indore',
      state: 'Madhya Pradesh',
      fields: [
        {
          fieldName: 'North Canal Plot',
          area: 5.5,
          areaUnit: 'ACRE',
          village: 'Kharifpur',
          locationDescription: 'Adjacent to main irrigation canal, east gate',
        },
        {
          fieldName: 'South Orchard Plot',
          area: 2.0,
          areaUnit: 'HECTARE',
          village: 'Kharifpur',
          locationDescription: 'Behind village warehouse',
        },
      ],
    },
    {
      email: 'sita.farmer@dhartiagri.local',
      farmerCode: 'FRM-SEED02',
      address: '45 Temple Lane',
      village: 'Devgarh',
      district: 'Ujjain',
      state: 'Madhya Pradesh',
      fields: [
        {
          fieldName: 'Riverbank Wheat Field',
          area: 4.0,
          areaUnit: 'ACRE',
          village: 'Devgarh',
          locationDescription: 'Near Kshipra tributary bridge',
        },
      ],
    },
    {
      email: 'mohan.farmer@dhartiagri.local',
      farmerCode: 'FRM-SEED03',
      address: '8 Station Road',
      village: 'Sonpur',
      district: 'Dewas',
      state: 'Madhya Pradesh',
      fields: [
        {
          fieldName: 'West Soybean Block',
          area: 6.0,
          areaUnit: 'BIGHA',
          village: 'Sonpur',
          locationDescription: 'Opposite cooperative society',
        },
      ],
    },
  ];

  const farmerProfiles = {};
  const farmerFirstField = {};

  for (const cfg of farmerConfigs) {
    const profile = await prisma.farmerProfile.upsert({
      where: { userId: usersByEmail[cfg.email].id },
      update: {
        address: cfg.address,
        village: cfg.village,
        district: cfg.district,
        state: cfg.state,
        isActive: true,
      },
      create: {
        userId: usersByEmail[cfg.email].id,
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

    const existingFields = await prisma.farmerField.findMany({
      where: { farmerId: profile.id },
    });
    if (existingFields.length === 0) {
      for (const f of cfg.fields) {
        await prisma.farmerField.create({
          data: { farmerId: profile.id, ...f, isActive: true },
        });
      }
    }
    const allFields = await prisma.farmerField.findMany({
      where: { farmerId: profile.id, isActive: true },
      orderBy: { createdAt: 'asc' },
    });
    if (allFields[0]) {
      farmerFirstField[cfg.email] = allFields[0];
    }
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
    {
      machineCode: 'MCH-TRC-001',
      categoryId: categoryMap['Tractor'],
      name: 'Mahindra Arjun Novo 605',
      brand: 'Mahindra',
      model: '605 DI-i',
      registrationNumber: 'MP-09-AG-4101',
      capacity: '57 HP',
      hourlyRate: 750,
      acreageRate: 1200,
      dailyRate: 5500,
      status: 'AVAILABLE',
    },
    {
      machineCode: 'MCH-TRC-002',
      categoryId: categoryMap['Tractor'],
      name: 'John Deere 5310 GearPro',
      brand: 'John Deere',
      model: '5310',
      registrationNumber: 'MP-09-AG-4102',
      capacity: '55 HP',
      hourlyRate: 800,
      acreageRate: 1250,
      dailyRate: 5800,
      status: 'AVAILABLE',
    },
    {
      machineCode: 'MCH-ROT-001',
      categoryId: categoryMap['Rotavator'],
      name: 'Shaktiman Regular 7ft Rotavator',
      brand: 'Shaktiman',
      model: 'SRT-7',
      capacity: '7 Feet Width',
      hourlyRate: 450,
      acreageRate: 900,
      status: 'AVAILABLE',
    },
    {
      machineCode: 'MCH-SDR-001',
      categoryId: categoryMap['Seed Drill'],
      name: 'Fieldking 11-Tyne Seed Drill',
      brand: 'Fieldking',
      model: 'FKSD-11',
      capacity: '11 Rows',
      hourlyRate: 500,
      acreageRate: 850,
      status: 'AVAILABLE',
    },
    {
      machineCode: 'MCH-HRV-001',
      categoryId: categoryMap['Combine Harvester'],
      name: 'Kartar 4000 Harvester',
      brand: 'Kartar',
      model: '4000 Deluxe',
      registrationNumber: 'MP-09-AG-8802',
      capacity: '14 Feet Cutter Bar',
      hourlyRate: 2200,
      acreageRate: 2800,
      status: 'MAINTENANCE',
    },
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
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const dayAfter = new Date(tomorrow);
  dayAfter.setDate(dayAfter.getDate() + 1);

  const sampleBookings = [
    {
      bookingNumber: 'BKG-SEED-001',
      farmerId: farmerProfiles['farmer@dhartiagri.local'].id,
      fieldId: farmerFirstField['farmer@dhartiagri.local']?.id || null,
      machineryCategoryId: categoryMap['Rotavator'],
      requestedArea: 4.0,
      areaUnit: 'ACRE',
      preferredDate: tomorrow,
      locationDescription: 'Adjacent to main irrigation canal, east gate',
      notes: 'Deep tilling before sowing',
      status: 'PENDING',
    },
    {
      bookingNumber: 'BKG-SEED-002',
      farmerId: farmerProfiles['sita.farmer@dhartiagri.local'].id,
      fieldId: farmerFirstField['sita.farmer@dhartiagri.local']?.id || null,
      machineryCategoryId: categoryMap['Tractor'],
      requestedArea: 3.5,
      areaUnit: 'ACRE',
      preferredDate: tomorrow,
      locationDescription: 'Near Kshipra tributary bridge',
      notes: 'Ready for scheduling',
      status: 'APPROVED',
      reviewedById: managerUser.id,
      reviewedAt: new Date(),
    },
    {
      bookingNumber: 'BKG-SEED-003',
      farmerId: farmerProfiles['mohan.farmer@dhartiagri.local'].id,
      fieldId: farmerFirstField['mohan.farmer@dhartiagri.local']?.id || null,
      machineryCategoryId: categoryMap['Seed Drill'],
      requestedArea: 5.0,
      areaUnit: 'BIGHA',
      preferredDate: dayAfter,
      locationDescription: 'Opposite cooperative society',
      notes: 'Soybean row seeding',
      status: 'SCHEDULED',
      reviewedById: managerUser.id,
      reviewedAt: new Date(),
    },
    {
      bookingNumber: 'BKG-SEED-004',
      farmerId: farmerProfiles['farmer@dhartiagri.local'].id,
      fieldId: farmerFirstField['farmer@dhartiagri.local']?.id || null,
      machineryCategoryId: categoryMap['Combine Harvester'],
      requestedArea: 2.0,
      areaUnit: 'ACRE',
      preferredDate: tomorrow,
      locationDescription: 'Adjacent to main irrigation canal, east gate',
      status: 'REJECTED',
      rejectionReason: 'Combine harvester is currently under scheduled maintenance',
      reviewedById: managerUser.id,
      reviewedAt: new Date(),
    },
  ];

  let scheduledBooking = null;
  for (const b of sampleBookings) {
    const saved = await prisma.booking.upsert({
      where: { bookingNumber: b.bookingNumber },
      update: {},
      create: b,
    });
    if (b.bookingNumber === 'BKG-SEED-003') {
      scheduledBooking = saved;
    }
  }

  if (scheduledBooking) {
    const schedStart = new Date(
      dayAfter.getFullYear(),
      dayAfter.getMonth(),
      dayAfter.getDate(),
      9,
      0,
      0,
      0
    );
    const schedEnd = new Date(
      dayAfter.getFullYear(),
      dayAfter.getMonth(),
      dayAfter.getDate(),
      12,
      0,
      0,
      0
    );
    await prisma.scheduleAllocation.upsert({
      where: { bookingId: scheduledBooking.id },
      update: {},
      create: {
        bookingId: scheduledBooking.id,
        machineryId: machinesByCode['MCH-SDR-001'].id,
        operatorId: op1.id,
        scheduledStart: schedStart,
        scheduledEnd: schedEnd,
        bufferMinutes: 30,
        estimatedTravelMinutes: 20,
        notes: 'Seeded schedule allocation',
        status: 'ACTIVE',
        approvedById: managerUser.id,
      },
    });
  }

  console.log('Seeded users, farmers, fields, categories, machinery, bookings, and schedule allocations.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
