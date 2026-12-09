import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");
    const format = searchParams.get("format");

    if (sessionId && format === "csv") {
      const targetSession = await prisma.qRAttendanceSession.findFirst({
        where: { id: sessionId, teacherId: teacher.id },
        include: {
          course: true,
          subject: true,
          records: {
            include: { student: true },
            orderBy: { markedAt: "asc" },
          },
        },
      });

      if (!targetSession) {
        return NextResponse.json({ error: "Session not found" }, { status: 404 });
      }

      const headers = [
        "Timestamp",
        "Student Name",
        "Student ID",
        "Enrollment No",
        "Course",
        "Semester",
        "Subject",
        "Lecture",
        "Status",
      ];

      const rows = targetSession.records.map((rec) => [
        new Date(rec.markedAt).toLocaleString("en-IN"),
        rec.student.name,
        rec.student.studentId,
        rec.student.enrollmentNumber,
        targetSession.course.courseName,
        `Sem ${targetSession.semester}`,
        targetSession.subject?.subjectName || "General",
        targetSession.lectureTitle,
        rec.status,
      ]);

      const csv = [headers, ...rows]
        .map((r) => r.map(csvEscape).join(","))
        .join("\n");

      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="qr-attendance-${targetSession.lectureTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")}.csv"`,
        },
      });
    }

    const [courses, sessions] = await Promise.all([
      prisma.course.findMany({
        include: {
          department: true,
          subjects: {
            orderBy: { semester: "asc" },
          },
        },
        orderBy: { courseName: "asc" },
      }),
      prisma.qRAttendanceSession.findMany({
        where: { teacherId: teacher.id },
        include: {
          course: true,
          subject: true,
          records: {
            include: {
              student: {
                select: {
                  id: true,
                  studentId: true,
                  name: true,
                  enrollmentNumber: true,
                  email: true,
                  semester: true,
                },
              },
            },
            orderBy: { markedAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      }),
    ]);

    return NextResponse.json({
      teacher: {
        id: teacher.id,
        name: teacher.name,
        teacherId: teacher.teacherId,
      },
      courses,
      sessions,
    });
  } catch (err: any) {
    console.error("Teacher QR Attendance GET error:", err);
    return NextResponse.json({ error: "Failed to load QR attendance data" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const courseId = String(body.courseId || "").trim();
    const semester = Number(body.semester || 1);
    const lectureTitle = String(body.lectureTitle || "").trim();
    const subjectId = body.subjectId ? String(body.subjectId).trim() : null;
    const durationMinutes = Math.min(180, Math.max(1, Number(body.durationMinutes || 15)));

    if (!courseId) {
      return NextResponse.json({ error: "Please select a course." }, { status: 400 });
    }
    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
      return NextResponse.json({ error: "Semester must be between 1 and 8." }, { status: 400 });
    }
    if (lectureTitle.length < 2) {
      return NextResponse.json({ error: "Please enter a lecture name (e.g. Lecture 1)." }, { status: 400 });
    }

    const qrToken = `BVBQR-${crypto.randomBytes(8).toString("hex").toUpperCase()}`;
    const expiresAt = new Date(Date.now() + durationMinutes * 60 * 1000);

    const created = await prisma.qRAttendanceSession.create({
      data: {
        qrToken,
        teacherId: teacher.id,
        courseId,
        subjectId: subjectId || null,
        semester,
        lectureTitle,
        isActive: true,
        expiresAt,
      },
      include: {
        course: true,
        subject: true,
        records: {
          include: {
            student: {
              select: {
                id: true,
                studentId: true,
                name: true,
                enrollmentNumber: true,
                email: true,
                semester: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ success: true, session: created });
  } catch (err: any) {
    console.error("Teacher QR Attendance POST error:", err);
    return NextResponse.json({ error: "Failed to generate QR attendance session" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const body = await req.json();
    const id = String(body.id || "");
    if (!id) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    const existing = await prisma.qRAttendanceSession.findFirst({
      where: { id, teacherId: teacher.id },
    });
    if (!existing) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const updated = await prisma.qRAttendanceSession.update({
      where: { id },
      data: {
        ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
        ...(body.extendMinutes
          ? { expiresAt: new Date(Date.now() + Number(body.extendMinutes) * 60 * 1000), isActive: true }
          : {}),
      },
    });

    return NextResponse.json({ success: true, session: updated });
  } catch (err: any) {
    console.error("Teacher QR Attendance PATCH error:", err);
    return NextResponse.json({ error: "Failed to update QR session" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Session ID is required" }, { status: 400 });
    }

    await prisma.qRAttendanceSession.deleteMany({
      where: { id, teacherId: teacher.id },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("Teacher QR Attendance DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete QR session" }, { status: 500 });
  }
}
