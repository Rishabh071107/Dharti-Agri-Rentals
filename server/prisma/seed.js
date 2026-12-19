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

    if (user.role === 'FARMER') {
      const farmerProfile = await prisma.farmerProfile.upsert({
        where: { userId: user.id },
        update: {
          address: '12 Main Road, Near Panchayat Bhawan',
          village: 'Kharifpur',
          district: 'Indore',
          state: 'Madhya Pradesh',
          preferredLanguage: 'en',
          isActive: true,
        },
        create: {
          userId: user.id,
          farmerCode: 'FRM-SEED01',
          address: '12 Main Road, Near Panchayat Bhawan',
          village: 'Kharifpur',
          district: 'Indore',
          state: 'Madhya Pradesh',
          preferredLanguage: 'en',
          isActive: true,
        },
      });

      const existingFields = await prisma.farmerField.count({
        where: { farmerId: farmerProfile.id },
      });
      if (existingFields === 0) {
        await prisma.farmerField.createMany({
          data: [
            {
              farmerId: farmerProfile.id,
              fieldName: 'North Canal Plot',
              area: 5.5,
              areaUnit: 'ACRE',
              village: 'Kharifpur',
              locationDescription: 'Adjacent to main irrigation canal, east gate',
              isActive: true,
            },
            {
              farmerId: farmerProfile.id,
              fieldName: 'South Orchard Plot',
              area: 2.0,
              areaUnit: 'HECTARE',
              village: 'Kharifpur',
              locationDescription: 'Behind village warehouse',
              isActive: true,
            },
          ],
        });
      }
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

  for (const m of sampleMachines) {
    await prisma.machinery.upsert({
      where: { machineCode: m.machineCode },
      update: {},
      create: m,
    });
  }

  console.log('Seeded 5 development role accounts, sample fields, categories, and machinery successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
