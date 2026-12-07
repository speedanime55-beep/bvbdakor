const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash("BARAIYA123", salt);

  const admin = await prisma.user.findFirst({
    where: { role: "ADMIN" }
  });

  if (admin) {
    await prisma.user.update({
      where: { id: admin.id },
      data: {
        email: "sagaryt298@gmail.com",
        passwordHash: passwordHash,
        name: "Sagar Baraiya"
      }
    });
    console.log("Admin credentials successfully updated!");
  } else {
    console.log("Admin user not found!");
  }
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });