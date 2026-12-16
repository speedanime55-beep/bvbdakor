import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { studentSchema } from "@/lib/validations";
import { ensureStudentCategoryColumn, normalizeStudentCategory } from "@/lib/studentCategories";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await ensureStudentCategoryColumn();
    const studentId = params.id;
    const body = await req.json();

    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.name || body.email) {
        await tx.user.update({
          where: { id: student.userId },
          data: {
            name: body.name || undefined,
            email: body.email ? body.email.toLowerCase() : undefined,
          },
        });
      }

      return tx.student.update({
        where: { id: studentId },
        data: {
          name: body.name || undefined,
          email: body.email ? body.email.toLowerCase() : undefined,
          phone: body.phone,
          departmentId: body.departmentId || undefined,
          courseId: body.courseId || undefined,
          semester: body.semester ? Number(body.semester) : undefined,
          year: body.year ? Number(body.year) : undefined,
          category: body.category !== undefined ? normalizeStudentCategory(body.category) : undefined,
          address: body.address,
        },
        include: {
          department: true,
          course: true,
        },
      });
    });

    return NextResponse.json({ success: true, student: updated });
  } catch (err: any) {
    console.error("Student update error:", err);
    return NextResponse.json({ error: "Failed to update student." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await ensureStudentCategoryColumn();
    const studentId = params.id;
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Deleting the associated User record will cascade-delete the Student record and all related data
    await prisma.user.delete({
      where: { id: student.userId },
    });

    return NextResponse.json({ success: true, message: "Student deleted successfully" });
  } catch (err: any) {
    console.error("Student delete error:", err);
    return NextResponse.json({ error: "Failed to delete student record" }, { status: 500 });
  }
}
