import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { teacherNoticeSchema } from "@/lib/validations";
import { getTeacherAssignedClasses, runWithNoticeColumns } from "@/lib/noticeHelpers";

export async function PUT(req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      select: { id: true, name: true },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const existing = await runWithNoticeColumns(() =>
      prisma.notice.findUnique({ where: { id: params.id } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }
    if (!existing.teacherId || existing.teacherId !== teacher.id) {
      return NextResponse.json(
        { error: "Forbidden: You can only edit notices you published." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = teacherNoticeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid notice data" },
        { status: 400 }
      );
    }

    const { title, description, courseId, semester, date } = parsed.data;
    const assignedClasses = await getTeacherAssignedClasses(teacher.id);
    const isAssigned = assignedClasses.some(
      (c) => c.courseId === courseId && c.semester === semester
    );
    if (!isAssigned) {
      return NextResponse.json(
        { error: "Forbidden: You can only target your own assigned classes." },
        { status: 403 }
      );
    }

    const updated = await runWithNoticeColumns(() =>
      prisma.notice.update({
        where: { id: params.id },
        data: {
          title: title.trim(),
          description: description.trim(),
          courseId,
          semester,
          date: date ? new Date(date) : undefined,
        },
        include: {
          course: { select: { id: true, courseId: true, courseName: true } },
          teacher: { select: { id: true, name: true } },
        },
      })
    );

    return NextResponse.json({ success: true, notice: updated });
  } catch (err) {
    console.error("Teacher notice PUT error:", err);
    return NextResponse.json({ error: "Failed to update notice" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      select: { id: true },
    });
    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const existing = await runWithNoticeColumns(() =>
      prisma.notice.findUnique({ where: { id: params.id } })
    );
    if (!existing) {
      return NextResponse.json({ error: "Notice not found" }, { status: 404 });
    }
    if (!existing.teacherId || existing.teacherId !== teacher.id) {
      return NextResponse.json(
        { error: "Forbidden: You can only delete notices you published." },
        { status: 403 }
      );
    }

    await prisma.notice.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Teacher notice DELETE error:", err);
    return NextResponse.json({ error: "Failed to delete notice" }, { status: 500 });
  }
}
