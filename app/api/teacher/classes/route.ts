import { NextRequest, NextResponse } from "next/server";
import { requireTeacher } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireTeacher();
  if (error || !session) return error;

  try {
    const teacher = await prisma.teacher.findFirst({
      where: { userId: session.userId },
      include: {
        subjects: {
          include: {
            course: {
              include: {
                students: true,
              },
            },
          },
        },
      },
    });

    if (!teacher) {
      return NextResponse.json({ error: "Teacher not found" }, { status: 404 });
    }

    return NextResponse.json({ subjects: teacher.subjects });
  } catch (err: any) {
    return NextResponse.json({ error: "Failed to fetch classes" }, { status: 500 });
  }
}
