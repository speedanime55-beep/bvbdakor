import { NextRequest, NextResponse } from "next/server";
import { generateTextWithGemini } from "@/lib/ai/gemini";
import { generateTextWithGroq } from "@/lib/ai/groq";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = body.message || "Say hello and confirm that the AI integration is working.";
    
    // 1. Try Gemini
    try {
      const geminiResponse = await generateTextWithGemini(message);
      return NextResponse.json({
        success: true,
        provider: "gemini",
        response: geminiResponse.text
      });
    } catch (geminiError: any) {
      console.error("Gemini failed in test endpoint:", geminiError.message || geminiError);
      
      // 2. Fallback to Groq
      try {
        const groqResponse = await generateTextWithGroq(message);
        return NextResponse.json({
          success: true,
          provider: "groq",
          response: groqResponse.text
        });
      } catch (groqError: any) {
        console.error("Groq fallback failed in test endpoint:", groqError.message || groqError);
        
        // 4. Clean error message
        return NextResponse.json({
          success: false,
          error: "Both AI providers (Gemini and Groq) failed to respond."
        }, { status: 500 });
      }
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: "Invalid request body" }, { status: 400 });
  }
}
