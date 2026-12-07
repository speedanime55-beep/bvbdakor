import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { prisma } from "@/lib/db";
import { generateStructured } from "@/lib/ai/ai-service";
import { z } from "zod";

const QuizSchema = z.object({
  title: z.string(),
  topic: z.string(),
  difficulty: z.string(),
  questions: z.array(
    z.object({
      type: z.string(),
      question: z.string(),
      options: z.array(z.string()),
      correctAnswer: z.string(),
      explanation: z.string()
    })
  )
});

export async function POST(req: Request) {
  try {
    const { session, error } = await requireStudent();
    if (error || !session) return NextResponse.json({ error }, { status: 401 });

    const body = await req.json();
    const { topic, difficulty, count } = body;

    if (!topic || !difficulty || !count) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const prompt = `Create a ${difficulty} difficulty quiz about "${topic}" with ${count} questions. 
    Make the questions educational and accurate.
    Each question must be multiple choice with exactly 4 options.
    Ensure the correctAnswer matches one of the options exactly.
    Include a helpful explanation for why the correct answer is correct.
    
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

    // Save to DB
    const quiz = await prisma.quiz.create({
      data: {
        title: aiResult.title,
        topic: aiResult.topic,
        difficulty: aiResult.difficulty,
        type: "ai",
        questions: {
          create: aiResult.questions.map((q: any) => ({
            type: q.type || "mcq",
            question: q.question,
            options: JSON.stringify(q.options),
            correctAnswer: q.correctAnswer,
            explanation: q.explanation,
            difficulty: aiResult.difficulty
          }))
        }
      }
    });

    return NextResponse.json({ success: true, quizId: quiz.id });
  } catch (error: any) {
    console.error("Quiz generation error:", error);
    return NextResponse.json(
      { error: "Failed to generate quiz. Please try again later." },
      { status: 500 }
    );
  }
}
