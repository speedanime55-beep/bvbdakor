import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return NextResponse.json({ error }, { status: 401 });

    const mistakes = await prisma.quizMistake.findMany({
      where: { studentId: session.profileId as string || '', resolved: false },
      include: {
        answer: {
          include: {
            question: true
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json({ success: true, mistakes });
  } catch (error: any) {
    console.error("Fetch mistakes error:", error);
    return NextResponse.json({ error: "Failed to fetch mistakes" }, { status: 500 });
  }
}
