import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return error!;

    if (!session.profileId) {
      return NextResponse.json({ error: "Student profile not found" }, { status: 400 });
    }

    const quizId = params.id;
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: { questions: true }
    });

    if (!quiz) return NextResponse.json({ error: "Quiz not found" }, { status: 404 });

    const attempt = await prisma.quizAttempt.create({
      data: {
        quizId,
        studentId: session.profileId as string,
        status: "in_progress",
        totalQuestions: quiz.questions.length,
      }
    });

    return NextResponse.json({ success: true, attemptId: attempt.id });
  } catch (error: any) {
    console.error("Start quiz error:", error);
    return NextResponse.json({ error: "Failed to start quiz" }, { status: 500 });
  }
}
