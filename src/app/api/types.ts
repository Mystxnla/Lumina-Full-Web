import type {
  AdminAiStatus,
  AdminAiTestResult,
  AdminCampus,
  AdminMaterialCard,
  AdminOverviewResponse,
  AdminQuestion,
  AdminSubtest,
  AdminUserDetail,
  AdminUserSummary,
  CampusesResponse,
  ChapterDetail,
  ChatMessage,
  ChatResponse,
  DiagnosticResponse,
  EndingResponse,
  LogbookResponse,
  MapResponse,
  MeResponse,
  QuestionKind,
  QuestionsResponse,
  RecommendResponse,
  SkillTreeResponse,
  StageKey,
  StageSubmitResult,
  UserRole,
  WeaknessResponse,
  XRayResponse,
} from "../types";

/** Jawaban user: id soal ke indeks pilihan. */
export type Answers = Record<string, number>;

export type AdminSubtestInput = {
  id?: string;
  name: string;
  short: string;
  implemented: boolean;
  orderIndex?: number;
};

export type AdminChapterInput = {
  id?: string;
  subtestId: string;
  title: string;
  submateri: string[];
  orderIndex?: number;
};

export type AdminMaterialInput = {
  submateri: string;
  rule: string;
  example: string;
  trap: string;
  orderIndex?: number;
};

export type AdminQuestionInput = {
  id?: string;
  chapterId: string | null;
  kind: QuestionKind;
  submateri: string;
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  misconception: string;
  orderIndex?: number;
};

export type AdminCampusInput = {
  id?: string;
  name: string;
  short: string;
  city: string;
  logoUrl?: string | null;
};

export type AdminMajorInput = {
  id?: string;
  campusId: string;
  name: string;
  faculty: string;
  field: string;
  focusSubtest: string;
};

/** Semua panggilan ke backend. Implementasinya: server tiruan (mock.ts) atau fetch (http.ts). */
export type LuminaApi = {
  login(email: string, password: string): Promise<MeResponse>;
  adminLogin(email: string, password: string): Promise<MeResponse>;
  register(name: string, email: string, password: string): Promise<MeResponse>;
  me(): Promise<MeResponse>;
  logout(): Promise<void>;
  getCampuses(): Promise<CampusesResponse>;
  saveCampus(campusId: string, majorId: string): Promise<MeResponse>;
  /** Jalur B: user belum tahu kampus, pilihan ditunda sampai rekomendasi. */
  skipCampus(): Promise<MeResponse>;
  /** Rekomendasi kampus dari LLM berdasarkan hasil diagnostik dan minat (S13). */
  recommendCampus(interests: string[]): Promise<RecommendResponse>;
  getDiagnostic(): Promise<DiagnosticResponse>;
  submitDiagnostic(answers: Answers): Promise<WeaknessResponse>;
  getWeakness(): Promise<WeaknessResponse>;
  getMap(): Promise<MapResponse>;
  getSkillTree(): Promise<SkillTreeResponse>;
  getLogbook(): Promise<LogbookResponse>;
  getChapter(id: string): Promise<ChapterDetail>;
  getQuestions(id: string, stage: StageKey): Promise<QuestionsResponse>;
  submitStage(id: string, stage: StageKey, answers: Answers): Promise<StageSubmitResult>;
  xray(questionId: string, chosen: number): Promise<XRayResponse>;
  getEnding(): Promise<EndingResponse>;
  chat(message: string, history?: ChatMessage[]): Promise<ChatResponse>;

  // Admin Panel APIs
  adminGetOverview(): Promise<AdminOverviewResponse>;
  adminListUsers(params?: { q?: string; role?: string }): Promise<{ users: AdminUserSummary[] }>;
  adminGetUser(id: string): Promise<AdminUserDetail>;
  adminUpdateUserRole(id: string, role: UserRole): Promise<{ id: string; role: UserRole }>;
  adminResetUserProgress(id: string): Promise<{ ok: boolean }>;
  adminDeleteUser(id: string): Promise<void>;

  adminGetCurriculum(): Promise<{ subtests: AdminSubtest[] }>;
  adminCreateSubtest(input: AdminSubtestInput): Promise<unknown>;
  adminUpdateSubtest(id: string, input: Partial<AdminSubtestInput>): Promise<unknown>;
  adminDeleteSubtest(id: string): Promise<void>;

  adminCreateChapter(input: AdminChapterInput): Promise<unknown>;
  adminUpdateChapter(id: string, input: Partial<AdminChapterInput>): Promise<unknown>;
  adminDeleteChapter(id: string): Promise<void>;

  adminListMaterials(chapterId: string): Promise<{ materials: AdminMaterialCard[] }>;
  adminCreateMaterial(chapterId: string, input: AdminMaterialInput): Promise<AdminMaterialCard>;
  adminUpdateMaterial(id: string, input: Partial<AdminMaterialInput>): Promise<AdminMaterialCard>;
  adminDeleteMaterial(id: string): Promise<void>;

  adminListQuestions(params?: {
    kind?: string;
    chapterId?: string;
    q?: string;
  }): Promise<{ questions: AdminQuestion[] }>;
  adminCreateQuestion(input: AdminQuestionInput): Promise<AdminQuestion>;
  adminUpdateQuestion(id: string, input: Partial<AdminQuestionInput>): Promise<AdminQuestion>;
  adminDeleteQuestion(id: string): Promise<void>;

  adminListCampuses(): Promise<{ campuses: AdminCampus[] }>;
  adminCreateCampus(input: AdminCampusInput): Promise<unknown>;
  adminUpdateCampus(id: string, input: Partial<AdminCampusInput>): Promise<unknown>;
  adminDeleteCampus(id: string): Promise<void>;

  adminCreateMajor(input: AdminMajorInput): Promise<unknown>;
  adminUpdateMajor(id: string, input: Partial<Omit<AdminMajorInput, "campusId">>): Promise<unknown>;
  adminDeleteMajor(id: string): Promise<void>;

  adminGetAiStatus(): Promise<AdminAiStatus>;
  adminTestAi(): Promise<AdminAiTestResult>;
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
