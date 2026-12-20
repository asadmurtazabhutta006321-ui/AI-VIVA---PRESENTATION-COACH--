import type { AIProviderName, SystemStatus } from "@/types";

export function getAIProvider(): AIProviderName {
  const forced = (process.env.AI_PROVIDER || "").toLowerCase().trim();
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY?.trim());

  if (forced === "gemini" && hasGemini) return "gemini";
  if (forced === "openai" && hasOpenAI) return "openai";
  if (hasGemini) return "gemini";
  if (hasOpenAI) return "openai";
  return "demo";
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()
  );
}

export function getSystemStatus(): SystemStatus {
  const aiProvider = getAIProvider();
  return {
    aiProvider,
    aiConfigured: aiProvider !== "demo",
    databaseMode: isSupabaseConfigured() ? "supabase" : "local",
    googleAuthEnabled:
      process.env.NEXT_PUBLIC_ENABLE_GOOGLE_AUTH === "true" &&
      Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL?.trim()),
  };
}
