import { NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";
import { listNoticesWithDepartment } from "@/lib/noticeHelpers";

export async function GET() {
  const { session, error } = await requireTeacher();
  if (error || !session) return error!;

  try {
    const teacher = await prisma.teacher.findUnique({
      where: { userId: session.userId },
      select: { departmentId: true },
    });

    const notices = await listNoticesWithDepartment(teacher?.departmentId || null);
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("Teacher notices GET error:", err);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}
