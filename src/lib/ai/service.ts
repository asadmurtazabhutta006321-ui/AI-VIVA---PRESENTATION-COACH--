import { getAIProvider } from "@/lib/env";
import {
  demoEvaluateAnswer,
  demoExplainTopic,
  demoGenerateQuestionSet,
  demoGenerateVivaQuestions,
  demoRefineAnswer,
} from "@/lib/ai/demo-engine";
import { safeId } from "@/lib/utils";
import type {
  AIProviderName,
  Difficulty,
  EvaluationCriteria,
  GeneratedQuestionItem,
  Language,
  RefineAction,
  VivaQuestionRecord,
} from "@/types";

function extractJsonObject(raw: string): string {
  const fenced = raw.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) return fenced[1].trim();
  const firstBrace = raw.indexOf("{");
  const lastBrace = raw.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return raw.slice(firstBrace, lastBrace + 1);
  }
  return raw.trim();
}

async function callGemini(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY!.trim();
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-2.0-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: AbortSignal.timeout(45_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.5,
        responseMimeType: "application/json",
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Gemini API error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned an empty response.");
  return text;
}

async function callOpenAI(systemPrompt: string, userPrompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY!.trim();
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    signal: AbortSignal.timeout(45_000),
    body: JSON.stringify({
      model,
      temperature: 0.5,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`OpenAI API error (${res.status}): ${errText.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("OpenAI returned an empty response.");
  return text;
}

async function generateJSON<T>(
  systemPrompt: string,
  userPrompt: string
): Promise<{ data: T; provider: AIProviderName }> {
  const provider = getAIProvider();
  if (provider === "demo") {
    throw new Error("DEMO_MODE");
  }
  const raw =
    provider === "gemini"
      ? await callGemini(systemPrompt, userPrompt)
      : await callOpenAI(systemPrompt, userPrompt);
  const parsed = JSON.parse(extractJsonObject(raw)) as T;
  return { data: parsed, provider };
}

const ROMAN_URDU_RULE =
  "Use natural, everyday Pakistani university-student Roman Urdu written in English letters (like 'matlab', 'kyunke', 'misaal ke taur par', 'samajhna', 'zaroori'). Do NOT use formal Hindi words (avoid words like 'adhik', 'prakaar', 'udaharan', 'karya', 'mahatvapurna'). Keep technical English terms in English where students naturally do.";

export async function generateTopicExplanation(params: {
  topicTitle: string;
  sectionContent: string;
  language: Language;
  mode: "standard" | "explain-again" | "simplify";
}) {
  const provider = getAIProvider();
  if (provider === "demo") {
    return { ...demoExplainTopic(params), provider: "demo" as AIProviderName, isDemo: true };
  }

  const system = `You are VivaMate AI, a warm, crystal-clear university presentation coach.
Always respond strictly with valid JSON matching the requested schema.
${params.language === "roman-urdu" ? ROMAN_URDU_RULE : "Use simple, beginner-friendly English suited for university students."}`;

  const modeInstruction =
    params.mode === "simplify"
      ? "Make this EVEN simpler with very short sentences and an intuitive everyday analogy."
      : params.mode === "explain-again"
        ? "Explain this from a fresh, different angle using a new analogy."
        : "Provide a thorough yet beginner-friendly explanation.";

  const user = `Explain the following presentation slide/topic:
Topic: ${params.topicTitle}
Slide Content:
"""
${params.sectionContent.slice(0, 6000)}
"""
Instruction: ${modeInstruction}

Return JSON with EXACT keys:
{
  "topicName": string,
  "simpleDefinition": string,
  "detailedExplanation": string,
  "importantKeyPoints": string[],
  "realLifeExample": string,
  "importantTerminology": [{ "term": string, "meaning": string }],
  "possibleTeacherQuestions": string[],
  "shortRevisionNotes": string
}`;

  const { data } = await generateJSON<ReturnType<typeof demoExplainTopic>>(system, user);
  return { ...data, provider, isDemo: false };
}

export async function generateVivaQuestions(params: {
  topic: string;
  contextText: string;
  difficulty: Difficulty;
  count: number;
  language: Language;
}): Promise<{ questions: VivaQuestionRecord[]; provider: AIProviderName; isDemo: boolean }> {
  const provider = getAIProvider();
  if (provider === "demo") {
    return {
      questions: demoGenerateVivaQuestions(params),
      provider: "demo",
      isDemo: true,
    };
  }

  const system = `You are a strict yet supportive university viva examiner.
Return valid JSON only.
${params.language === "roman-urdu" ? ROMAN_URDU_RULE : "Ask questions in crisp academic English."}`;

  const user = `Generate exactly ${params.count} distinct viva questions for a student.
Topic: ${params.topic}
Difficulty: ${params.difficulty}
Source material (if any):
"""
${params.contextText.slice(0, 6000)}
"""

Mix conceptual, why/how, tricky follow-up, and practical application questions appropriate for ${params.difficulty} level.
Do NOT include model answers yet.

Return JSON:
{
  "questions": [
    { "question": string, "topic": string }
  ]
}`;

  const { data } = await generateJSON<{ questions: { question: string; topic: string }[] }>(
    system,
    user
  );
  const questions: VivaQuestionRecord[] = (data.questions || [])
    .slice(0, params.count)
    .map((q, idx) => ({
      index: idx,
      question: q.question,
      topic: q.topic || params.topic,
      difficulty: params.difficulty,
    }));

  return { questions, provider, isDemo: false };
}

export async function evaluateVivaAnswer(params: {
  question: string;
  answer: string;
  contextText?: string;
  language: Language;
  expectedPoints?: string[];
}): Promise<{
  score: number;
  criteria: EvaluationCriteria;
  feedback: string;
  missingConcepts: string[];
  improvementSuggestions: string[];
  modelAnswer: string;
  provider: AIProviderName;
  isDemo: boolean;
}> {
  const provider = getAIProvider();
  if (provider === "demo") {
    return { ...demoEvaluateAnswer(params), provider: "demo", isDemo: true };
  }

  const system = `You are a strict but supportive university viva examiner grading fairly out of 10.
Be honest: short, vague, or inaccurate answers must receive low scores (1-4). Average answers get 5-7. Strong complete answers with examples get 8-10.
Return valid JSON only.
${params.language === "roman-urdu" ? ROMAN_URDU_RULE : "Write feedback and model answer in clear English."}`;

  const user = `Evaluate the student's viva answer.
Question: ${params.question}
Student Answer: """${params.answer}"""
${params.expectedPoints?.length ? `Expected Points: ${params.expectedPoints.join("; ")}` : ""}
${params.contextText ? `Reference Material:\n"""${params.contextText.slice(0, 3500)}"""` : ""}

Return JSON with EXACT keys:
{
  "score": number (0 to 10, one decimal allowed),
  "criteria": {
    "conceptUnderstanding": number (0-10),
    "technicalAccuracy": number (0-10),
    "completeness": number (0-10),
    "clarity": number (0-10),
    "relevantExamples": number (0-10)
  },
  "feedback": string,
  "missingConcepts": string[],
  "improvementSuggestions": string[],
  "modelAnswer": string
}`;

  const { data } = await generateJSON<{
    score: number;
    criteria: EvaluationCriteria;
    feedback: string;
    missingConcepts: string[];
    improvementSuggestions: string[];
    modelAnswer: string;
  }>(system, user);

  return {
    ...data,
    score: Math.round(Math.max(0, Math.min(10, Number(data.score) || 0)) * 10) / 10,
    provider,
    isDemo: false,
  };
}

export async function refineStudentAnswer(params: {
  originalAnswer: string;
  questionContext?: string;
  sourceMaterial?: string;
  action: RefineAction;
}) {
  const provider = getAIProvider();
  if (provider === "demo") {
    return { ...demoRefineAnswer(params), provider: "demo" as AIProviderName, isDemo: true };
  }

  const actionHints: Record<RefineAction, string> = {
    default: "Balanced, polished, confident student answer.",
    professional: "Make it more formal, polished, and academic.",
    shorter: "Make it tighter, punchier, and significantly shorter while keeping core accuracy.",
    easier: "Use simpler words that are effortless to pronounce and remember.",
    confident: "Use decisive, confident speaking tone with zero filler or hesitation.",
    example: "Include a concise, accurate practical example and note in externalFactNote if it goes beyond the source material.",
  };

  const system = `You are VivaMate AI's speaking coach. Transform rough student answers into natural spoken answers.
Never invent technical facts unsupported by the source material unless you explicitly identify them in externalFactNote.
For simpleRomanUrdu, ${ROMAN_URDU_RULE}
Return valid JSON only.`;

  const user = `Refine this student answer.
${params.questionContext ? `Teacher Question: ${params.questionContext}` : ""}
Student Rough Answer: """${params.originalAnswer}"""
${params.sourceMaterial ? `Source Slide Material:\n"""${params.sourceMaterial.slice(0, 3500)}"""` : ""}
Requested Adjustment: ${actionHints[params.action]}

Return JSON with EXACT keys:
{
  "professionalEnglish": string,
  "simpleRomanUrdu": string,
  "thirtySecondPitch": string (roughly 55-75 words so it speaks in ~30 seconds),
  "detailedAnswer": string,
  "importantKeywords": string[],
  "externalFactNote": string (empty string if everything stays grounded in the input/source)
}`;

  const { data } = await generateJSON<ReturnType<typeof demoRefineAnswer>>(system, user);
  return { ...data, provider, isDemo: false };
}

export async function generateQuestionBank(params: {
  topic: string;
  contextText: string;
  language: Language;
}): Promise<{ questions: GeneratedQuestionItem[]; provider: AIProviderName; isDemo: boolean }> {
  const provider = getAIProvider();
  if (provider === "demo") {
    return {
      questions: demoGenerateQuestionSet(params),
      provider: "demo",
      isDemo: true,
    };
  }

  const system = `You are a university examiner creating a comprehensive viva question bank.
Return valid JSON only.
${params.language === "roman-urdu" ? ROMAN_URDU_RULE : "Use clear academic English."}`;

  const user = `Generate 12 viva questions (2 per category) for:
Topic: ${params.topic}
Source Material:
"""${params.contextText.slice(0, 5000)}"""

Categories (exact names):
- "Basic"
- "Conceptual"
- "Technical"
- "Tricky Teacher"
- "Critical Thinking"
- "Real-World Application"

Return JSON:
{
  "questions": [
    {
      "category": "Basic" | "Conceptual" | "Technical" | "Tricky Teacher" | "Critical Thinking" | "Real-World Application",
      "difficulty": "Easy" | "Medium" | "Hard" | "Expert",
      "topic": string,
      "question": string,
      "expectedPoints": string[],
      "modelAnswer": string
    }
  ]
}`;

  const { data } = await generateJSON<{ questions: Omit<GeneratedQuestionItem, "id">[] }>(
    system,
    user
  );
  const questions: GeneratedQuestionItem[] = (data.questions || []).map((q) => ({
    ...q,
    id: safeId("q"),
  }));
  return { questions, provider, isDemo: false };
}
