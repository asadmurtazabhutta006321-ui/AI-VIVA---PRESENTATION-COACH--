import { safeId } from "@/lib/utils";
import type {
  Difficulty,
  EvaluationCriteria,
  GeneratedQuestionItem,
  Language,
  QuestionCategory,
  RefineAction,
  VivaQuestionRecord,
} from "@/types";

function extractKeyPhrases(text: string, max = 5): string[] {
  const stop = new Set([
    "about", "after", "again", "being", "below", "between", "could", "during", "every",
    "first", "found", "great", "having", "however", "including", "known", "large", "means",
    "might", "other", "should", "since", "slide", "small", "something", "still", "study",
    "their", "there", "these", "thing", "think", "those", "through", "under", "using",
    "where", "which", "while", "within", "without", "would", "basically", "actually",
  ]);
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !stop.has(w));
  const counts = new Map<string, number>();
  for (const w of words) counts.set(w, (counts.get(w) || 0) + 1);
  const top = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
  return top.length > 0 ? top : ["Core Concept", "System Flow", "Key Principle"];
}

function firstSentences(text: string, count = 2): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  const sentences = cleaned.match(/[^.!?]+[.!?]+/g) || [cleaned];
  return sentences.slice(0, count).join(" ").trim().slice(0, 320);
}

export function demoExplainTopic(params: {
  topicTitle: string;
  sectionContent: string;
  language: Language;
  mode: "standard" | "explain-again" | "simplify";
}) {
  const phrases = extractKeyPhrases(params.sectionContent, 5);
  const snippet = firstSentences(params.sectionContent, 2);
  const isUrdu = params.language === "roman-urdu";
  const isSimple = params.mode === "simplify";

  if (isUrdu) {
    return {
      topicName: params.topicTitle,
      simpleDefinition: isSimple
        ? `[Demo Sample] Asaan alfaz mein, "${params.topicTitle}" ka matlab hai ke is slide ka main concept (${phrases.slice(0, 2).join(", ")}) kis tarah kaam karta hai aur isay daily life mein kyun use kiya jata hai.`
        : `[Demo Sample] "${params.topicTitle}" ek bunyadi topic hai jo ${phrases.slice(0, 3).join(", ")} ke idea ko samjhata hai. Source text ke mutabiq: ${snippet}`,
      detailedExplanation: isSimple
        ? `[Demo Sample — Live Gemini/OpenAI key laganay se full custom AI explanation milay gi]\n\nIs section ko step-by-step samjhein:\n1. Pehlay yeh dekhein ke topic kis problem ko solve kar raha hai.\n2. Slide mein "${phrases[0]}" aur "${phrases[1] || "structure"}" main cheezein hain.\n3. Viva mein teacher aapse definition ke baad "why" aur "example" pooch sakte hain.`
        : `[Demo Sample — Yeh sample engine hai, live AI API key set nahi hai]\n\nAapke upload kiye huay content ka khulasa yeh hai: ${params.sectionContent.slice(0, 380)}${params.sectionContent.length > 380 ? "..." : ""}\n\nIsay tayar karne ka sab se acha tareeqa yeh hai ke har key term (${phrases.join(", ")}) ko ek line ki definition aur ek practical example ke sath yaad karein.`,
      importantKeyPoints: phrases.map(
        (p, i) => `Point ${i + 1}: "${p}" is slide ka ahem hissa hai — isay example ke sath explain karein.`
      ),
      realLifeExample: `[Demo Sample] Imagine karein ek university lab ya online shopping app jahan "${phrases[0]}" system ko smooth aur error-free rakhnay mein madad karta hai. Jab user request bhejta hai to yahi principle sahi output ensure karta hai.`,
      importantTerminology: phrases.slice(0, 4).map((p) => ({
        term: p,
        meaning: `Is slide ka key concept — live AI key add karne ke baad iski exact academic Roman Urdu definition yahan generate hogi.`,
      })),
      possibleTeacherQuestions: [
        `"${params.topicTitle}" ko apnay alfaz mein ek line mein define karein.`,
        `Is topic mein "${phrases[0]}" aur "${phrases[1] || "main idea"}" ka kya role hai?`,
        `Real-world project mein is concept ki ek practical misaal dein.`,
      ],
      shortRevisionNotes: `Yaad rakhnay ke liye: ${params.topicTitle} → Focus terms: ${phrases.join(", ")}. Pehlay definition bolain, phir working steps, aur akhir mein ek short real-life example dein.`,
    };
  }

  return {
    topicName: params.topicTitle,
    simpleDefinition: isSimple
      ? `[Demo Sample] In simple terms, "${params.topicTitle}" explains how ${phrases.slice(0, 2).join(" and ")} work together to solve a clear problem.`
      : `[Demo Sample] "${params.topicTitle}" covers core principles involving ${phrases.slice(0, 3).join(", ")}. From your uploaded material: ${snippet}`,
    detailedExplanation: isSimple
      ? `[Demo Sample — Add GEMINI_API_KEY or OPENAI_API_KEY for full live AI explanations]\n\nThink of this topic in three quick steps:\n1. Identify the exact goal described on the slide.\n2. Connect the key ideas: ${phrases.join(", ")}.\n3. Practice explaining the flow out loud in under 30 seconds.`
      : `[Demo Sample — Live AI API key not configured]\n\nSummary of your uploaded section: ${params.sectionContent.slice(0, 400)}${params.sectionContent.length > 400 ? "..." : ""}\n\nFor viva readiness, organize your explanation around definition, mechanism, advantages/limitations, and one realistic example.`,
    importantKeyPoints: phrases.map(
      (p, i) => `Key idea ${i + 1}: Understand the role and trade-off of "${p}" in this topic.`
    ),
    realLifeExample: `[Demo Sample] Consider a real university portal or e-commerce system applying "${phrases[0]}": clear structure keeps operations reliable as traffic grows.`,
    importantTerminology: phrases.slice(0, 4).map((p) => ({
      term: p,
      meaning: `Extracted keyword from your slides. Configure a live AI key for tailored textbook definitions.`,
    })),
    possibleTeacherQuestions: [
      `How would you summarize "${params.topicTitle}" in two clear sentences?`,
      `Why is "${phrases[0]}" essential here, and what happens without it?`,
      `Give a practical real-world scenario where this concept applies.`,
    ],
    shortRevisionNotes: `Quick Recall: ${params.topicTitle} — Core terms: ${phrases.join(", ")}. Structure your viva answer: Definition → How it works → Example.`,
  };
}

export function demoGenerateVivaQuestions(params: {
  topic: string;
  contextText: string;
  difficulty: Difficulty;
  count: number;
  language: Language;
}): VivaQuestionRecord[] {
  const phrases = extractKeyPhrases(params.contextText || params.topic, 8);
  const isUrdu = params.language === "roman-urdu";

  const templatesEn = [
    (t: string, p: string) => `In your own words, what is the core definition and purpose of ${t}?`,
    (t: string, p: string) => `How does "${p}" contribute directly to the main goal of ${t}?`,
    (t: string, p: string) => `What common mistake or misconception do students make regarding ${p} in ${t}?`,
    (t: string, p: string) => `Can you walk through a real-world example that demonstrates ${p} inside ${t}?`,
    (t: string, p: string) => `If "${p}" fails or is removed from ${t}, what problem occurs and how would you handle it?`,
    (t: string, p: string) => `Compare "${p}" with an alternative approach. What are the trade-offs?`,
    (t: string, p: string) => `How would you defend the design choices around ${t} in front of a strict panel?`,
    (t: string, p: string) => `What limitations should someone keep in mind when applying ${p} in production?`,
  ];

  const templatesUrdu = [
    (t: string) => `[Demo Sample] Apnay alfaz mein batayein ke "${t}" ki basic definition aur maqsad kya hai?`,
    (t: string, p: string) => `[Demo Sample] "${t}" ke andar "${p}" ka kya kirdar hai?`,
    (t: string, p: string) => `[Demo Sample] "${p}" ke baray mein students aam taur par kaunsi ghalti karte hain?`,
    (t: string, p: string) => `[Demo Sample] "${t}" aur "${p}" ki ek practical real-life example dein.`,
    (t: string, p: string) => `[Demo Sample] Agar "${p}" sahi kaam na kare to kya masla paida hoga?`,
    (t: string, p: string) => `[Demo Sample] "${p}" ka kisi alternative tareeqay ke sath muqabla karein.`,
  ];

  const templates = isUrdu ? templatesUrdu : templatesEn;

  return Array.from({ length: params.count }, (_, idx) => {
    const phrase = phrases[idx % phrases.length] || params.topic;
    const baseQ = templates[idx % templates.length](params.topic, phrase);
    return {
      index: idx,
      question: idx >= templates.length ? `${baseQ} (Deep Dive #${idx + 1})` : baseQ,
      topic: phrase,
      difficulty: params.difficulty,
    };
  });
}

export function demoEvaluateAnswer(params: {
  question: string;
  answer: string;
  language: Language;
  expectedPoints?: string[];
}) {
  const words = params.answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const hasExample = /example|like|such as|for instance|misaal|jese|jaise/i.test(params.answer);
  const hasReasoning = /because|therefore|so that|helps|prevents|kyunkay|kyunke|isliye/i.test(
    params.answer
  );

  // Heuristic rubric (clearly labeled as demo sample mode!)
  const base = Math.min(8.5, 3.5 + wordCount * 0.14);
  const bonus = (hasExample ? 0.9 : 0) + (hasReasoning ? 0.6 : 0);
  const score = Math.round(Math.min(9.5, Math.max(2.5, base + bonus)) * 10) / 10;

  const criteria: EvaluationCriteria = {
    conceptUnderstanding: Math.min(10, Math.round((score + 0.3) * 10) / 10),
    technicalAccuracy: Math.min(10, Math.round((score - 0.2) * 10) / 10),
    completeness: Math.min(10, Math.round((wordCount >= 22 ? score : score - 1.2) * 10) / 10),
    clarity: Math.min(10, Math.round((score + (wordCount >= 10 && wordCount <= 110 ? 0.4 : -0.4)) * 10) / 10),
    relevantExamples: hasExample ? Math.min(10, Math.round(Math.max(7.5, score))) : 4.0,
  };

  const missingConcepts: string[] = [];
  if (!hasExample) {
    missingConcepts.push(
      params.language === "roman-urdu"
        ? "Ek concrete real-life example shamil nahi hai."
        : "Include at least one concrete real-life example."
    );
  }
  if (!hasReasoning) {
    missingConcepts.push(
      params.language === "roman-urdu"
        ? "'Kyun' ya cause-and-effect reasoning mazeed wazeh karein."
        : "Explain the 'why' or cause-and-effect mechanism more explicitly."
    );
  }
  if (wordCount < 18) {
    missingConcepts.push(
      params.language === "roman-urdu"
        ? "Jawab bohat mukhtasar hai — 2 se 3 complete lines mein explain karein."
        : "Answer is brief — expand with key terminology and structure."
    );
  }
  if (missingConcepts.length === 0) {
    missingConcepts.push(
      params.language === "roman-urdu"
        ? "Edge cases ya limitation ka zikar karne se jawab aur strong hoga."
        : "Mentioning a key limitation or trade-off would elevate this to 10/10."
    );
  }

  return {
    score,
    criteria,
    feedback:
      params.language === "roman-urdu"
        ? `[Demo Sample Scoring] Acha attempt hai (${wordCount} alfaaz). Live Gemini/OpenAI API key laganay par strict semantic technical evaluation milegi. Abhi heuristic rubric use ho raha hai.`
        : `[Demo Sample Scoring] Solid attempt (${wordCount} words). Configure GEMINI_API_KEY or OPENAI_API_KEY for strict semantic LLM grading. Heuristic rubric is active in demo mode.`,
    missingConcepts,
    improvementSuggestions: [
      params.language === "roman-urdu"
        ? "Pehlay 1-line crisp definition bolein, phir reasoning aur aakhir mein ek misaal dein."
        : "Open with a 1-sentence definition, explain the mechanism, and close with an example.",
      params.language === "roman-urdu"
        ? "Technical keywords confidence ke sath use karein."
        : "Anchor your explanation with domain-specific keywords from your slides.",
    ],
    modelAnswer:
      params.language === "roman-urdu"
        ? `[Demo Sample Model Answer] Seedhay alfaz mein is sawal ka behtareen jawab yeh hai ke pehlay concept ko define karein, phir uski working aur benefits batayein, aur ek practical example dein. (Live AI key set hone par exact textbook model answer generate hoga.)`
        : `[Demo Sample Model Answer] A complete viva response defines the concept clearly, explains how and why it operates, notes one trade-off, and supports it with a real-world example. (Connect a live AI key for exact topic-specific answers.)`,
  };
}

export function demoRefineAnswer(params: {
  originalAnswer: string;
  questionContext?: string;
  action: RefineAction;
}) {
  const cleaned = params.originalAnswer
    .replace(/\b(basically|like|you know|i think|um|uh|sir|actually)\b/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const normalized = cleaned.charAt(0).toUpperCase() + cleaned.slice(1).replace(/\.?$/, ".");
  const keywords = extractKeyPhrases(params.originalAnswer + " " + (params.questionContext || ""), 5);

  const actionNote =
    params.action === "shorter"
      ? "Shortened for rapid delivery: "
      : params.action === "professional"
        ? "Formal academic phrasing: "
        : params.action === "easier"
          ? "Simplified phrasing: "
          : params.action === "confident"
            ? "Confident delivery: "
            : params.action === "example"
              ? "With illustrative cue: "
              : "";

  const exampleLine =
    params.action === "example"
      ? " For example, in a real-world university or software system, applying this principle keeps behavior predictable and reliable."
      : "";

  return {
    professionalEnglish: `[Demo Sample] ${actionNote}${normalized}${exampleLine}`,
    simpleRomanUrdu: `[Demo Sample] Asaan Roman Urdu mein: ${normalized.replace(/\.$/, "")} — is point ko seedhay aur confident andaaz mein define karein aur sath ek short example dein.${
      params.action === "example"
        ? " Misaal ke taur par real-world system mein is concept se errors kam aur kaam asaan ho jata hai."
        : ""
    }`,
    thirtySecondPitch:
      params.action === "shorter"
        ? `${normalized}${exampleLine}`
        : `To put it concisely, ${normalized.charAt(0).toLowerCase() + normalized.slice(1)}${exampleLine} That is why focusing on ${keywords.slice(0, 2).join(" and ")} matters directly for this concept.`,
    detailedAnswer: `[Demo Sample] ${normalized}\n\nTo make this response complete during a viva, structure it in three parts:\n1. Clear Definition: State the core idea without filler words.\n2. Core Reasoning: Highlight how ${keywords.slice(0, 3).join(", ")} connect together.\n3. Practical Example: Briefly mention one concrete scenario.${exampleLine}`,
    importantKeywords: keywords,
    externalFactNote:
      params.action === "example"
        ? "The illustrative example sentence added above is generic helper text outside your original draft — verify it matches your slides before presenting."
        : "Demo Mode active: wording cleaned locally without adding unverified technical facts.",
  };
}

export function demoGenerateQuestionSet(params: {
  topic: string;
  contextText: string;
  language: Language;
}): GeneratedQuestionItem[] {
  const phrases = extractKeyPhrases(params.contextText || params.topic, 6);
  const categories: { category: QuestionCategory; difficulty: Difficulty; prompt: string }[] = [
    {
      category: "Basic",
      difficulty: "Easy",
      prompt: `How do you define ${params.topic} in one clear sentence?`,
    },
    {
      category: "Conceptual",
      difficulty: "Medium",
      prompt: `Why is "${phrases[0] || params.topic}" central to understanding ${params.topic}?`,
    },
    {
      category: "Technical",
      difficulty: "Hard",
      prompt: `Walk through the exact mechanism behind "${phrases[1] || "this process"}" in ${params.topic}.`,
    },
    {
      category: "Tricky Teacher",
      difficulty: "Hard",
      prompt: `If a reviewer claims ${params.topic} is unnecessary when "${phrases[2] || "alternatives"}" exist, how would you respond?`,
    },
    {
      category: "Critical Thinking",
      difficulty: "Expert",
      prompt: `What major limitation or edge case could break a naive implementation of ${params.topic}?`,
    },
    {
      category: "Real-World Application",
      difficulty: "Medium",
      prompt: `Describe one realistic industry or campus system where ${params.topic} provides measurable value.`,
    },
  ];

  return categories.map((c) => ({
    id: safeId("q"),
    category: c.category,
    difficulty: c.difficulty,
    topic: params.topic,
    question: params.language === "roman-urdu" ? `[Demo Sample] (${c.category}) ${c.prompt}` : `[Demo Sample] ${c.prompt}`,
    expectedPoints: [
      `Clear definition connected to ${params.topic}`,
      `Accurate mention of ${phrases[0] || "key concepts"}`,
      "Logical reasoning or concrete real-world example",
    ],
    modelAnswer: `[Demo Sample] Configure GEMINI_API_KEY or OPENAI_API_KEY to generate live topic-specific model answers tailored directly to your slides.`,
  }));
}
