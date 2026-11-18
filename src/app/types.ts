// Tipe data yang dipakai bersama oleh layar dan lapisan API.
// Bentuknya mengikuti kontrak API usulan di PRD Frontend bagian 9.

export type IslandStatus = "locked" | "active" | "done" | "boss" | "coming_soon";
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

export type User = {
  id: string;
  name: string;
  email: string;
  campusId: string | null;
  majorId: string | null;
  /** true jika user memilih "belum tahu kampus" dan menunggu rekomendasi AI (Jalur B). */
  campusUndecided: boolean;
  diagnosticDone: boolean;
};

export type MeResponse = { user: User; nextRoute: string };

export type Major = { id: string; name: string };
export type Campus = { id: string; name: string; short: string; city: string; majors: Major[] };
export type CampusesResponse = { campuses: Campus[]; source: string };

export type DiagnosticResponse = { questions: Question[] };
export type WeaknessItem = { submateri: string; subtest: string; percent: number };
export type WeaknessResponse = { items: WeaknessItem[] };

export type MapIsland = {
  id: string;
  title: string;
  subtest: string;
  status: IslandStatus;
  stars?: number;
  /** Posisi horizontal ditulis manual di data (PRD FR-5.7). */
  position: "left" | "center" | "right";
  chapterId?: string;
};

export type MapResponse = {
  subtestName: string;
  islands: MapIsland[];
  islandsDone: number;
  islandsTotal: number;
  campusXp: number;
  campusXpTarget: number;
  campusName: string;
  majorName: string;
  allDone: boolean;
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
