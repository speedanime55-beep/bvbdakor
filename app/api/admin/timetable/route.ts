import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const timetables = await prisma.timetable.findMany({
      include: {
        course: true,
        subject: true,
        teacher: true,
      },
      orderBy: { day: "asc" },
    });
    return NextResponse.json({ timetables });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch timetables" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const { courseId, subjectId, teacherId, day, startTime, endTime, room } = body;

    if (!courseId || !subjectId || !teacherId || !day || !startTime || !endTime || !room) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const newTimetable = await prisma.timetable.create({
      data: {
        courseId,
        subjectId,
        teacherId,
        day,
        startTime,
        endTime,
        room,
      },
    });

    // Create Audit Log
    await prisma.timetableAudit.create({
      data: {
        timetableId: newTimetable.id,
        courseId,
        subjectId,
        action: "CREATE",
        performedBy: session.userId,
        performedByName: session.name || "Unknown",
        performedByRole: session.role,
        changes: JSON.stringify(newTimetable),
      },
    });

    return NextResponse.json({ success: true, timetable: newTimetable }, { status: 201 });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create timetable" }, { status: 500 });
  }
}
