import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { generateStructuredResponse } from "@/lib/ai/ai-service";
import { z } from "zod";

const quizRequestSchema = z.object({
  subject: z.string().trim().min(1),
  topic: z.string().trim().min(1),
  difficulty: z.enum(["easy", "medium", "hard"]),
  questionCount: z.coerce.number().min(3).max(10)
});

const quizResponseSchema = z.object({
  title: z.string().min(1),
  questions: z.array(z.object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2),
    correctAnswer: z.number().int().min(0),
    explanation: z.string()
  })).min(1)
});

function resolveCorrectIndex(rawAnswer: unknown, options: string[]): number {
  if (typeof rawAnswer === "number" && Number.isFinite(rawAnswer)) {
    const idx = Math.trunc(rawAnswer);
    if (idx >= 0 && idx < options.length) return idx;
    if (idx >= 1 && idx <= options.length) return idx - 1;
    return 0;
  }
  const str = String(rawAnswer ?? "").trim();
  if (!str) return 0;
  if (/^\d+$/.test(str)) {
    const idx = Number(str);
    if (idx >= 0 && idx < options.length) return idx;
    if (idx >= 1 && idx <= options.length) return idx - 1;
  }
  const upper = str.toUpperCase();
  const letterMap: Record<string, number> = { A: 0, B: 1, C: 2, D: 3 };
  if (upper in letterMap && letterMap[upper] < options.length) {
    return letterMap[upper];
  }
  const exactIdx = options.findIndex((o) => o.toLowerCase() === str.toLowerCase());
  return exactIdx >= 0 ? exactIdx : 0;
}

function buildQuizValidator(fallbackTitle: string, requestedCount: number) {
  return z.preprocess((raw: any) => {
    let source = raw;
    if (Array.isArray(source)) {
      source = { title: fallbackTitle, questions: source };
    } else if (source && typeof source === "object") {
      if (source.quiz && typeof source.quiz === "object") {
        source = source.quiz;
      } else if (source.data && typeof source.data === "object") {
        source = source.data;
      }
    }

    if (!source || typeof source !== "object") {
      return raw;
    }

    const rawQuestions =
      (Array.isArray(source.questions) && source.questions) ||
      (Array.isArray(source.items) && source.items) ||
      (Array.isArray(source.mcqs) && source.mcqs) ||
      (Array.isArray(source.quiz) && source.quiz) ||
      [];

    const questions = rawQuestions.slice(0, requestedCount).map((q: any) => {
      const options = Array.isArray(q?.options)
        ? q.options.map((opt: any) => String(opt ?? "").trim()).filter(Boolean)
        : Array.isArray(q?.choices)
        ? q.choices.map((opt: any) => String(opt ?? "").trim()).filter(Boolean)
        : [];

      const safeOptions = options.length >= 2 ? options : ["Option A", "Option B", "Option C", "Option D"];
      const correctIdx = resolveCorrectIndex(q?.correctAnswer ?? q?.answer ?? q?.correctOption, safeOptions);

      return {
        question: String(q?.question ?? q?.prompt ?? "").trim(),
        options: safeOptions,
        correctAnswer: correctIdx,
        explanation: String(q?.explanation ?? q?.reason ?? "").trim() || `Correct option: ${safeOptions[correctIdx]}`,
      };
    });

    const title = String(source.title ?? source.quizTitle ?? source.name ?? "").trim() || fallbackTitle;
    return { title, questions };
  }, quizResponseSchema);
}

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
    const fallbackTitle = `${subject}: ${topic} (${difficulty.toUpperCase()})`;

    const prompt = `Generate a multiple choice quiz about "${subject}", specifically focusing on "${topic}".
Difficulty: ${difficulty}
Number of questions: ${questionCount}

Return ONLY a single valid JSON object (NOT a top-level array, NO markdown code fences) with this exact structure:
{
  "title": "${fallbackTitle}",
  "questions": [
    {
      "question": "Clear question text?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Concise explanation of why the correct option is right."
    }
  ]
}
Rules:
- "options" MUST contain 4 non-empty strings.
- "correctAnswer" MUST be a 0-based integer index (0, 1, 2, or 3).
- Return exactly ${questionCount} questions.`;

    const quiz = await generateStructuredResponse(
      prompt,
      buildQuizValidator(fallbackTitle, questionCount),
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
