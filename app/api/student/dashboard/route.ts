import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { session, error } = await requireStudent();
    if (error) return error;

    const studentId = session.profileId;

    const student = await prisma.student.findUnique({
      where: { id: studentId },
      include: {
        course: true,
        fees: {
          orderBy: { updatedAt: "desc" },
          take: 1,
          select: { paymentStatus: true },
        },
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

    const [totalQrSessions, attendedQrRecords] = await Promise.all([
      prisma.qRAttendanceSession.count({
        where: { courseId: student.courseId, semester: student.semester }
      }),
      prisma.qRAttendanceRecord.count({
        where: {
          studentId: student.id,
          session: { courseId: student.courseId, semester: student.semester }
        }
      })
    ]);

    const attendancePercentage =
      totalQrSessions > 0
        ? Math.min(100, Math.round((attendedQrRecords / totalQrSessions) * 100))
        : 0;

    const notices = await prisma.notice.findMany({
      orderBy: { createdAt: "desc" },
      take: 3
    });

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
      feeStatus: student.fees[0]?.paymentStatus || "PENDING",
      stats: {
        subjects: subjectsCount,
        pendingAssignments,
        attendancePercentage,
        attendedQrRecords,
        totalQrSessions,
      },
      notices
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
