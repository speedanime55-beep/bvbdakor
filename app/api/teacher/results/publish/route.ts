import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const { subjectId, examName } = await req.json();

    if (!subjectId || !examName) {
      return NextResponse.json({ error: "Subject and Exam Name are required" }, { status: 400 });
    }

    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.userId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    // Publish results for this teacher, subject, and exam
    const updated = await prisma.result.updateMany({
      where: {
        teacherId: teacher.id,
        subjectId: subjectId,
        examName: examName,
      },
      data: {
        isPublished: true,
      },
    });

    return NextResponse.json({ success: true, count: updated.count });
  } catch (err: any) {
    console.error("Failed to publish results:", err);
    return NextResponse.json({ error: "Failed to publish results" }, { status: 500 });
  }
}
