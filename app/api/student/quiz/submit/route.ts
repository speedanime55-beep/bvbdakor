import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return NextResponse.json({ error }, { status: 401 });

    const body = await req.json();
    const { attemptId, answers } = body;

    const attempt = await prisma.quizAttempt.findUnique({
      where: { id: attemptId },
      include: { quiz: { include: { questions: true } } }
    });

    if (!attempt || attempt.studentId !== session.profileId || attempt.status === "completed") {
      return NextResponse.json({ error: "Invalid attempt" }, { status: 400 });
    }

    let correctAnswers = 0;
    let score = 0;
    let totalTime = 0;

    for (const ans of answers) {
      const question = attempt.quiz.questions.find(q => q.id === ans.questionId);
      if (!question) continue;

      const isCorrect = ans.studentAnswer === question.correctAnswer;
      if (isCorrect) {
        correctAnswers++;
        score += question.difficulty === "expert" ? 300 : question.difficulty === "hard" ? 200 : question.difficulty === "medium" ? 150 : 100;
      }

      totalTime += ans.timeTaken || 0;

      const savedAnswer = await prisma.quizAnswer.create({
        data: {
          attemptId,
          questionId: question.id,
          studentAnswer: ans.studentAnswer,
          isCorrect,
          timeTaken: ans.timeTaken || 0
        }
      });

      if (!isCorrect) {
        await prisma.quizMistake.create({
          data: {
            studentId: session.profileId as string || '',
            answerId: savedAnswer.id
          }
        });
      }
    }

    const accuracy = attempt.totalQuestions > 0 ? (correctAnswers / attempt.totalQuestions) * 100 : 0;
    const xpEarned = 10 + (accuracy >= 90 ? 15 : accuracy === 100 ? 25 : 0);

    const completedAttempt = await prisma.quizAttempt.update({
      where: { id: attemptId },
      data: {
        status: "completed",
        correctAnswers,
        score,
        timeSpent: totalTime,
        accuracy,
        xpEarned,
        completedAt: new Date()
      }
    });

    // Update stats
    const stats = await prisma.quizPlayerStats.findUnique({ where: { studentId: session.profileId as string || '' } });
    if (stats) {
      const newStreak = stats.lastQuizDate && (new Date().getTime() - stats.lastQuizDate.getTime() < 1000 * 60 * 60 * 48) ? stats.currentStreak + 1 : 1;
      await prisma.quizPlayerStats.update({
        where: { id: stats.id },
        data: {
          totalQuizzes: stats.totalQuizzes + 1,
          questionsAnswered: stats.questionsAnswered + attempt.totalQuestions,
          correctAnswers: stats.correctAnswers + correctAnswers,
          lastQuizDate: new Date(),
          currentStreak: newStreak,
          longestStreak: Math.max(stats.longestStreak, newStreak)
        }
      });
    } else {
      await prisma.quizPlayerStats.create({
        data: {
          studentId: session.profileId as string || '',
          totalQuizzes: 1,
          questionsAnswered: attempt.totalQuestions,
          correctAnswers,
          currentStreak: 1,
          longestStreak: 1,
          lastQuizDate: new Date()
        }
      });
    }

    return NextResponse.json({ success: true, attempt: completedAttempt });
  } catch (error: any) {
    console.error("Submit quiz error:", error);
    return NextResponse.json({ error: "Failed to submit quiz" }, { status: 500 });
  }
}
