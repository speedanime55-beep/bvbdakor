import { generateTextWithGemini, generateStructuredWithGemini } from "./gemini";
import { generateTextWithGroq, generateStructuredWithGroq } from "./groq";
import { prisma } from "@/lib/db";
import { AIProvider, AIRequestOptions, AIResponse } from "./types";

export async function checkRateLimit(userId: string, feature: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const usageCount = await prisma.aIUsageLog.count({
    where: {
      userId,
      createdAt: { gte: today }
    }
  });

  if (usageCount >= 50) {
    throw new Error("Daily AI usage limit reached. Please try again tomorrow.");
  }
}

export async function logAIUsage(userId: string, provider: AIProvider, feature: string, prompt: string, response: string) {
  const estimatedTokens = Math.ceil((prompt.split(" ").length + response.split(" ").length) * 1.3);
  await prisma.aIUsageLog.create({
    data: {
      userId,
      provider,
      feature,
      inputTokens: estimatedTokens,
      outputTokens: 0
    }
  });
}

export async function generateText(prompt: string, userId: string, feature: string, options?: AIRequestOptions): Promise<string> {
  await checkRateLimit(userId, feature);
  const primary: AIProvider = (process.env.AI_PRIMARY_PROVIDER as AIProvider) || "gemini";
  let responseObj: AIResponse;
  let finalProvider = primary;
  let usedFallback = false;

  try {
    if (primary === "gemini") {
      responseObj = await generateTextWithGemini(prompt, options);
    } else {
      responseObj = await generateTextWithGroq(prompt, options);
    }
  } catch (error) {
    console.warn("Primary provider failed. Attempting fallback...");
    usedFallback = true;
    finalProvider = primary === "gemini" ? "groq" : "gemini";
    
    if (finalProvider === "gemini") {
      responseObj = await generateTextWithGemini(prompt, options);
    } else {
      responseObj = await generateTextWithGroq(prompt, options);
    }
  }

  await logAIUsage(userId, finalProvider, feature, prompt, responseObj.text);
  return responseObj.text;
}

export async function generateStructuredResponse(prompt: string, schema: any, userId: string, feature: string, options?: AIRequestOptions): Promise<any> {
  await checkRateLimit(userId, feature);
  const primary: AIProvider = (process.env.AI_PRIMARY_PROVIDER as AIProvider) || "gemini";
  let response = null;
  let finalProvider = primary;
  let usedFallback = false;

  try {
    if (primary === "gemini") {
      response = await generateStructuredWithGemini(prompt, schema, options);
    } else {
      response = await generateStructuredWithGroq(prompt, schema, options);
    }
  } catch (error) {
    console.warn("Primary provider failed for structured output. Attempting fallback...");
    usedFallback = true;
    finalProvider = primary === "gemini" ? "groq" : "gemini";
    
    if (finalProvider === "gemini") {
      response = await generateStructuredWithGemini(prompt, schema, options);
    } else {
      response = await generateStructuredWithGroq(prompt, schema, options);
    }
  }

  await logAIUsage(userId, finalProvider, feature, prompt, JSON.stringify(response));
  return response;
}

export const generateStructured = generateStructuredResponse;
