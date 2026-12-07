import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { courseSchema } from "@/lib/validations";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = courseSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const updated = await prisma.course.update({
      where: { id: params.id },
      data: result.data,
      include: { department: true },
    });

    return NextResponse.json({ success: true, course: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update course" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await prisma.course.delete({
      where: { id: params.id },
    });
    return NextResponse.json({ success: true, message: "Course deleted" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete course" }, { status: 500 });
  }
}
