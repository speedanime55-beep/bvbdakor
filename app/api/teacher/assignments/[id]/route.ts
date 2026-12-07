import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { assignmentSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({ where: { userId: session.userId } });
    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const body = await req.json();
    const result = assignmentSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const assignment = await prisma.assignment.findFirst({
      where: { id: params.id, teacherId: teacher.id },
      select: { id: true },
    });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

    const subject = await prisma.subject.findFirst({
      where: { id: data.subjectId, teacherId: teacher.id },
      select: { id: true },
    });
    if (!subject) {
      return NextResponse.json({ error: "Unauthorized access to this subject" }, { status: 403 });
    }

    const updated = await prisma.assignment.update({
      where: { id: params.id, teacherId: teacher.id },
      data: {
        assignmentId: data.assignmentId,
        subjectId: data.subjectId,
        title: data.title,
        description: data.description,
        deadline: new Date(data.deadline),
        file: data.file,
      },
    });

    return NextResponse.json({ success: true, assignment: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update assignment" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({ where: { userId: session.userId } });
    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const assignment = await prisma.assignment.findFirst({
      where: { id: params.id, teacherId: teacher.id },
      select: { id: true },
    });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

    await prisma.assignment.delete({
      where: { id: params.id, teacherId: teacher.id },
    });
    return NextResponse.json({ success: true, message: "Assignment deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete assignment" }, { status: 500 });
  }
}
