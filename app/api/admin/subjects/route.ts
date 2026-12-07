import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";
import { subjectSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  try {
    const subjects = await prisma.subject.findMany({
      include: {
        course: { include: { department: true } },
        teacher: true,
        _count: {
          select: {
            assignments: true,
            studyMaterials: true,
          },
        },
      },
      orderBy: { subjectId: "asc" },
    });

    return NextResponse.json({ subjects });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch subjects" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const result = subjectSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const subject = await prisma.subject.create({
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

    return NextResponse.json({ success: true, subject }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Subject code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create subject" }, { status: 500 });
  }
}
