import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { assignmentSchema } from "@/lib/validations";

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

    const assignments = await prisma.assignment.findMany({
      where: { teacherId: teacher.id },
      include: {
        subject: { include: { course: true } },
        submissions: {
          include: { student: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ assignments, subjects: teacher.subjects });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch assignments" }, { status: 500 });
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
    const result = assignmentSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: result.error.issues[0]?.message }, { status: 400 });
    }

    const data = result.data;
    const assignment = await prisma.assignment.create({
      data: {
        assignmentId: data.assignmentId,
        teacherId: teacher.id,
        subjectId: data.subjectId,
        title: data.title,
        description: data.description,
        deadline: new Date(data.deadline),
        file: data.file || null,
      },
      include: {
        subject: true,
      },
    });

    return NextResponse.json({ success: true, assignment }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "Assignment ID already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create assignment" }, { status: 500 });
  }
}
