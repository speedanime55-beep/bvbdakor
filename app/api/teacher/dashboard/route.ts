import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { ensureRuntimeSchema } from "@/lib/ensureSchema";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    await ensureRuntimeSchema();
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        department: true,
        subjects: {
          include: {
            course: true,
            assignments: { include: { submissions: true } },
          },
        },
      },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher record not found" }, { status: 404 });
    }

    const subjectIds = teacher.subjects.map((s) => s.id);
    const courseIds = teacher.subjects.map((s) => s.courseId);

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const currentDay = days[new Date().getDay()];

    const [totalStudents, totalSubmissions, todayClasses, materialsCount, events] = await Promise.all([
      prisma.student.count({
        where: { courseId: { in: courseIds } },
      }),
      prisma.assignmentSubmission.count({
        where: { assignment: { teacherId: teacher.id }, status: "SUBMITTED" },
      }),
      prisma.timetable.findMany({
        where: { teacherId: teacher.id, day: currentDay },
        include: { course: true, subject: true },
      }),
      prisma.studyMaterial.count({
        where: { teacherId: teacher.id },
      }),
      prisma.event.findMany({
        where: { date: { gte: new Date() } },
        orderBy: { date: "asc" },
        take: 3,
      }),
    ]);

    return NextResponse.json({
      teacher,
      events,
      stats: {
        assignedClasses: teacher.subjects.length,
        totalStudents,
        mySubjects: teacher.subjects.length,
        pendingSubmissions: totalSubmissions,
        materialsUploaded: materialsCount,
        todayClassesCount: todayClasses.length,
      },
      todaySchedule: todayClasses,
    });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to load teacher dashboard" }, { status: 500 });
  }
}
