const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function main() {
  const users = await prisma.user.count();
  const students = await prisma.student.count();
  const teachers = await prisma.teacher.count();
  const departments = await prisma.department.count();
  const courses = await prisma.course.count();
  const subjects = await prisma.subject.count();
  const assignments = await prisma.assignment.count();
  const submissions = await prisma.assignmentSubmission.count();
  console.log({ users, students, teachers, departments, courses, subjects, assignments, submissions });
}
main().catch(console.error).finally(() => prisma.$disconnect());