import { prisma } from "@/lib/db";

let schemaEnsured = false;
let inFlightPromise: Promise<void> | null = null;

/**
 * Idempotently ensures PostgreSQL runtime tables and recently added columns exist
 * (Student.category, Student.rfidUid, Notice target columns, RFID tables, SiteContent)
 * so production deployments never fail with P2021/P2022 before a manual db push.
 * No-ops on local SQLite, which is synced via `prisma db push`.
 */
export async function ensureRuntimeSchema(): Promise<void> {
  if (schemaEnsured) return;
  if (inFlightPromise) return inFlightPromise;

  inFlightPromise = (async () => {
    try {
      await prisma.$executeRawUnsafe(`
        DO $$
        BEGIN
          ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "category" TEXT NOT NULL DEFAULT 'General';
          ALTER TABLE "Student" ADD COLUMN IF NOT EXISTS "rfidUid" TEXT;
          CREATE UNIQUE INDEX IF NOT EXISTS "Student_rfidUid_key" ON "Student"("rfidUid");

          ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "departmentId" TEXT;
          ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "courseId" TEXT;
          ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "semester" INTEGER;
          ALTER TABLE "Notice" ADD COLUMN IF NOT EXISTS "teacherId" TEXT;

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
          );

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
          );
          CREATE UNIQUE INDEX IF NOT EXISTS "RFIDAttendance_studentId_dateKey_lectureKey_key"
            ON "RFIDAttendance"("studentId", "dateKey", "lectureKey");

          CREATE TABLE IF NOT EXISTS "RFIDUnknownScan" (
            "id" TEXT PRIMARY KEY,
            "cardUid" TEXT NOT NULL,
            "deviceName" TEXT NOT NULL DEFAULT 'NodeMCU-RC522',
            "scannedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS "SiteContent" (
            "key" TEXT PRIMARY KEY,
            "data" TEXT NOT NULL,
            "updatedBy" TEXT,
            "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS "DeviceToken" (
            "id" TEXT PRIMARY KEY,
            "token" TEXT NOT NULL,
            "userId" TEXT NOT NULL,
            "role" TEXT NOT NULL,
            "departmentId" TEXT,
            "courseId" TEXT,
            "semester" INTEGER,
            "platform" TEXT NOT NULL DEFAULT 'android',
            "createdAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            "updatedAt" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
          );
          CREATE UNIQUE INDEX IF NOT EXISTS "DeviceToken_token_key" ON "DeviceToken"("token");
          CREATE INDEX IF NOT EXISTS "DeviceToken_userId_idx" ON "DeviceToken"("userId");
        END
        $$;
      `);
      schemaEnsured = true;
    } catch (err: any) {
      const msg = String(err?.message || "");
      // Local SQLite rejects PostgreSQL `DO $$` syntax; schema.prisma is already synced via `prisma db push`.
      if (msg.includes("syntax error") || msg.includes('near "DO"')) {
        schemaEnsured = true;
      }
      // Leave schemaEnsured=false on transient PostgreSQL errors so the next call retries.
    } finally {
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}
