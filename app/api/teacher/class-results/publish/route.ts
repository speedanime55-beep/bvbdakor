import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const { examName } = await req.json();

    if (!examName) {
      return NextResponse.json({ error: "Exam Name is required" }, { status: 400 });
    }

    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.userId },
    });

    if (!teacher || !teacher.isClassTeacher || !teacher.classTeacherCourseId) {
      return NextResponse.json({ error: "Unauthorized. You are not assigned as a Class Teacher." }, { status: 403 });
    }

    // A class teacher publishes results for all students in their assigned course and semester
    // We find all subjects for that course and semester
    const subjects = await prisma.subject.findMany({
      where: {
        courseId: teacher.classTeacherCourseId,
        semester: teacher.classTeacherSemester || undefined,
      },
    });

    const subjectIds = subjects.map(s => s.id);

    // Publish results for those subjects and exam name
    const updated = await prisma.result.updateMany({
      where: {
        subjectId: { in: subjectIds },
        examName: examName,
      },
      data: {
        isPublished: true,
      },
    });

    return NextResponse.json({ success: true, count: updated.count });
  } catch (err: any) {
    console.error("Failed to publish class results:", err);
    return NextResponse.json({ error: "Failed to publish class results" }, { status: 500 });
  }
}
