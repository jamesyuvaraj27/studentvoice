import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Get Admin credentials from env or use defaults
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecurePassword123!';
  const hashedPassword = await bcrypt.hash(adminPassword, 12);

  // 1. Create or update the Admin User
  const adminUser = await prisma.user.upsert({
    where: { username: adminUsername },
    update: {
      passwordHash: hashedPassword,
      role: 'ADMIN',
      isActive: true,
    },
    create: {
      username: adminUsername,
      passwordHash: hashedPassword,
      role: 'ADMIN',
      isActive: true,
    },
  });

  console.log(`Seeded Admin user: ${adminUser.username}`);

  // 2. Seed default departments
  const defaultDepartments = [
    { name: 'Computer Science and Engineering', code: 'CSE' },
    { name: 'Advanced Computer Science and Engineering', code: 'ACSE' },
    { name: 'Electronics and Communication Engineering', code: 'ECE' },
    { name: 'Electrical and Electronics Engineering', code: 'EEE' },
    { name: 'Mechanical Engineering', code: 'MECH' },
    { name: 'Civil Engineering', code: 'CIVIL' },
    { name: 'Master of Business Administration', code: 'MBA' },
  ];

  for (const dept of defaultDepartments) {
    const department = await prisma.department.upsert({
      where: { code: dept.code },
      update: {
        name: dept.name,
        isActive: true,
      },
      create: {
        name: dept.name,
        code: dept.code,
        isActive: true,
      },
    });
    console.log(`Seeded Department: ${department.code} - ${department.name}`);
  }

  console.log('Database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
