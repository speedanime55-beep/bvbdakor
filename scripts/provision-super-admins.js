require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function provisionSuperAdmins() {
  const sa1Email = process.env.SUPER_ADMIN_1_EMAIL;
  const sa1Pass = process.env.SUPER_ADMIN_1_PASSWORD;
  const sa2Email = process.env.SUPER_ADMIN_2_EMAIL;
  const sa2Pass = process.env.SUPER_ADMIN_2_PASSWORD;

  if (!sa1Email || !sa2Email) {
    console.error("Super Admin credentials missing from .env");
    process.exit(1);
  }

  const hash1 = await bcrypt.hash(sa1Pass, 10);
  const hash2 = await bcrypt.hash(sa2Pass, 10);

  // Check if they exist
  let sa1 = await prisma.user.findUnique({ where: { email: sa1Email } });
  if (!sa1) {
    await prisma.user.create({
      data: {
        email: sa1Email,
        passwordHash: hash1,
        role: "SUPER_ADMIN",
        name: "Ultimate Admin 1",
        isProtected: true
      }
    });
    console.log("Created SUPER_ADMIN_1");
  } else {
    // Force role and protected status
    await prisma.user.update({
      where: { email: sa1Email },
      data: { role: "SUPER_ADMIN", isProtected: true, passwordHash: hash1 }
    });
    console.log("Updated SUPER_ADMIN_1");
  }

  let sa2 = await prisma.user.findUnique({ where: { email: sa2Email } });
  if (!sa2) {
    await prisma.user.create({
      data: {
        email: sa2Email,
        passwordHash: hash2,
        role: "SUPER_ADMIN",
        name: "Ultimate Admin 2",
        isProtected: true
      }
    });
    console.log("Created SUPER_ADMIN_2");
  } else {
    await prisma.user.update({
      where: { email: sa2Email },
      data: { role: "SUPER_ADMIN", isProtected: true, passwordHash: hash2 }
    });
    console.log("Updated SUPER_ADMIN_2");
  }

  console.log("Super Admin provisioning complete.");
}

provisionSuperAdmins()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
