import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { teacherSchema } from "@/lib/validations";
import { hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const teachers = await prisma.teacher.findMany({
      include: {
        department: true,
        subjects: true,
        _count: {
          select: {
            subjects: true,
            assignments: true,
            studyMaterials: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ teachers });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch teachers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = teacherSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message || "Invalid teacher data." },
        { status: 400 }
      );
    }

    const data = result.data;
    const defaultPassword = data.password || "teacher123";
    const passwordHash = await hashPassword(defaultPassword);

    const newTeacher = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: data.name,
          email: data.email.toLowerCase(),
          passwordHash,
          role: "TEACHER",
        },
      });

      return tx.teacher.create({
        data: {
          teacherId: data.teacherId,
          name: data.name,
          email: data.email.toLowerCase(),
          phone: data.phone,
          departmentId: data.departmentId,
          userId: user.id,
        },
        include: {
          department: true,
        },
      });
    });

    return NextResponse.json({ success: true, teacher: newTeacher }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json(
        { error: "Teacher ID or Email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json({ error: "Failed to register faculty member" }, { status: 500 });
  }
}
