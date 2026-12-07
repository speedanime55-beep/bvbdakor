import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const student = await prisma.student.findFirst({
      where: { userId: session.userId },
      include: {
        results: { where: { isPublished: true },
          include: { subject: true, teacher: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });

    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    return NextResponse.json({ results: student.results, student: { semester: student.semester } });
  } catch (err: any) {
    console.error("Student results error:", err);
    return NextResponse.json({ error: "Failed to load results" }, { status: 500 });
  }
}
