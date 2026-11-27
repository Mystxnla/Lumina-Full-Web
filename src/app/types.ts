// Tipe data yang dipakai bersama oleh layar dan lapisan API.
// Bentuknya mengikuti kontrak API usulan di PRD Frontend bagian 9.

export type StageStatus = "locked" | "available" | "done";
export type StageKey = "belajar" | "latsol" | "review";
export type QuestionStatus = "unanswered" | "correct" | "wrong";
export type SessionStatus = "checking" | "authenticated" | "unauthenticated";

export type Question = {
  id: string;
  prompt: string;
  options: string[];
  /** Indeks jawaban benar. Dikirim backend agar umpan balik bisa langsung tampil. */
  answer: number;
  submateri: string;
  /** Pembahasan statis, juga dipakai sebagai cadangan jika X-Ray gagal. */
  explanation: string;
};

export type UserRole = "USER" | "ADMIN";
export type QuestionKind = "DIAGNOSTIC" | "WARMUP" | "LATSOL" | "SIMILAR";

export type User = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  campusId: string | null;
  majorId: string | null;
  /** true jika user memilih "belum tahu kampus" dan menunggu rekomendasi AI (Jalur B). */
  campusUndecided: boolean;
  diagnosticDone: boolean;
};

export type MeResponse = { user: User; nextRoute: string };

export type Major = { id: string; name: string; faculty?: string };
export type Campus = {
  id: string;
  name: string;
  short: string;
  city: string;
  logoUrl?: string | null;
  majors: Major[];
};
export type CampusesResponse = { campuses: Campus[]; source: string };

export type DiagnosticResponse = { questions: Question[] };
export type WeaknessItem = { submateri: string; subtest: string; percent: number };
export type WeaknessResponse = { items: WeaknessItem[] };

export type MapChapter = {
  id: string;
  title: string;
  subtestId: string;
  subtestName: string;
  submateri: string[];
  status: "available" | "done";
  stars: number;
  xp: number;
  xpMax: number;
};

export type MapSubtestGroup = {
  id: string;
  name: string;
  short: string;
  /** false berarti subtes belum punya isi (tampil "segera hadir"). */
  implemented: boolean;
  chapters: MapChapter[];
  done: number;
  total: number;
};

export type MapResponse = {
  /** 7 subtes SNBT berurutan; yang belum diisi berisi chapters kosong. */
  groups: MapSubtestGroup[];
  chaptersDone: number;
  chaptersTotal: number;
  campusXp: number;
  campusXpTarget: number;
  campusName: string;
  majorName: string;
  allDone: boolean;
};

export type SkillLeaf = {
  id: string;
  name: string;
  /** true jika bab pemilik submateri ini lulus Latsol. */
  mastered: boolean;
  chapterId: string;
  chapterTitle: string;
};

export type SkillBranch = {
  id: string;
  name: string;
  short: string;
  implemented: boolean;
  leaves: SkillLeaf[];
  mastered: number;
  total: number;
};

export type SkillTreeResponse = {
  branches: SkillBranch[];
  totalMastered: number;
  totalSkills: number;
};

export type LogbookEntry = {
  chapterId: string;
  title: string;
  subtestName: string;
  subtestShort: string;
  stars: number;
  /** true jika seluruh tahap (sampai Review) selesai. */
  done: boolean;
  belajar: boolean;
  latsolPassed: boolean;
  review: boolean;
  submateri: string[];
  xp: number;
  xpMax: number;
};

export type LogbookResponse = {
  /** Bab yang pernah dikerjakan (minimal satu tahap). */
  entries: LogbookEntry[];
  totalDone: number;
  totalChapters: number;
};

export type MaterialCard = { submateri: string; rule: string; example: string; trap: string };

export type ChapterDetail = {
  id: string;
  title: string;
  subtest: string;
  submateri: string[];
  stages: { key: StageKey; status: StageStatus }[];
  latsolStars: number;
  xpEarned: number;
  xpMax: number;
  materials: MaterialCard[];
};

export type QuestionsResponse = { stage: StageKey; questions: Question[] };

export type StageSubmitResult = {
  stage: StageKey;
  correct: number;
  total: number;
  percent: number;
  passed: boolean;
  stars: number;
  xpGained: number;
  chapterXp: number;
  campusXp: number;
  campusXpTarget: number;
  chapterDone: boolean;
  allDone: boolean;
};

export type XRayResponse = { misconception: string; explanation: string };

export type EndingResponse = {
  campusName: string;
  majorName: string;
  totalXp: number;
  stars: number;
  maxStars: number;
  chaptersDone: number;
};

export type Recommendation = {
  campusId: string;
  campusName: string;
  city: string;
  majorId: string;
  majorName: string;
  /** Tingkat kecocokan, bukan peluang diterima. */
  fit: "sangat_cocok" | "cocok";
  reason: string;
};

export type RecommendResponse = {
  recommendations: Recommendation[];
  /** "ai" jika dari LLM, "fallback" jika memakai aturan cadangan. */
  source: "ai" | "fallback";
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type ChatResponse = {
  reply: string;
  inScope: boolean;
  source: "ai" | "fallback";
};

/* ============================================================================
 * Admin Panel DTOs
 * ==========================================================================*/
export type AdminOverviewResponse = {
  stats: {
    totalUsers: number;
    totalAdmins: number;
    diagnosticDoneUsers: number;
    diagnosticRate: number;
    completedChaptersCount: number;
    totalCampuses: number;
    totalMajors: number;
    totalSubtests: number;
    totalChapters: number;
    totalMaterials: number;
    totalQuestions: number;
  };
  topCampuses: {
    id: string;
    name: string;
    short: string;
    city: string;
    userCount: number;
    majorCount: number;
  }[];
  subtestReadiness: {
    id: string;
    name: string;
    short: string;
    implemented: boolean;
    chapterCount: number;
    materialCount: number;
    questionCount: number;
  }[];
  recentUsers: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    isDemo: boolean;
    campusShort: string | null;
    majorName: string | null;
    diagnosticDone: boolean;
    createdAt: string;
  }[];
};

export type AdminUserSummary = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDemo: boolean;
  campusId: string | null;
  campusName: string | null;
  campusShort: string | null;
  majorName: string | null;
  campusUndecided: boolean;
  diagnosticDone: boolean;
  chaptersDone: number;
  totalXp: number;
  totalStars: number;
  createdAt: string;
};

export type AdminUserDetail = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isDemo: boolean;
  campusName: string | null;
  majorName: string | null;
  createdAt: string;
  diagnostics: { submateri: string; subtestName: string; percent: number }[];
  chapters: {
    chapterId: string;
    chapterTitle: string;
    subtestShort: string;
    belajar: boolean;
    latsolStars: number;
    latsolPassed: boolean;
    review: boolean;
    xp: number;
  }[];
};

export type AdminChapter = {
  id: string;
  subtestId: string;
  title: string;
  submateri: string[];
  orderIndex: number;
  materialCount: number;
  questionCounts: { WARMUP: number; LATSOL: number; SIMILAR: number };
};

export type AdminSubtest = {
  id: string;
  name: string;
  short: string;
  implemented: boolean;
  orderIndex: number;
  chapters: AdminChapter[];
};

export type AdminMaterialCard = {
  id: string;
  chapterId: string;
  submateri: string;
  rule: string;
  example: string;
  trap: string;
  orderIndex: number;
};

export type AdminQuestion = {
  id: string;
  chapterId: string | null;
  chapterTitle: string | null;
  kind: QuestionKind;
  submateri: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  misconception: string;
  orderIndex: number;
};

export type AdminMajor = {
  id: string;
  campusId: string;
  name: string;
  faculty: string;
  field: string;
  focusSubtest: string;
  userCount: number;
};

export type AdminCampus = {
  id: string;
  name: string;
  short: string;
  city: string;
  logoUrl: string | null;
  userCount: number;
  majors: AdminMajor[];
};

export type AdminAiStatus = {
  configured: boolean;
  keyCount: number;
  model: string;
  xrayCacheSize: number;
};

export type AdminAiTestResult = {
  ok: boolean;
  model: string;
  latencyMs: number;
  sample?: string;
  error?: string;
};
