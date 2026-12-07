import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const { id } = params;
    const body = await req.json();
    const { day, startTime, endTime, room } = body;

    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    const existingTimetable = await prisma.timetable.findUnique({
      where: { id },
    });

    if (!existingTimetable) {
      return NextResponse.json({ error: "Timetable not found" }, { status: 404 });
    }

    if (existingTimetable.teacherId !== teacher.id) {
      return NextResponse.json({ error: "Forbidden: Not your timetable" }, { status: 403 });
    }

    const updatedTimetable = await prisma.timetable.update({
      where: { id },
      data: {
        day: day || existingTimetable.day,
        startTime: startTime || existingTimetable.startTime,
        endTime: endTime || existingTimetable.endTime,
        room: room || existingTimetable.room,
      },
    });

    // Create Audit Log
    await prisma.timetableAudit.create({
      data: {
        timetableId: id,
        courseId: updatedTimetable.courseId,
        subjectId: updatedTimetable.subjectId,
        action: "UPDATE",
        performedBy: session.userId || session.userId,
        performedByName: session.name || "Teacher",
        performedByRole: session.role || "TEACHER",
        changes: JSON.stringify({ old: existingTimetable, new: updatedTimetable }),
      },
    });

    return NextResponse.json({ success: true, timetable: updatedTimetable });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update timetable" }, { status: 500 });
  }
}
