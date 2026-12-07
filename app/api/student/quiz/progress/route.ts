import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return NextResponse.json({ error }, { status: 401 });

    const stats = await prisma.quizPlayerStats.findUnique({
      where: { studentId: session.profileId as string || '' }
    });

    const recentAttempts = await prisma.quizAttempt.findMany({
      where: { studentId: session.profileId as string || '', status: "completed" },
      orderBy: { completedAt: "desc" },
      take: 5,
      include: { quiz: true }
    });

    return NextResponse.json({ success: true, stats, recentAttempts });
  } catch (error: any) {
    console.error("Fetch progress error:", error);
    return NextResponse.json({ error: "Failed to fetch progress" }, { status: 500 });
  }
}
