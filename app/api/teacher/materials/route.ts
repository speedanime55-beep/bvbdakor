import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { studyMaterialSchema } from "@/lib/validations";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        subjects: {
          include: { course: true },
          orderBy: [{ semester: "asc" }, { subjectName: "asc" }],
        },
      },
    });

    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const materials = await prisma.studyMaterial.findMany({
      where: { teacherId: teacher.id },
      include: { subject: { include: { course: true } } },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ materials, subjects: teacher.subjects });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch study materials" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const body = await req.json();
    const result = studyMaterialSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const material = await prisma.studyMaterial.create({
      data: {
        title: data.title,
        description: data.description,
        subjectId: data.subjectId,
        teacherId: teacher.id,
        file: data.file,
      },
      include: { subject: true },
    });

    return NextResponse.json({ success: true, material }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to upload study material" }, { status: 500 });
  }
}
