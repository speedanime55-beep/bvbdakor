import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ensureRuntimeSchema } from "@/lib/ensureSchema";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const token = typeof body?.token === "string" ? body.token.trim() : "";
    const platform =
      typeof body?.platform === "string" && body.platform.trim()
        ? body.platform.trim().slice(0, 32)
        : "android";

    if (!token || token.length < 20) {
      return NextResponse.json({ error: "Valid FCM token is required" }, { status: 400 });
    }

    await ensureRuntimeSchema();

    let departmentId: string | null = session.departmentId || null;
    let courseId: string | null = session.courseId || null;
    let semester: number | null =
      typeof session.semester === "number" ? session.semester : null;

    if (session.role === "STUDENT") {
      const stu = await prisma.student.findUnique({
        where: { userId: session.userId },
        select: { departmentId: true, courseId: true, semester: true },
      });
      if (stu) {
        departmentId = stu.departmentId;
        courseId = stu.courseId;
        semester = stu.semester;
      }
    } else if (session.role === "TEACHER") {
      const tch = await prisma.teacher.findUnique({
        where: { userId: session.userId },
        select: { departmentId: true },
      });
      if (tch) {
        departmentId = tch.departmentId;
      }
    }

    await prisma.deviceToken.upsert({
      where: { token },
      update: {
        userId: session.userId,
        role: session.role,
        departmentId,
        courseId,
        semester,
        platform,
      },
      create: {
        token,
        userId: session.userId,
        role: session.role,
        departmentId,
        courseId,
        semester,
        platform,
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("FCM token register error:", err);
    return NextResponse.json(
      { error: "Failed to register notification token" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await ensureRuntimeSchema();
    const body = await req.json().catch(() => ({}));
    const token = typeof body?.token === "string" ? body.token.trim() : "";

    if (token) {
      await prisma.deviceToken.deleteMany({
        where: { token, userId: session.userId },
      });
    } else {
      await prisma.deviceToken.deleteMany({
        where: { userId: session.userId },
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("FCM token delete error:", err);
    return NextResponse.json(
      { error: "Failed to unregister notification token" },
      { status: 500 }
    );
  }
}
