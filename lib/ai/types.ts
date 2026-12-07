export interface AIProviderConfig {
  primary: "gemini" | "groq";
  fallback: "gemini" | "groq";
}

export interface AIRequestOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
  systemInstruction?: string;
  responseFormat?: "text" | "json";
}

export interface AIResponse {
  text: string;
  provider: "gemini" | "groq";
  model: string;
}

export type AIProvider = "gemini" | "groq";
