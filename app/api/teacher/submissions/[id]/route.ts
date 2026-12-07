import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { gradeSubmissionSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({ where: { userId: session.userId } });
    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const body = await req.json();
    const result = gradeSubmissionSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const { marks, feedback, status } = result.data;
    const submission = await prisma.assignmentSubmission.findFirst({
      where: { id: params.id, assignment: { teacherId: teacher.id } },
      select: { id: true },
    });
    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const updated = await prisma.assignmentSubmission.update({
      where: { id: submission.id },
      data: {
        marks,
        feedback,
        status,
      },
      include: {
        student: true,
        assignment: true,
      },
    });

    return NextResponse.json({ success: true, submission: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to grade submission" }, { status: 500 });
  }
}
