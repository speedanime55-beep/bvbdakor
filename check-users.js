const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const t = await prisma.teacherProfile.count();
  const s = await prisma.studentProfile.count();
  console.log(`Teachers: ${t}, Students: ${s}`);
}

main().finally(() => prisma.$disconnect());