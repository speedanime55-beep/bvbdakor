import Groq from "groq-sdk";
import { AIRequestOptions, AIResponse } from "./types";

let client: Groq | null = null;

export function getGroqClient(): Groq {
  if (!client) {
    client = new Groq({ apiKey: process.env.GROQ_API_KEY || "" });
  }
  return client;
}

export async function generateTextWithGroq(
  prompt: string,
  options?: AIRequestOptions
): Promise<AIResponse> {
  const groq = getGroqClient();
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
  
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
    
    return {
      text: chatCompletion.choices[0]?.message?.content || "",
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
  const model = process.env.GROQ_MODEL || "llama-3.1-8b-instant";
  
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
    const cleanedText = outputText.replace(/```json/gi, "").replace(/```/g, "").trim();
    return JSON.parse(cleanedText);
  } catch (error: any) {
    console.error("Groq Structured Generation Error:", error);
    throw new Error(error.message || "Failed to generate structured text with Groq");
  }
}
