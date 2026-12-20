import fs from "fs";
import path from "path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/env";
import type {
  Presentation,
  QuestionSet,
  RefinedAnswer,
  TopicExplanation,
  UserProfile,
  VivaSession,
} from "@/types";

export interface StoredUser extends UserProfile {
  passwordHash: string;
  resetToken?: string | null;
  resetTokenExpiresAt?: string | null;
}

interface LocalDatabase {
  users: StoredUser[];
  presentations: Presentation[];
  explanations: TopicExplanation[];
  vivaSessions: VivaSession[];
  refinedAnswers: RefinedAnswer[];
  questionSets: QuestionSet[];
}

const DB_DIR =
  process.env.VERCEL === "1"
    ? path.join("/tmp", "vivamate-data")
    : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DB_DIR, "vivamate-db.json");

function emptyDb(): LocalDatabase {
  return {
    users: [],
    presentations: [],
    explanations: [],
    vivaSessions: [],
    refinedAnswers: [],
    questionSets: [],
  };
}

function readLocalDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
    if (!fs.existsSync(DB_FILE)) {
      const fresh = emptyDb();
      fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2), "utf8");
      return fresh;
    }
    const raw = fs.readFileSync(DB_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalDatabase>;
    return {
      users: parsed.users || [],
      presentations: parsed.presentations || [],
      explanations: parsed.explanations || [],
      vivaSessions: parsed.vivaSessions || [],
      refinedAnswers: parsed.refinedAnswers || [],
      questionSets: parsed.questionSets || [],
    };
  } catch {
    return emptyDb();
  }
}

function writeLocalDb(db: LocalDatabase) {
  if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });
  const tmp = `${DB_FILE}.${Date.now()}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), "utf8");
  fs.renameSync(tmp, DB_FILE);
}

let supabaseAdmin: SupabaseClient | null = null;
function getSupabase(): SupabaseClient {
  if (!supabaseAdmin) {
    supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
  }
  return supabaseAdmin;
}

export function sanitizeUser(user: StoredUser): UserProfile {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    university: user.university || "",
    department: user.department || "",
    preferredLanguage: user.preferredLanguage,
    theme: user.theme,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

// ------------------------------------------------------------------
// Mappers for Supabase snake_case <-> TypeScript camelCase
// ------------------------------------------------------------------
function mapUserRow(r: Record<string, unknown>): StoredUser {
  return {
    id: String(r.id),
    email: String(r.email),
    name: String(r.name),
    passwordHash: String(r.password_hash),
    university: String(r.university || ""),
    department: String(r.department || ""),
    preferredLanguage: (r.preferred_language as StoredUser["preferredLanguage"]) || "roman-urdu",
    theme: (r.theme as StoredUser["theme"]) || "dark",
    resetToken: (r.reset_token as string | null) ?? null,
    resetTokenExpiresAt: (r.reset_token_expires_at as string | null) ?? null,
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapPresentationRow(r: Record<string, unknown>): Presentation {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    title: String(r.title),
    fileName: String(r.file_name),
    fileType: r.file_type as Presentation["fileType"],
    fileSize: Number(r.file_size || 0),
    pageCount: Number(r.page_count || 1),
    extractedText: String(r.extracted_text || ""),
    sections: (r.sections as Presentation["sections"]) || [],
    keyTopics: (r.key_topics as string[]) || [],
    createdAt: String(r.created_at),
  };
}

function mapExplanationRow(r: Record<string, unknown>): TopicExplanation {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    presentationId: String(r.presentation_id),
    presentationTitle: String(r.presentation_title),
    sectionIndex: Number(r.section_index || 0),
    language: r.language as TopicExplanation["language"],
    mode: r.mode as TopicExplanation["mode"],
    topicName: String(r.topic_name),
    simpleDefinition: String(r.simple_definition),
    detailedExplanation: String(r.detailed_explanation),
    importantKeyPoints: (r.important_key_points as string[]) || [],
    realLifeExample: String(r.real_life_example),
    importantTerminology: (r.important_terminology as TopicExplanation["importantTerminology"]) || [],
    possibleTeacherQuestions: (r.possible_teacher_questions as string[]) || [],
    shortRevisionNotes: String(r.short_revision_notes),
    provider: r.provider as TopicExplanation["provider"],
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
  };
}

function mapVivaRow(r: Record<string, unknown>): VivaSession {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    presentationId: r.presentation_id ? String(r.presentation_id) : undefined,
    topic: String(r.topic),
    difficulty: r.difficulty as VivaSession["difficulty"],
    questionCount: Number(r.question_count),
    language: r.language as VivaSession["language"],
    status: r.status as VivaSession["status"],
    currentIndex: Number(r.current_index || 0),
    questions: (r.questions as VivaSession["questions"]) || [],
    summary: (r.summary as VivaSession["summary"]) || undefined,
    averageScore: Number(r.average_score || 0),
    provider: r.provider as VivaSession["provider"],
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    updatedAt: String(r.updated_at),
  };
}

function mapRefinedRow(r: Record<string, unknown>): RefinedAnswer {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    presentationId: r.presentation_id ? String(r.presentation_id) : undefined,
    questionContext: r.question_context ? String(r.question_context) : undefined,
    originalAnswer: String(r.original_answer),
    action: r.action as RefinedAnswer["action"],
    professionalEnglish: String(r.professional_english),
    simpleRomanUrdu: String(r.simple_roman_urdu),
    thirtySecondPitch: String(r.thirty_second_pitch),
    detailedAnswer: String(r.detailed_answer),
    importantKeywords: (r.important_keywords as string[]) || [],
    externalFactNote: r.external_fact_note ? String(r.external_fact_note) : undefined,
    provider: r.provider as RefinedAnswer["provider"],
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
  };
}

function mapQuestionSetRow(r: Record<string, unknown>): QuestionSet {
  return {
    id: String(r.id),
    userId: String(r.user_id),
    presentationId: r.presentation_id ? String(r.presentation_id) : undefined,
    topic: String(r.topic),
    language: r.language as QuestionSet["language"],
    questions: (r.questions as QuestionSet["questions"]) || [],
    provider: r.provider as QuestionSet["provider"],
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
  };
}

// ==================================================================
// Repository API
// ==================================================================
export const db = {
  // ---------------- USERS ----------------
  async findUserByEmail(email: string): Promise<StoredUser | null> {
    const normalized = email.trim().toLowerCase();
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_users")
        .select("*")
        .eq("email", normalized)
        .maybeSingle();
      return data ? mapUserRow(data) : null;
    }
    const store = readLocalDb();
    return store.users.find((u) => u.email === normalized) || null;
  },

  async findUserById(id: string): Promise<StoredUser | null> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_users")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data ? mapUserRow(data) : null;
    }
    const store = readLocalDb();
    return store.users.find((u) => u.id === id) || null;
  },

  async findUserByResetToken(token: string): Promise<StoredUser | null> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_users")
        .select("*")
        .eq("reset_token", token)
        .maybeSingle();
      return data ? mapUserRow(data) : null;
    }
    const store = readLocalDb();
    return store.users.find((u) => u.resetToken === token) || null;
  },

  async createUser(user: StoredUser): Promise<StoredUser> {
    const normalized = { ...user, email: user.email.trim().toLowerCase() };
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_users").insert({
        id: normalized.id,
        email: normalized.email,
        name: normalized.name,
        password_hash: normalized.passwordHash,
        university: normalized.university || "",
        department: normalized.department || "",
        preferred_language: normalized.preferredLanguage,
        theme: normalized.theme,
        created_at: normalized.createdAt,
        updated_at: normalized.updatedAt,
      });
      if (error) throw new Error(error.message);
      return normalized;
    }
    const store = readLocalDb();
    store.users.push(normalized);
    writeLocalDb(store);
    return normalized;
  },

  async updateUser(id: string, patch: Partial<StoredUser>): Promise<StoredUser | null> {
    const updatedAt = new Date().toISOString();
    if (isSupabaseConfigured()) {
      const update: Record<string, unknown> = { updated_at: updatedAt };
      if (patch.name !== undefined) update.name = patch.name;
      if (patch.university !== undefined) update.university = patch.university;
      if (patch.department !== undefined) update.department = patch.department;
      if (patch.preferredLanguage !== undefined) update.preferred_language = patch.preferredLanguage;
      if (patch.theme !== undefined) update.theme = patch.theme;
      if (patch.passwordHash !== undefined) update.password_hash = patch.passwordHash;
      if (patch.resetToken !== undefined) update.reset_token = patch.resetToken;
      if (patch.resetTokenExpiresAt !== undefined) update.reset_token_expires_at = patch.resetTokenExpiresAt;
      const { data, error } = await getSupabase()
        .from("vm_users")
        .update(update)
        .eq("id", id)
        .select("*")
        .single();
      if (error) return null;
      return mapUserRow(data);
    }
    const store = readLocalDb();
    const idx = store.users.findIndex((u) => u.id === id);
    if (idx === -1) return null;
    store.users[idx] = { ...store.users[idx], ...patch, updatedAt };
    writeLocalDb(store);
    return store.users[idx];
  },

  // ---------------- PRESENTATIONS ----------------
  async listPresentations(userId: string): Promise<Presentation[]> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_presentations")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return (data || []).map(mapPresentationRow);
    }
    return readLocalDb()
      .presentations.filter((p) => p.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getPresentation(userId: string, id: string): Promise<Presentation | null> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_presentations")
        .select("*")
        .eq("user_id", userId)
        .eq("id", id)
        .maybeSingle();
      return data ? mapPresentationRow(data) : null;
    }
    return (
      readLocalDb().presentations.find((p) => p.userId === userId && p.id === id) || null
    );
  },

  async createPresentation(item: Presentation): Promise<Presentation> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_presentations").insert({
        id: item.id,
        user_id: item.userId,
        title: item.title,
        file_name: item.fileName,
        file_type: item.fileType,
        file_size: item.fileSize,
        page_count: item.pageCount,
        extracted_text: item.extractedText,
        sections: item.sections,
        key_topics: item.keyTopics,
        created_at: item.createdAt,
      });
      if (error) throw new Error(error.message);
      return item;
    }
    const store = readLocalDb();
    store.presentations.unshift(item);
    writeLocalDb(store);
    return item;
  },

  async deletePresentation(userId: string, id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase()
        .from("vm_presentations")
        .delete()
        .eq("user_id", userId)
        .eq("id", id);
      return !error;
    }
    const store = readLocalDb();
    const before = store.presentations.length;
    store.presentations = store.presentations.filter((p) => !(p.userId === userId && p.id === id));
    writeLocalDb(store);
    return store.presentations.length < before;
  },

  // ---------------- EXPLANATIONS ----------------
  async listExplanations(userId: string): Promise<TopicExplanation[]> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_explanations")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return (data || []).map(mapExplanationRow);
    }
    return readLocalDb()
      .explanations.filter((e) => e.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getExplanation(userId: string, id: string): Promise<TopicExplanation | null> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_explanations")
        .select("*")
        .eq("user_id", userId)
        .eq("id", id)
        .maybeSingle();
      return data ? mapExplanationRow(data) : null;
    }
    return (
      readLocalDb().explanations.find((e) => e.userId === userId && e.id === id) || null
    );
  },

  async createExplanation(item: TopicExplanation): Promise<TopicExplanation> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_explanations").insert({
        id: item.id,
        user_id: item.userId,
        presentation_id: item.presentationId,
        presentation_title: item.presentationTitle,
        section_index: item.sectionIndex,
        language: item.language,
        mode: item.mode,
        topic_name: item.topicName,
        simple_definition: item.simpleDefinition,
        detailed_explanation: item.detailedExplanation,
        important_key_points: item.importantKeyPoints,
        real_life_example: item.realLifeExample,
        important_terminology: item.importantTerminology,
        possible_teacher_questions: item.possibleTeacherQuestions,
        short_revision_notes: item.shortRevisionNotes,
        provider: item.provider,
        is_demo: item.isDemo,
        created_at: item.createdAt,
      });
      if (error) throw new Error(error.message);
      return item;
    }
    const store = readLocalDb();
    store.explanations.unshift(item);
    writeLocalDb(store);
    return item;
  },

  async deleteExplanation(userId: string, id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase()
        .from("vm_explanations")
        .delete()
        .eq("user_id", userId)
        .eq("id", id);
      return !error;
    }
    const store = readLocalDb();
    const before = store.explanations.length;
    store.explanations = store.explanations.filter((e) => !(e.userId === userId && e.id === id));
    writeLocalDb(store);
    return store.explanations.length < before;
  },

  // ---------------- VIVA SESSIONS ----------------
  async listVivaSessions(userId: string): Promise<VivaSession[]> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_viva_sessions")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return (data || []).map(mapVivaRow);
    }
    return readLocalDb()
      .vivaSessions.filter((v) => v.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getVivaSession(userId: string, id: string): Promise<VivaSession | null> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_viva_sessions")
        .select("*")
        .eq("user_id", userId)
        .eq("id", id)
        .maybeSingle();
      return data ? mapVivaRow(data) : null;
    }
    return (
      readLocalDb().vivaSessions.find((v) => v.userId === userId && v.id === id) || null
    );
  },

  async createVivaSession(item: VivaSession): Promise<VivaSession> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_viva_sessions").insert({
        id: item.id,
        user_id: item.userId,
        presentation_id: item.presentationId || null,
        topic: item.topic,
        difficulty: item.difficulty,
        question_count: item.questionCount,
        language: item.language,
        status: item.status,
        current_index: item.currentIndex,
        questions: item.questions,
        summary: item.summary || null,
        average_score: item.averageScore,
        provider: item.provider,
        is_demo: item.isDemo,
        created_at: item.createdAt,
        updated_at: item.updatedAt,
      });
      if (error) throw new Error(error.message);
      return item;
    }
    const store = readLocalDb();
    store.vivaSessions.unshift(item);
    writeLocalDb(store);
    return item;
  },

  async updateVivaSession(userId: string, session: VivaSession): Promise<VivaSession> {
    const updated = { ...session, updatedAt: new Date().toISOString() };
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase()
        .from("vm_viva_sessions")
        .update({
          status: updated.status,
          current_index: updated.currentIndex,
          questions: updated.questions,
          summary: updated.summary || null,
          average_score: updated.averageScore,
          updated_at: updated.updatedAt,
        })
        .eq("user_id", userId)
        .eq("id", updated.id);
      if (error) throw new Error(error.message);
      return updated;
    }
    const store = readLocalDb();
    const idx = store.vivaSessions.findIndex((v) => v.userId === userId && v.id === updated.id);
    if (idx !== -1) store.vivaSessions[idx] = updated;
    writeLocalDb(store);
    return updated;
  },

  async deleteVivaSession(userId: string, id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase()
        .from("vm_viva_sessions")
        .delete()
        .eq("user_id", userId)
        .eq("id", id);
      return !error;
    }
    const store = readLocalDb();
    const before = store.vivaSessions.length;
    store.vivaSessions = store.vivaSessions.filter((v) => !(v.userId === userId && v.id === id));
    writeLocalDb(store);
    return store.vivaSessions.length < before;
  },

  // ---------------- REFINED ANSWERS ----------------
  async listRefinedAnswers(userId: string): Promise<RefinedAnswer[]> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_refined_answers")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return (data || []).map(mapRefinedRow);
    }
    return readLocalDb()
      .refinedAnswers.filter((r) => r.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createRefinedAnswer(item: RefinedAnswer): Promise<RefinedAnswer> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_refined_answers").insert({
        id: item.id,
        user_id: item.userId,
        presentation_id: item.presentationId || null,
        question_context: item.questionContext || null,
        original_answer: item.originalAnswer,
        action: item.action,
        professional_english: item.professionalEnglish,
        simple_roman_urdu: item.simpleRomanUrdu,
        thirty_second_pitch: item.thirtySecondPitch,
        detailed_answer: item.detailedAnswer,
        important_keywords: item.importantKeywords,
        external_fact_note: item.externalFactNote || null,
        provider: item.provider,
        is_demo: item.isDemo,
        created_at: item.createdAt,
      });
      if (error) throw new Error(error.message);
      return item;
    }
    const store = readLocalDb();
    store.refinedAnswers.unshift(item);
    writeLocalDb(store);
    return item;
  },

  async deleteRefinedAnswer(userId: string, id: string): Promise<boolean> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase()
        .from("vm_refined_answers")
        .delete()
        .eq("user_id", userId)
        .eq("id", id);
      return !error;
    }
    const store = readLocalDb();
    const before = store.refinedAnswers.length;
    store.refinedAnswers = store.refinedAnswers.filter((r) => !(r.userId === userId && r.id === id));
    writeLocalDb(store);
    return store.refinedAnswers.length < before;
  },

  // ---------------- QUESTION SETS ----------------
  async listQuestionSets(userId: string): Promise<QuestionSet[]> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_question_sets")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return (data || []).map(mapQuestionSetRow);
    }
    return readLocalDb()
      .questionSets.filter((q) => q.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createQuestionSet(item: QuestionSet): Promise<QuestionSet> {
    if (isSupabaseConfigured()) {
      const { error } = await getSupabase().from("vm_question_sets").insert({
        id: item.id,
        user_id: item.userId,
        presentation_id: item.presentationId || null,
        topic: item.topic,
        language: item.language,
        questions: item.questions,
        provider: item.provider,
        is_demo: item.isDemo,
        created_at: item.createdAt,
      });
      if (error) throw new Error(error.message);
      return item;
    }
    const store = readLocalDb();
    store.questionSets.unshift(item);
    writeLocalDb(store);
    return item;
  },

  async updateQuestionSetPractice(
    userId: string,
    setId: string,
    questionId: string,
    score: number,
    feedback: string
  ): Promise<void> {
    if (isSupabaseConfigured()) {
      const { data } = await getSupabase()
        .from("vm_question_sets")
        .select("questions")
        .eq("user_id", userId)
        .eq("id", setId)
        .maybeSingle();
      if (!data) return;
      const updated = ((data.questions as QuestionSet["questions"]) || []).map((q) =>
        q.id === questionId ? { ...q, practiceScore: score, practiceFeedback: feedback } : q
      );
      await getSupabase()
        .from("vm_question_sets")
        .update({ questions: updated })
        .eq("user_id", userId)
        .eq("id", setId);
      return;
    }
    const store = readLocalDb();
    const target = store.questionSets.find((s) => s.userId === userId && s.id === setId);
    if (!target) return;
    target.questions = target.questions.map((q) =>
      q.id === questionId ? { ...q, practiceScore: score, practiceFeedback: feedback } : q
    );
    writeLocalDb(store);
  },

  async clearUserData(userId: string): Promise<void> {
    if (isSupabaseConfigured()) {
      const client = getSupabase();
      await Promise.all([
        client.from("vm_presentations").delete().eq("user_id", userId),
        client.from("vm_explanations").delete().eq("user_id", userId),
        client.from("vm_viva_sessions").delete().eq("user_id", userId),
        client.from("vm_refined_answers").delete().eq("user_id", userId),
        client.from("vm_question_sets").delete().eq("user_id", userId),
      ]);
      return;
    }
    const store = readLocalDb();
    store.presentations = store.presentations.filter((p) => p.userId !== userId);
    store.explanations = store.explanations.filter((e) => e.userId !== userId);
    store.vivaSessions = store.vivaSessions.filter((v) => v.userId !== userId);
    store.refinedAnswers = store.refinedAnswers.filter((r) => r.userId !== userId);
    store.questionSets = store.questionSets.filter((q) => q.userId !== userId);
    writeLocalDb(store);
  },
};
