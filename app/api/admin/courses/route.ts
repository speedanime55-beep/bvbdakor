import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { courseSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const courses = await prisma.course.findMany({
      include: {
        department: true,
        subjects: true,
        _count: {
          select: {
            subjects: true,
            students: true,
          },
        },
      },
      orderBy: { courseName: "asc" },
    });
    return NextResponse.json({ courses });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch courses" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = courseSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const course = await prisma.course.create({
      data: result.data,
      include: { department: true },
    });

    return NextResponse.json({ success: true, course }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Course Code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create course" }, { status: 500 });
  }
}
