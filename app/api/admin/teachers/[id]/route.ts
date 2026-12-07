import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const teacherId = params.id;
    const body = await req.json();

    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.name || body.email) {
        await tx.user.update({
          where: { id: teacher.userId },
          data: {
            name: body.name || undefined,
            email: body.email ? body.email.toLowerCase() : undefined,
          },
        });
      }

      return tx.teacher.update({
        where: { id: teacherId },
        data: {
          name: body.name || undefined,
          email: body.email ? body.email.toLowerCase() : undefined,
          phone: body.phone,
          departmentId: body.departmentId || undefined,
          isClassTeacher: body.isClassTeacher !== undefined ? body.isClassTeacher : undefined,
          classTeacherCourseId: body.isClassTeacher ? (body.classTeacherCourseId || null) : null,
          classTeacherSemester: body.isClassTeacher && body.classTeacherSemester ? Number(body.classTeacherSemester) : null,
        },
        include: {
          department: true,
        },
      });
    });

    return NextResponse.json({ success: true, teacher: updated });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to update teacher" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const teacherId = params.id;
    const teacher = await prisma.teacher.findUnique({
      where: { id: teacherId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    await prisma.user.delete({
      where: { id: teacher.userId },
    });

    return NextResponse.json({ success: true, message: "Faculty member removed" });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to delete teacher" }, { status: 500 });
  }
}
