import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    gemini: process.env.GEMINI_API_KEY ? "connected" : "error",
    groq: process.env.GROQ_API_KEY ? "connected" : "error",
    primary: process.env.AI_PRIMARY_PROVIDER || "gemini",
    fallback: process.env.AI_FALLBACK_PROVIDER || "groq"
  });
}
