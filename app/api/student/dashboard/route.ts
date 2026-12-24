import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { listNoticesForStudent } from "@/lib/noticeHelpers";
import { ensureRuntimeSchema } from "@/lib/ensureSchema";

export async function GET(req: NextRequest) {
  try {
    const { session, error } = await requireStudent();
    if (error) return error;

    const studentId = session.profileId;
    await ensureRuntimeSchema();

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        course: true,
        badges: {
          include: { badge: true }
        }
      }
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const subjectsCount = await prisma.subject.count({
      where: { courseId: student.courseId, semester: student.semester }
    });

    const pendingAssignments = await prisma.assignment.count({
      where: {
        subject: { courseId: student.courseId, semester: student.semester },
        submissions: { none: { studentId } }
      }
    });

    const [classDistinctDays, studentDistinctDays] = await Promise.all([
      prisma.rFIDAttendance.findMany({
        where: { student: { courseId: student.courseId, semester: student.semester } },
        distinct: ["dateKey"],
        select: { dateKey: true },
      }),
      prisma.rFIDAttendance.findMany({
        where: { studentId: student.id },
        distinct: ["dateKey"],
        select: { dateKey: true },
      }),
    ]);

    const totalClassDays = Math.max(classDistinctDays.length, studentDistinctDays.length);
    const attendedDays = studentDistinctDays.length;
    const attendancePercentage =
      totalClassDays > 0
        ? Math.min(100, Math.round((attendedDays / totalClassDays) * 100))
        : 0;

    const notices = await listNoticesForStudent(
      {
        departmentId: student.departmentId,
        courseId: student.courseId,
        semester: student.semester,
      },
      3
    );

    return NextResponse.json({
      success: true,
      student: {
        name: student.name,
        semester: student.semester,
        course: student.course,
        xpPoints: student.xpPoints,
        xpLevel: student.xpLevel,
        badges: student.badges,
      },
      stats: {
        subjects: subjectsCount,
        pendingAssignments,
        attendancePercentage,
        attendedDays,
        totalClassDays,
      },
      notices
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
