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

  console.log('Seeded 5 development role accounts successfully.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
