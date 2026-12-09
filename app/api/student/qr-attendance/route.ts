import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

function extractQrToken(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.includes("token=")) {
    try {
      const url = new URL(trimmed.startsWith("http") ? trimmed : `https://bvb.local/${trimmed.replace(/^\/+/, "")}`);
      const tok = url.searchParams.get("token");
      if (tok) return tok.trim();
    } catch {
      const match = trimmed.match(/token=([^&\s]+)/i);
      if (match?.[1]) return decodeURIComponent(match[1]).trim();
    }
  }
  return trimmed;
}

export async function GET() {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: {
        course: true,
        department: true,
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    const [records, totalClassSessions] = await Promise.all([
      prisma.qRAttendanceRecord.findMany({
        where: { studentId: student.id },
        include: {
          session: {
            include: {
              course: true,
              subject: true,
              teacher: {
                select: { name: true, teacherId: true },
              },
            },
          },
        },
        orderBy: { markedAt: "desc" },
      }),
      prisma.qRAttendanceSession.count({
        where: {
          courseId: student.courseId,
          semester: student.semester,
        },
      }),
    ]);

    const attendedCount = records.filter(
      (r) => r.session.courseId === student.courseId && r.session.semester === student.semester
    ).length;

    const attendancePercentage =
      totalClassSessions > 0
        ? Math.min(100, Math.round((attendedCount / totalClassSessions) * 100))
        : records.length > 0
        ? 100
        : 0;

    return NextResponse.json({
      student: {
        id: student.id,
        name: student.name,
        studentId: student.studentId,
        enrollmentNumber: student.enrollmentNumber,
        semester: student.semester,
        courseName: student.course.courseName,
        departmentName: student.department.name,
      },
      stats: {
        attendedCount,
        totalClassSessions,
        attendancePercentage,
      },
      records,
    });
  } catch (err: any) {
    console.error("Student QR Attendance GET error:", err);
    return NextResponse.json({ error: "Failed to load attendance history" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      include: { course: true },
    });

    if (!student) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const rawInput = String(body.qrToken || body.qrInput || "");
    const qrToken = extractQrToken(rawInput);

    if (!qrToken) {
      return NextResponse.json({ error: "Invalid or empty QR code." }, { status: 400 });
    }

    const qrSession = await prisma.qRAttendanceSession.findUnique({
      where: { qrToken },
      include: {
        course: true,
        subject: true,
        teacher: { select: { name: true } },
      },
    });

    if (!qrSession) {
      return NextResponse.json(
        { error: "Invalid QR Code. No matching attendance session found." },
        { status: 404 }
      );
    }

    if (!qrSession.isActive || new Date() > new Date(qrSession.expiresAt)) {
      return NextResponse.json(
        { error: "This QR Code has expired or been closed by the faculty." },
        { status: 400 }
      );
    }

    if (qrSession.courseId !== student.courseId || qrSession.semester !== student.semester) {
      return NextResponse.json(
        {
          error: `Class mismatch: This QR is for ${qrSession.course.courseName} (Sem ${qrSession.semester}), but your profile is ${student.course.courseName} (Sem ${student.semester}).`,
        },
        { status: 403 }
      );
    }

    const existing = await prisma.qRAttendanceRecord.findUnique({
      where: {
        sessionId_studentId: {
          sessionId: qrSession.id,
          studentId: student.id,
        },
      },
      include: {
        session: {
          include: { course: true, subject: true, teacher: { select: { name: true } } },
        },
      },
    });

    if (existing) {
      return NextResponse.json({
        success: true,
        alreadyMarked: true,
        message: `Attendance already marked PRESENT for ${qrSession.lectureTitle}!`,
        record: existing,
      });
    }

    const record = await prisma.qRAttendanceRecord.create({
      data: {
        sessionId: qrSession.id,
        studentId: student.id,
        status: "PRESENT",
      },
      include: {
        session: {
          include: { course: true, subject: true, teacher: { select: { name: true } } },
        },
      },
    });

    return NextResponse.json({
      success: true,
      alreadyMarked: false,
      message: `Attendance Marked PRESENT for ${qrSession.course.courseName} • Sem ${qrSession.semester} (${qrSession.lectureTitle})!`,
      record,
    });
  } catch (err: any) {
    console.error("Student QR Attendance POST error:", err);
    return NextResponse.json({ error: "Failed to mark attendance" }, { status: 500 });
  }
}
