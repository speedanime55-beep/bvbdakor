import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ensureRfidTables, getIstDateKey } from "@/lib/rfidHelpers";
import { ensureStudentCategoryColumn } from "@/lib/studentCategories";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    await ensureStudentCategoryColumn();
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        subjects: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const courseIds = Array.from(new Set(teacher.subjects.map((s) => s.courseId)));
    const todayKey = getIstDateKey();

    const load = async () =>
      Promise.all([
        prisma.rFIDSession.findMany({
          where: { teacherId: teacher.id },
          include: {
            course: { select: { courseId: true, courseName: true } },
            subject: { select: { subjectName: true } },
            _count: { select: { attendances: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 15,
        }),
        prisma.rFIDAttendance.findMany({
          where: {
            dateKey: todayKey,
            student: courseIds.length > 0 ? { courseId: { in: courseIds } } : { departmentId: teacher.departmentId },
          },
          include: {
            student: {
              select: {
                id: true,
                studentId: true,
                name: true,
                enrollmentNumber: true,
                semester: true,
                category: true,
                rfidUid: true,
                course: { select: { courseId: true, courseName: true } },
              },
            },
          },
          orderBy: { markedAt: "desc" },
        }),
        prisma.student.findMany({
          where: courseIds.length > 0 ? { courseId: { in: courseIds } } : { departmentId: teacher.departmentId },
          select: {
            id: true,
            studentId: true,
            name: true,
            enrollmentNumber: true,
            semester: true,
            rfidUid: true,
            course: { select: { courseId: true, courseName: true } },
          },
          orderBy: { name: "asc" },
        }),
      ]);

    let sessions, todayRecords, classStudents;
    try {
      [sessions, todayRecords, classStudents] = await load();
    } catch (innerErr: any) {
      if (
        innerErr?.code === "P2021" ||
        innerErr?.code === "P2022" ||
        String(innerErr?.message || "").includes("rfid")
      ) {
        await ensureRfidTables();
        [sessions, todayRecords, classStudents] = await load();
      } else {
        throw innerErr;
      }
    }

    return NextResponse.json({
      success: true,
      todayKey,
      teacher: { id: teacher.id, name: teacher.name },
      subjects: teacher.subjects,
      sessions,
      todayRecords,
      classStudents,
    });
  } catch (err: any) {
    console.error("Teacher RFID GET error:", err);
    return NextResponse.json({ error: "Failed to load teacher RFID attendance" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    await ensureStudentCategoryColumn();
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      select: { id: true },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher record not found" }, { status: 404 });
    }

    const body = await req.json();

    if (body?.action === "stop" && body?.sessionId) {
      await prisma.rFIDSession.updateMany({
        where: { id: String(body.sessionId), teacherId: teacher.id },
        data: { isActive: false, endedAt: new Date() },
      });
      return NextResponse.json({ success: true });
    }

    const courseId = String(body?.courseId || "");
    const subjectId = body?.subjectId ? String(body.subjectId) : null;
    const semester = Number(body?.semester || 1);
    const lectureTitle = String(body?.lectureTitle || "").trim();

    if (!courseId || !lectureTitle) {
      return NextResponse.json(
        { error: "Course and lecture title are required" },
        { status: 400 }
      );
    }

    // Close any previous active session by this teacher so only one runs at a time
    await prisma.rFIDSession.updateMany({
      where: { teacherId: teacher.id, isActive: true },
      data: { isActive: false, endedAt: new Date() },
    });

    const created = await prisma.rFIDSession.create({
      data: {
        teacherId: teacher.id,
        courseId,
        subjectId,
        semester,
        lectureTitle,
        isActive: true,
      },
      include: {
        course: { select: { courseId: true, courseName: true } },
        subject: { select: { subjectName: true } },
      },
    });

    return NextResponse.json({ success: true, session: created }, { status: 201 });
  } catch (err: any) {
    console.error("Teacher RFID POST error:", err);
    return NextResponse.json({ error: "Failed to update RFID lecture session" }, { status: 500 });
  }
}
