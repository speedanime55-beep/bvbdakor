import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import {
  ensureRfidTables,
  getIstDateKey,
  getRfidScannerSecret,
  normalizeRfidUid,
  processRfidTap,
} from "@/lib/rfidHelpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error!;

  const host = req.headers.get("host") || "localhost:3000";
  const protocol = req.headers.get("x-forwarded-proto") || "http";
  const todayKey = getIstDateKey();

  try {
    const load = async () =>
      Promise.all([
        prisma.student.findMany({
          include: {
            course: { select: { id: true, courseId: true, courseName: true } },
            department: { select: { id: true, name: true } },
          },
          orderBy: { name: "asc" },
        }),
        prisma.rFIDAttendance.findMany({
          where: { dateKey: todayKey },
          include: {
            student: {
              select: {
                id: true,
                studentId: true,
                name: true,
                enrollmentNumber: true,
                semester: true,
                course: { select: { courseId: true, courseName: true } },
              },
            },
          },
          orderBy: { markedAt: "desc" },
          take: 100,
        }),
        prisma.rFIDUnknownScan.findMany({
          orderBy: { scannedAt: "desc" },
          take: 15,
        }),
        prisma.rFIDSession.findMany({
          where: { isActive: true },
          include: {
            teacher: { select: { name: true } },
            course: { select: { courseId: true, courseName: true } },
            subject: { select: { subjectName: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
      ]);

    let students, todayAttendance, unknownScans, activeSessions;
    try {
      [students, todayAttendance, unknownScans, activeSessions] = await load();
    } catch (innerErr: any) {
      if (
        innerErr?.code === "P2021" ||
        innerErr?.code === "P2022" ||
        String(innerErr?.message || "").includes("rfid")
      ) {
        await ensureRfidTables();
        [students, todayAttendance, unknownScans, activeSessions] = await load();
      } else {
        throw innerErr;
      }
    }

    return NextResponse.json({
      success: true,
      todayKey,
      scannerConfig: {
        endpointUrl: `${protocol}://${host}/api/rfid/scan`,
        secretHint: getRfidScannerSecret(),
      },
      students,
      todayAttendance,
      unknownScans,
      activeSessions,
    });
  } catch (err: any) {
    console.error("Admin RFID GET error:", err);
    return NextResponse.json({ error: "Failed to load RFID attendance system" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error!;

  try {
    const body = await req.json();
    const studentId = String(body?.studentId || "");
    const rawUid = typeof body?.rfidUid === "string" ? body.rfidUid : "";
    const normalized = rawUid.trim() ? normalizeRfidUid(rawUid) : null;

    if (!studentId) {
      return NextResponse.json({ error: "Student ID is required" }, { status: 400 });
    }

    if (normalized) {
      const conflict = await prisma.student.findFirst({
        where: { rfidUid: normalized, NOT: { id: studentId } },
        select: { name: true, studentId: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: `Card UID ${normalized} is already linked to ${conflict.name} (${conflict.studentId}).` },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.student.update({
      where: { id: studentId },
      data: { rfidUid: normalized },
      select: { id: true, name: true, studentId: true, rfidUid: true },
    });

    if (normalized) {
      await prisma.rFIDUnknownScan.deleteMany({ where: { cardUid: normalized } });
    }

    return NextResponse.json({ success: true, student: updated });
  } catch (err: any) {
    console.error("Admin RFID PUT error:", err);
    return NextResponse.json({ error: "Failed to update student RFID card" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error!;

  try {
    const body = await req.json();
    if (body?.action === "clear_unknown") {
      await prisma.rFIDUnknownScan.deleteMany({});
      return NextResponse.json({ success: true });
    }

    if (body?.action === "simulate") {
      const cardUid = String(body?.cardUid || "");
      const deviceName = String(body?.deviceName || "Admin-Simulator");
      const outcome = await processRfidTap(cardUid, deviceName);
      return NextResponse.json(outcome, { status: outcome.httpStatus });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err: any) {
    console.error("Admin RFID POST error:", err);
    return NextResponse.json({ error: "Failed to execute RFID action" }, { status: 500 });
  }
}
