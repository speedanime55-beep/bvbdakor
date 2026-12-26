import Groq from "groq-sdk";
import { AIRequestOptions, AIResponse } from "./types";

let client: Groq | null = null;

export function getGroqClient(): Groq {
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });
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
    throw new Error("Invalid JSON returned by Groq");
  }
}

export async function generateTextWithGroq(
  prompt: string,
  options?: AIRequestOptions
): Promise<AIResponse> {
  const groq = getGroqClient();
  const model = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";
  
  const messages: any[] = [];
  if (options?.systemInstruction) {
    messages.push({ role: "system", content: options.systemInstruction });
  }
  messages.push({ role: "user", content: prompt });

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: model,
      temperature: options?.temperature ?? 0.7,
      max_tokens: options?.maxTokens,
    });
    
    const rawText = chatCompletion.choices[0]?.message?.content || "";
    return {
      text: rawText.replace(/<think>[\s\S]*?<\/think>/gi, "").trim(),
      provider: "groq",
      model: model,
    };
  } catch (error: any) {
    console.error("Groq Generation Error:", error);
    throw new Error(error.message || "Failed to generate text with Groq");
  }
}

export async function generateStructuredWithGroq(
  prompt: string,
  schema: any,
  options?: AIRequestOptions
): Promise<any> {
  const groq = getGroqClient();
  const model = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";
  
  const messages: any[] = [];
  if (options?.systemInstruction) {
    messages.push({ role: "system", content: options.systemInstruction });
  }
  messages.push({ role: "user", content: prompt + "\n\nReturn strictly valid JSON only. Do not wrap in markdown tags like `json. Do not include any conversational text." });

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: model,
      response_format: { type: "json_object" },
    });
    
    const outputText = chatCompletion.choices[0]?.message?.content || "{}";
    return parseJsonResponse(outputText);
  } catch (error: any) {
    console.error("Groq Structured Generation Error:", error);
    throw new Error(error.message || "Failed to generate structured text with Groq");
  }
}
