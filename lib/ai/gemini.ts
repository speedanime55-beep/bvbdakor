import { GoogleGenAI } from "@google/genai";
import { AIProviderConfig, AIRequestOptions, AIResponse } from "./types";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  }
  return client;
}

function parseJsonResponse(outputText: string): any {
  const withoutThink = outputText.replace(/<think>[\s\S]*?<\/think>/gi, "");
  const cleaned = withoutThink.replace(/```json/gi, "").replace(/```/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const firstBrace = cleaned.indexOf("{");
    const firstBracket = cleaned.indexOf("[");
    if (firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)) {
      const lastBracket = cleaned.lastIndexOf("]");
      if (lastBracket > firstBracket) {
        return JSON.parse(cleaned.slice(firstBracket, lastBracket + 1));
      }
    }
    const lastBrace = cleaned.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1));
    }
    throw new Error("Invalid JSON returned by Gemini");
  }
}

export async function generateTextWithGemini(
  prompt: string,
  options?: AIRequestOptions
): Promise<AIResponse> {
  const genAI = getGeminiClient();
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
  
  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
      config: options?.systemInstruction
        ? { systemInstruction: options.systemInstruction }
        : undefined,
    });
    
    return {
      text: response.text || "",
      provider: "gemini",
      model: model,
    };
  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    throw new Error(error.message || "Failed to generate text with Gemini");
  }
}

export async function generateStructuredWithGemini(
  prompt: string,
  schema: any, // zod schema in practice or json schema
  options?: AIRequestOptions
): Promise<any> {
  const genAI = getGeminiClient();
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        ...(options?.systemInstruction ? { systemInstruction: options.systemInstruction } : {}),
      },
    });

    const outputText = response.text || "{}";
    return parseJsonResponse(outputText);
  } catch (error: any) {
    console.error("Gemini Structured Generation Error:", error);
    throw new Error(error.message || "Failed to generate structured text with Gemini");
  }
}
