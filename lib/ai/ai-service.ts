import { generateTextWithGemini, generateStructuredWithGemini } from "./gemini";
import { generateTextWithGroq, generateStructuredWithGroq } from "./groq";
import { prisma } from "@/lib/db";
import { AIProvider, AIRequestOptions, AIResponse } from "./types";

function getRequestTimeoutMs(): number {
  const configured = Number(process.env.AI_REQUEST_TIMEOUT);
  return Number.isFinite(configured) && configured > 0 ? configured : 30000;
}

async function withTimeout<T>(promise: Promise<T>, label: string): Promise<T> {
  const ms = getRequestTimeoutMs();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function validateStructuredPayload(response: any, schema: any): any {
  if (schema && typeof schema.safeParse === "function") {
    const parsed = schema.safeParse(response);
    if (!parsed.success) {
      throw new Error(`Structured output failed schema validation: ${parsed.error.message}`);
    }
    return parsed.data;
  }
  return response;
}

export async function checkRateLimit(userId: string, feature: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const usageCount = await prisma.aIUsageLog.count({
    where: {
      userId,
      createdAt: { gte: today }
    }
  });

  const maxRequests = Number(process.env.AI_MAX_REQUESTS_PER_DAY) || 100;
  if (usageCount >= maxRequests) {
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

async function callProviderText(provider: AIProvider, prompt: string, options?: AIRequestOptions): Promise<AIResponse> {
  if (provider === "gemini") {
    return withTimeout(generateTextWithGemini(prompt, options), "Gemini text generation");
  }
  return withTimeout(generateTextWithGroq(prompt, options), "Groq text generation");
}

async function callProviderStructured(provider: AIProvider, prompt: string, schema: any, options?: AIRequestOptions): Promise<any> {
  const raw =
    provider === "gemini"
      ? await withTimeout(generateStructuredWithGemini(prompt, schema, options), "Gemini structured generation")
      : await withTimeout(generateStructuredWithGroq(prompt, schema, options), "Groq structured generation");
  return validateStructuredPayload(raw, schema);
}

export async function generateText(prompt: string, userId: string, feature: string, options?: AIRequestOptions): Promise<string> {
  await checkRateLimit(userId, feature);
  const primary: AIProvider = (process.env.AI_PRIMARY_PROVIDER as AIProvider) || "gemini";
  let responseObj: AIResponse;
  let finalProvider = primary;

  try {
    responseObj = await callProviderText(primary, prompt, options);
  } catch (error) {
    console.warn("Primary provider failed. Attempting fallback...", error);
    finalProvider = primary === "gemini" ? "groq" : "gemini";
    responseObj = await callProviderText(finalProvider, prompt, options);
  }

  await logAIUsage(userId, finalProvider, feature, prompt, responseObj.text);
  return responseObj.text;
}

export async function generateStructuredResponse(prompt: string, schema: any, userId: string, feature: string, options?: AIRequestOptions): Promise<any> {
  await checkRateLimit(userId, feature);
  const primary: AIProvider = (process.env.AI_PRIMARY_PROVIDER as AIProvider) || "gemini";
  let response = null;
  let finalProvider = primary;

  try {
    response = await callProviderStructured(primary, prompt, schema, options);
  } catch (error) {
    console.warn("Primary provider failed for structured output. Attempting fallback...", error);
    finalProvider = primary === "gemini" ? "groq" : "gemini";
    response = await callProviderStructured(finalProvider, prompt, schema, options);
  }

  await logAIUsage(userId, finalProvider, feature, prompt, JSON.stringify(response));
  return response;
}

export const generateStructured = generateStructuredResponse;
