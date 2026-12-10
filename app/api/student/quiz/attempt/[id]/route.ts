import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function GET(req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return error!;

    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: params.id },
      include: {
        quiz: {
          include: {
            questions: {
              select: {
                id: true,
                type: true,
                question: true,
                options: true,
                difficulty: true,
                correctAnswer: true,
                explanation: true,
              },
            },
          },
        },
        answers: true
      }
    });

    if (!attempt || attempt.studentId !== session.profileId) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const isCompleted = attempt.status === "completed";
    const sanitizedAttempt = isCompleted
      ? attempt
      : {
          ...attempt,
          quiz: {
            ...attempt.quiz,
            questions: attempt.quiz.questions.map(({ correctAnswer, explanation, ...rest }) => rest),
          },
        };

    return NextResponse.json({ success: true, attempt: sanitizedAttempt });
  } catch (error: any) {
    console.error("Fetch attempt error:", error);
    return NextResponse.json({ error: "Failed to fetch attempt" }, { status: 500 });
  }
}
