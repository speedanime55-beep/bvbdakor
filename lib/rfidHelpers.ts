import { prisma } from "@/lib/db";

export function normalizeRfidUid(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = raw.replace(/[^0-9A-Za-z]/g, "").toUpperCase();
  if (!cleaned) return "";
  // Format as space-separated hex pairs e.g. "E2 80 6F 1A"
  return cleaned.match(/.{1,2}/g)?.join(" ") || cleaned;
}

export function getIstDateKey(date = new Date()): string {
  const ist = new Date(date.getTime() + 330 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

export function truncateLcd16(text: string): string {
  const clean = (text || "").replace(/\s+/g, " ").trim();
  return clean.length <= 16 ? clean : clean.slice(0, 16);
}

export function getRfidScannerSecret(): string {
  return process.env.RFID_SCANNER_SECRET || "bvb_rfid_2026";
}

export async function ensureRfidTables(): Promise<void> {
  try {
    await prisma.$executeRawUnsafe(`ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "rfidUid" TEXT`);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "Student_rfidUid_key" ON "Student"("rfidUid")`
    );
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "RFIDSession" (
        "id" TEXT PRIMARY KEY,
        "teacherId" TEXT NOT NULL,
        "courseId" TEXT NOT NULL,
        "subjectId" TEXT,
        "semester" INTEGER NOT NULL DEFAULT 1,
        "lectureTitle" TEXT NOT NULL,
        "isActive" BOOLEAN NOT NULL DEFAULT TRUE,
        "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "endedAt" TIMESTAMP
      )
    `);
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "RFIDAttendance" (
        "id" TEXT PRIMARY KEY,
        "studentId" TEXT NOT NULL,
        "sessionId" TEXT,
        "cardUid" TEXT NOT NULL,
        "dateKey" TEXT NOT NULL,
        "lectureKey" TEXT NOT NULL DEFAULT 'DAILY',
        "subjectName" TEXT,
        "deviceName" TEXT NOT NULL DEFAULT 'NodeMCU-RC522',
        "status" TEXT NOT NULL DEFAULT 'PRESENT',
        "markedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await prisma.$executeRawUnsafe(
      `CREATE UNIQUE INDEX IF NOT EXISTS "RFIDAttendance_studentId_dateKey_lectureKey_key" ON "RFIDAttendance"("studentId", "dateKey", "lectureKey")`
    );
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "RFIDUnknownScan" (
        "id" TEXT PRIMARY KEY,
        "cardUid" TEXT NOT NULL,
        "deviceName" TEXT NOT NULL DEFAULT 'NodeMCU-RC522',
        "scannedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);
  } catch {
    // SQLite already synced via prisma db push
  }
}

export interface RfidScanOutcome {
  ok: boolean;
  status: "PRESENT" | "ALREADY_MARKED" | "UNKNOWN_CARD";
  httpStatus: number;
  cardUid: string;
  studentId?: string;
  studentName?: string;
  enrollmentNumber?: string;
  courseName?: string;
  lectureTitle?: string;
  line1: string;
  line2: string;
  beepCount: number;
  markedAt?: string;
}

export async function processRfidTap(
  rawCardUid: string,
  deviceName = "NodeMCU-RC522"
): Promise<RfidScanOutcome> {
  const cardUid = normalizeRfidUid(rawCardUid);
  if (!cardUid) {
    return {
      ok: false,
      status: "UNKNOWN_CARD",
      httpStatus: 400,
      cardUid: "",
      line1: "Invalid Scan!",
      line2: "Try Again",
      beepCount: 3,
    };
  }

  let student;
  try {
    student = await prisma.student.findUnique({
      where: { rfidUid: cardUid },
      include: { course: true, department: true },
    });
  } catch (err: any) {
    if (err?.code === "P2021" || err?.code === "P2022" || String(err?.message || "").includes("rfid")) {
      await ensureRfidTables();
      student = await prisma.student.findUnique({
        where: { rfidUid: cardUid },
        include: { course: true, department: true },
      });
    } else {
      throw err;
    }
  }

  if (!student) {
    try {
      await prisma.rFIDUnknownScan.create({
        data: { cardUid, deviceName },
      });
    } catch {
      await ensureRfidTables();
      await prisma.rFIDUnknownScan.create({
        data: { cardUid, deviceName },
      });
    }

    return {
      ok: false,
      status: "UNKNOWN_CARD",
      httpStatus: 404,
      cardUid,
      line1: "Unknown Card!",
      line2: "Access Denied",
      beepCount: 3,
    };
  }

  const dateKey = getIstDateKey();

  // Check if a teacher has an active RFID lecture session matching this student's class
  const activeSession = await prisma.rFIDSession.findFirst({
    where: {
      isActive: true,
      courseId: student.courseId,
      semester: student.semester,
    },
    orderBy: { createdAt: "desc" },
    include: { subject: true },
  });

  const lectureKey = activeSession ? activeSession.id : "DAILY";
  const subjectName = activeSession
    ? activeSession.subject?.subjectName || activeSession.lectureTitle
    : "Daily Campus Attendance";

  const existing = await prisma.rFIDAttendance.findUnique({
    where: {
      studentId_dateKey_lectureKey: {
        studentId: student.id,
        dateKey,
        lectureKey,
      },
    },
  });

  if (existing) {
    return {
      ok: true,
      status: "ALREADY_MARKED",
      httpStatus: 200,
      cardUid,
      studentId: student.studentId,
      studentName: student.name,
      enrollmentNumber: student.enrollmentNumber,
      courseName: student.course?.courseName,
      lectureTitle: subjectName,
      line1: truncateLcd16(student.name),
      line2: "Already Marked!",
      beepCount: 2,
      markedAt: existing.markedAt.toISOString(),
    };
  }

  const created = await prisma.rFIDAttendance.create({
    data: {
      studentId: student.id,
      sessionId: activeSession?.id || null,
      cardUid,
      dateKey,
      lectureKey,
      subjectName,
      deviceName,
      status: "PRESENT",
    },
  });

  return {
    ok: true,
    status: "PRESENT",
    httpStatus: 200,
    cardUid,
    studentId: student.studentId,
    studentName: student.name,
    enrollmentNumber: student.enrollmentNumber,
    courseName: student.course?.courseName,
    lectureTitle: subjectName,
    line1: truncateLcd16(student.name),
    line2: "STATUS: PRESENT",
    beepCount: 1,
    markedAt: created.markedAt.toISOString(),
  };
}
