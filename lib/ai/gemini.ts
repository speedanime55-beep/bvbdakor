import { GoogleGenAI } from "@google/genai";
import { AIProviderConfig, AIRequestOptions, AIResponse } from "./types";

let client: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  if (!client) {
    client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
  }
  return client;
}

export async function generateTextWithGemini(
  prompt: string,
  options?: AIRequestOptions
): Promise<AIResponse> {
  const genAI = getGeminiClient();
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  
  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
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
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: prompt,
    });

    const outputText = response.text || "{}";
    const cleanedText = outputText.replace(/```json/gi, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error: any) {
    console.error("Gemini Structured Generation Error:", error);
    throw new Error(error.message || "Failed to generate structured text with Gemini");
  }
}
