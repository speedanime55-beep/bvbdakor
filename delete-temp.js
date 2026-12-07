const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const students = await prisma.student.deleteMany();
  const teachers = await prisma.teacher.deleteMany();
  
  const users = await prisma.user.deleteMany({
    where: { role: { not: "ADMIN" } }
  });

  console.log(`Deleted ${students.count} students, ${teachers.count} teachers, and ${users.count} user accounts.`);
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());