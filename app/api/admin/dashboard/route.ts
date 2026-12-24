import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { listNoticesWithDepartment } from "@/lib/noticeHelpers";
import { ensureRuntimeSchema } from "@/lib/ensureSchema";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error!;

  const isSuperAdmin = session.role === "SUPER_ADMIN";

  try {
    await ensureRuntimeSchema();
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      totalDepartments,
      recentNotices,
      recentEvents,
      departments,
      courses,
      recentFeePayments,
    ] = await Promise.all([
      prisma.student.count(),
      prisma.teacher.count(),
      prisma.course.count(),
      prisma.department.count(),
      listNoticesWithDepartment(null, 4),
      prisma.event.findMany({
        take: 3,
        orderBy: { date: "asc" },
      }),
      prisma.department.findMany({
        include: {
          _count: {
            select: { students: true, teachers: true, courses: true },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.course.findMany({
        include: {
          _count: {
            select: { students: true, subjects: true },
          },
        },
        orderBy: { courseName: "asc" },
      }),
      isSuperAdmin
        ? prisma.fee.findMany({
            where: { paymentStatus: "PAID" },
            take: 5,
            orderBy: { updatedAt: "desc" },
            include: { student: true }
          })
        : Promise.resolve([]),
    ]);

    return NextResponse.json({
      isSuperAdmin,
      stats: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalDepartments,
      },
      recentNotices,
      recentEvents,
      departments,
      courses,
      recentFeePayments,
    });
  } catch (err: any) {
    console.error("Admin Dashboard API error:", err);
    return NextResponse.json({ error: "Failed to load dashboard metrics" }, { status: 500 });
  }
}