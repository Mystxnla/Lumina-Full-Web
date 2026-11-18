import type {
  CampusesResponse,
  ChapterDetail,
  DiagnosticResponse,
  EndingResponse,
  LogbookResponse,
  MapResponse,
  MeResponse,
  QuestionsResponse,
  RecommendResponse,
  SkillTreeResponse,
  StageKey,
  StageSubmitResult,
  WeaknessResponse,
  XRayResponse,
} from "../types";

/** Jawaban user: id soal ke indeks pilihan. */
export type Answers = Record<string, number>;

/** Semua panggilan ke backend. Implementasinya: server tiruan (mock.ts) atau fetch (http.ts). */
export type LuminaApi = {
  login(email: string, password: string): Promise<MeResponse>;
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
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
