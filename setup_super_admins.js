const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function setupSuperAdmins() {
  const sa1Email = 'super1@college.com';
  const sa1Pass = 'SuperAdmin@1';
  const sa2Email = 'super2@college.com';
  const sa2Pass = 'SuperAdmin@2';

  const hash1 = await bcrypt.hash(sa1Pass, 10);
  const hash2 = await bcrypt.hash(sa2Pass, 10);

  // Clear fake ones
  await prisma.user.deleteMany({
    where: { email: { in: ['godmode1@system.com', 'godmode2@system.com'] } }
  });

  // Ensure no other SUPER_ADMIN exists
  const existing = await prisma.user.findMany({ where: { role: 'SUPER_ADMIN' } });
  for (const ex of existing) {
    if (ex.email !== sa1Email && ex.email !== sa2Email) {
      await prisma.user.delete({ where: { id: ex.id } });
    }
  }

  // Upsert 1
  await prisma.user.upsert({
    where: { email: sa1Email },
    update: { passwordHash: hash1, role: 'SUPER_ADMIN', isProtected: true, name: 'Super Admin 1' },
    create: { name: 'Super Admin 1', email: sa1Email, passwordHash: hash1, role: 'SUPER_ADMIN', isProtected: true }
  });

  // Upsert 2
  await prisma.user.upsert({
    where: { email: sa2Email },
    update: { passwordHash: hash2, role: 'SUPER_ADMIN', isProtected: true, name: 'Super Admin 2' },
    create: { name: 'Super Admin 2', email: sa2Email, passwordHash: hash2, role: 'SUPER_ADMIN', isProtected: true }
  });

  console.log('Super Admins provisioned successfully!');
}
setupSuperAdmins().catch(console.error).finally(() => prisma.$disconnect());
