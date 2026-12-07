import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findFirst({
      where: { userId: session.userId },
    });

    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    const timetable = await prisma.timetable.findMany({
      where: { courseId: student.courseId },
      include: { subject: true, teacher: true },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ timetable });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch timetable" }, { status: 500 });
  }
}
