import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = params;
    const body = await req.json();
    const { courseId, subjectId, teacherId, day, startTime, endTime, room } = body;

    const existingTimetable = await prisma.timetable.findUnique({ where: { id } });
    if (!existingTimetable) {
      return NextResponse.json({ error: "Timetable not found" }, { status: 404 });
    }

    const updatedTimetable = await prisma.timetable.update({
      where: { id },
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
        timetableId: id,
        courseId: updatedTimetable.courseId,
        subjectId: updatedTimetable.subjectId,
        action: "UPDATE",
        performedBy: session.userId,
        performedByName: session.name || "Unknown",
        performedByRole: session.role,
        changes: JSON.stringify({ old: existingTimetable, new: updatedTimetable }),
      },
    });

    return NextResponse.json({ success: true, timetable: updatedTimetable });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update timetable" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = params;

    const existingTimetable = await prisma.timetable.findUnique({ where: { id } });
    if (!existingTimetable) {
      return NextResponse.json({ error: "Timetable not found" }, { status: 404 });
    }

    await prisma.timetable.delete({
      where: { id },
    });

    // Create Audit Log
    await prisma.timetableAudit.create({
      data: {
        timetableId: id,
        courseId: existingTimetable.courseId,
        subjectId: existingTimetable.subjectId,
        action: "DELETE",
        performedBy: session.userId,
        performedByName: session.name || "Unknown",
        performedByRole: session.role,
        changes: JSON.stringify(existingTimetable),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete timetable" }, { status: 500 });
  }
}
