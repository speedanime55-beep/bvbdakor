import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { teacherNoticeSchema } from "@/lib/validations";
import {
  getTeacherAssignedClasses,
  listNoticesForTeacher,
  runWithNoticeColumns,
} from "@/lib/noticeHelpers";
import { sendPushToTarget } from "@/lib/fcm";

export async function GET() {
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      select: { id: true, name: true, departmentId: true },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher profile not found" }, { status: 404 });
    }

    const [notices, assignedClasses] = await Promise.all([
      listNoticesForTeacher(teacher.id, teacher.departmentId),
      getTeacherAssignedClasses(teacher.id),
    ]);

    return NextResponse.json({
      notices,
      assignedClasses,
      teacherId: teacher.id,
      teacherName: teacher.name,
    });
  } catch (err) {
    console.error("Teacher notices GET error:", err);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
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

    if (assignedClasses.length === 0) {
      return NextResponse.json(
        { error: "You have no assigned classes. Ask Admin to assign a subject or class first." },
        { status: 403 }
      );
    }

    const isAssigned = assignedClasses.some(
      (c) => c.courseId === courseId && c.semester === semester
    );

    if (!isAssigned) {
      return NextResponse.json(
        {
          error:
            "Forbidden: You can only send notices to your own assigned classes (course & semester).",
        },
        { status: 403 }
      );
    }

    const uniqueCode = `FAC-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    const notice = await runWithNoticeColumns(() =>
      prisma.notice.create({
        data: {
          noticeId: uniqueCode,
          title: title.trim(),
          description: description.trim(),
          createdBy: `${teacher.name} (Faculty)`,
          departmentId: null,
          courseId,
          semester,
          teacherId: teacher.id,
          date: date ? new Date(date) : new Date(),
        },
        include: {
          course: { select: { id: true, courseId: true, courseName: true } },
          teacher: { select: { id: true, name: true } },
        },
      })
    );

    await sendPushToTarget({
      title: `Class Notice: ${notice.title}`,
      body: notice.description,
      type: "notice",
      courseId,
      semester,
      targetRoles: ["STUDENT"],
    }).catch((pushErr) => {
      console.warn("Teacher notice push failed (non-fatal):", pushErr);
    });

    return NextResponse.json({ success: true, notice }, { status: 201 });
  } catch (err) {
    console.error("Teacher notices POST error:", err);
    return NextResponse.json({ error: "Failed to publish class notice" }, { status: 500 });
  }
}
