import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { generateStructuredResponse } from "@/lib/ai/ai-service";
import { z } from "zod";

const quizRequestSchema = z.object({
  subject: z.string(),
  topic: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
  questionCount: z.number().min(3).max(10)
});

const quizResponseSchema = z.object({
  title: z.string(),
  questions: z.array(z.object({
    question: z.string(),
    options: z.array(z.string()),
    correctAnswer: z.number(),
    explanation: z.string()
  }))
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const result = quizRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request parameters" }, { status: 400 });
    }

    const { subject, topic, difficulty, questionCount } = result.data;

    const prompt = 'Generate a multiple choice quiz about ' + subject + ', specifically focusing on ' + topic + '.\nDifficulty: ' + difficulty + '\nNumber of questions: ' + questionCount;
    
    const quiz = await generateStructuredResponse(
      prompt,
      quizResponseSchema,
      session.userId,
      "quiz_generation"
    );

    return NextResponse.json({ quiz });
  } catch (err: any) {
    console.error("AI Quiz Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to generate quiz. Please try again later." },
      { status: 500 }
    );
  }
}
