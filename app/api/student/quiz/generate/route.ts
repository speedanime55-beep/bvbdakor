import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { generateStructured } from "@/lib/ai/ai-service";
import { z } from "zod";

const QuizSchema = z.object({
  title: z.string().min(1),
  topic: z.string().min(1),
  difficulty: z.string().min(1),
  questions: z
    .array(
      z.object({
        type: z.string().optional().default("mcq"),
        question: z.string().min(1),
        options: z.array(z.string().min(1)).min(2),
        correctAnswer: z.string().min(1),
        explanation: z.string().optional().default("")
      })
    )
    .min(1)
});

export async function POST(req: Request) {
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return error!;

    const body = await req.json();
    const topic = typeof body?.topic === "string" ? body.topic.trim() : "";
    const difficulty = typeof body?.difficulty === "string" ? body.difficulty.trim() : "medium";
    const questionCount = Math.min(Math.max(Number(body?.count) || 5, 1), 20);

    if (!topic) {
      return NextResponse.json({ error: "Please enter a topic." }, { status: 400 });
    }

    const prompt = `Create a ${difficulty} difficulty quiz about "${topic}" with ${questionCount} questions. 
    Make the questions educational and accurate.
    Each question must be multiple choice with exactly 4 options.
    Ensure the correctAnswer matches one of the options verbatim.
    Include a concise explanation for why the correct answer is correct.
    
    You MUST return ONLY a valid JSON object matching exactly this structure, with no markdown formatting:
    {
      "title": "Quiz Title",
      "topic": "${topic}",
      "difficulty": "${difficulty}",
      "questions": [
        {
          "type": "mcq",
          "question": "Question text",
          "options": ["Option A", "Option B", "Option C", "Option D"],
          "correctAnswer": "Option A",
          "explanation": "Why this is correct"
        }
      ]
    }`;

    const aiResult = await generateStructured(
      prompt,
      QuizSchema,
      session.userId,
      "quiz_arena"
    );

    const normalizedQuestions = aiResult.questions.slice(0, questionCount).map((q: any) => {
      const options = Array.isArray(q.options) ? q.options.map((opt: any) => String(opt)) : [];
      const correctAnswer = options.includes(q.correctAnswer)
        ? q.correctAnswer
        : options[0] || String(q.correctAnswer);
      return {
        type: q.type || "mcq",
        question: String(q.question),
        options: JSON.stringify(options),
        correctAnswer,
        explanation: String(q.explanation || ""),
        difficulty: aiResult.difficulty || difficulty
      };
    });

    // Save to DB
    const quiz = await prisma.quiz.create({
      data: {
        title: aiResult.title,
        topic: aiResult.topic || topic,
        difficulty: aiResult.difficulty || difficulty,
        type: "ai",
        questions: {
          create: normalizedQuestions
        }
      }
    });

    return NextResponse.json({ success: true, quizId: quiz.id });
  } catch (error: any) {
    console.error("Quiz generation error:", error);
    const message = error?.message || "Failed to generate quiz. Please try again later.";
    const status = message.includes("Daily AI usage limit") ? 429 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
