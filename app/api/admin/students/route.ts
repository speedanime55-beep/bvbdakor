import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { studentSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth";
import { ensureStudentCategoryColumn, normalizeStudentCategory } from "@/lib/studentCategories";

export async function GET(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error || !session) return error!;

  const isSuperAdmin = session.role === "SUPER_ADMIN";

  try {
    await ensureStudentCategoryColumn();
    const students = await prisma.student.findMany({
      include: {
        department: true,
        course: true,
        _count: {
          select: {
            submissions: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ students, isSuperAdmin });
  } catch (err: any) {
    console.error("Students GET error:", err);
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    await ensureStudentCategoryColumn();
    const body = await req.json();
    const result = studentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid student data." },
        { status: 400 }
      );
    }

    const data = result.data;
    const defaultPassword = data.password || "student123";
    const passwordHash = await hashPassword(defaultPassword);

    // Create User record and Student profile in transaction
    const newStudent = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash,
          role: "STUDENT",
        },
      });

      const student = await tx.student.create({
        data: {
          studentId: data.studentId,
          name: data.name,
          email: data.email.toLowerCase(),
          phone: data.phone,
          departmentId: data.departmentId,
          courseId: data.courseId,
          semester: data.semester,
          year: data.year,
          enrollmentNumber: data.enrollmentNumber,
          category: normalizeStudentCategory(data.category),
          address: data.address,
          userId: user.id,
        },
        include: {
          department: true,
          course: true,
        },
      });

      return student;
    });

    return NextResponse.json({ success: true, student: newStudent }, { status: 201 });
  } catch (err: any) {
    console.error("Student create error:", err);
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Student ID, Email or Enrollment Number already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to create student record" }, { status: 500 });
  }
}
