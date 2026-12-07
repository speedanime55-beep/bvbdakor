import { NextRequest, NextResponse } from "next/server";
import { requireStudent } from "@/lib/session";
import { generateText } from "@/lib/ai/ai-service";
import { z } from "zod";

const studyRequestSchema = z.object({
  message: z.string().min(1, "Message is required").max(1000),
  history: z.array(z.object({
    role: z.enum(["user", "model"]),
    content: z.string()
  })).optional()
});

export async function POST(req: NextRequest) {
  const { session, error } = await requireStudent();
  if (error || !session) return error;

  try {
    const body = await req.json();
    const result = studyRequestSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ error: "Invalid request parameters" }, { status: 400 });
    }

    const { message, history } = result.data;

    let promptContext = "";
    if (history && Array.isArray(history) && history.length > 0) {
      promptContext = "Previous conversation context:\\n";
      history.slice(-5).forEach(msg => {
        promptContext += (msg.role === 'user' ? 'Student' : 'AI') + ': ' + msg.content + '\n';
      });
      promptContext += "\nStudent's new message:\n";
    }

    const fullPrompt = 'You are an AI Study Buddy for a college student at Bharatiy Vidhya Bhavan Dakor. Be helpful, encouraging, and clear. Explain concepts simply. If they ask for a quiz or summary, provide it.\n\n' + promptContext + message;

    const responseText = await generateText(
      fullPrompt,
      session.userId,
      "study_buddy"
    );

    return NextResponse.json({ response: responseText });
  } catch (err: any) {
    console.error("AI Study Error:", err);
    return NextResponse.json(
      { error: err.message || "Failed to process your request. Please try again later." },
      { status: 500 }
    );
  }
}
