import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { listNoticesWithDepartment } from "@/lib/noticeHelpers";

export async function GET() {
  const { session, error } = await requireStudent();
  if (error || !session) return error!;

  try {
    const student = await prisma.student.findUnique({
      where: { userId: session.userId },
      select: { departmentId: true },
    });

    const notices = await listNoticesWithDepartment(student?.departmentId || null);
    return NextResponse.json({ notices });
  } catch (err) {
    console.error("Student notices GET error:", err);
    return NextResponse.json({ error: "Failed to fetch notices" }, { status: 500 });
  }
}
