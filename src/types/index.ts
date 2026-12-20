export type Language = "en" | "roman-urdu";
export type Difficulty = "Easy" | "Medium" | "Hard" | "Expert";
export type ThemeMode = "dark" | "light";
export type AIProviderName = "gemini" | "openai" | "demo";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  university?: string;
  department?: string;
  preferredLanguage: Language;
  theme: ThemeMode;
  createdAt: string;
  updatedAt: string;
}

export interface PresentationSection {
  index: number;
  title: string;
  content: string;
}

export interface Presentation {
  id: string;
  userId: string;
  title: string;
  fileName: string;
  fileType: "pdf" | "docx" | "txt" | "text";
  fileSize: number;
  pageCount: number;
  extractedText: string;
  sections: PresentationSection[];
  keyTopics: string[];
  createdAt: string;
}

export interface TopicExplanation {
  id: string;
  userId: string;
  presentationId: string;
  presentationTitle: string;
  sectionIndex: number;
  language: Language;
  mode: "standard" | "explain-again" | "simplify";
  topicName: string;
  simpleDefinition: string;
  detailedExplanation: string;
  importantKeyPoints: string[];
  realLifeExample: string;
  importantTerminology: { term: string; meaning: string }[];
  possibleTeacherQuestions: string[];
  shortRevisionNotes: string;
  provider: AIProviderName;
  isDemo: boolean;
  createdAt: string;
}

export interface EvaluationCriteria {
  conceptUnderstanding: number; // 0-10
  technicalAccuracy: number; // 0-10
  completeness: number; // 0-10
  clarity: number; // 0-10
  relevantExamples: number; // 0-10
}

export interface VivaQuestionRecord {
  index: number;
  question: string;
  topic: string;
  difficulty: Difficulty;
  userAnswer?: string;
  score?: number; // 0-10
  criteria?: EvaluationCriteria;
  feedback?: string;
  missingConcepts?: string[];
  improvementSuggestions?: string[];
  modelAnswer?: string;
  answeredAt?: string;
}

export interface VivaSummary {
  totalScore: number;
  maxScore: number;
  averageScore: number;
  strongestAnswers: { index: number; question: string; score: number }[];
  weakestAnswers: { index: number; question: string; score: number }[];
  missingConcepts: string[];
  improvementRecommendations: string[];
  topicsToRevise: string[];
}

export interface VivaSession {
  id: string;
  userId: string;
  presentationId?: string;
  topic: string;
  difficulty: Difficulty;
  questionCount: number;
  language: Language;
  status: "in-progress" | "completed";
  currentIndex: number;
  questions: VivaQuestionRecord[];
  summary?: VivaSummary;
  averageScore: number;
  provider: AIProviderName;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export type RefineAction =
  | "default"
  | "professional"
  | "shorter"
  | "easier"
  | "confident"
  | "example";

export interface RefinedAnswer {
  id: string;
  userId: string;
  presentationId?: string;
  questionContext?: string;
  originalAnswer: string;
  action: RefineAction;
  professionalEnglish: string;
  simpleRomanUrdu: string;
  thirtySecondPitch: string;
  detailedAnswer: string;
  importantKeywords: string[];
  externalFactNote?: string;
  provider: AIProviderName;
  isDemo: boolean;
  createdAt: string;
}

export type QuestionCategory =
  | "Basic"
  | "Conceptual"
  | "Technical"
  | "Tricky Teacher"
  | "Critical Thinking"
  | "Real-World Application";

export interface GeneratedQuestionItem {
  id: string;
  category: QuestionCategory;
  difficulty: Difficulty;
  topic: string;
  question: string;
  expectedPoints: string[];
  modelAnswer: string;
  practiceScore?: number;
  practiceFeedback?: string;
}

export interface QuestionSet {
  id: string;
  userId: string;
  presentationId?: string;
  topic: string;
  language: Language;
  questions: GeneratedQuestionItem[];
  provider: AIProviderName;
  isDemo: boolean;
  createdAt: string;
}

export interface SystemStatus {
  aiProvider: AIProviderName;
  aiConfigured: boolean;
  databaseMode: "supabase" | "local";
  googleAuthEnabled: boolean;
}

export interface DashboardStats {
  totalPresentations: number;
  totalVivaSessions: number;
  completedVivaSessions: number;
  averageVivaScore: number;
  questionsPracticed: number;
  totalExplanations: number;
  totalRefinedAnswers: number;
  totalQuestionSets: number;
  recentActivity: {
    id: string;
    type: "presentation" | "explanation" | "viva" | "refiner" | "questions";
    title: string;
    subtitle: string;
    score?: number;
    href: string;
    createdAt: string;
  }[];
  progressSeries: {
    label: string;
    score: number;
    questions: number;
  }[];
}
