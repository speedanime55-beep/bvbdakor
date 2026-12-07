import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { subjectSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = subjectSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const updated = await prisma.subject.update({
      where: { id: params.id },
      data: {
        subjectId: data.subjectId,
        subjectName: data.subjectName,
        courseId: data.courseId,
        semester: data.semester,
        teacherId: data.teacherId || null,
      },
      include: {
        course: true,
        teacher: true,
      },
    });

    return NextResponse.json({ success: true, subject: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update subject" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.subject.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, message: "Subject deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete subject" }, { status: 500 });
  }
}
