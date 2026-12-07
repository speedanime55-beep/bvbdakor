import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findFirst({ where: { userId: session.userId } });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const materials = await prisma.studyMaterial.findMany({
      where: { subject: { courseId: student.courseId, semester: student.semester } },
      include: { subject: true, teacher: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ materials });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch materials" }, { status: 500 });
  }
}
