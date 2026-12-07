import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

    const timetable = await prisma.timetable.findMany({
      where: { teacherId: teacher.id },
      include: { subject: true, course: true },
      orderBy: [{ day: "asc" }, { startTime: "asc" }],
    });

    return NextResponse.json({ timetable });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch timetable" }, { status: 500 });
  }
}
