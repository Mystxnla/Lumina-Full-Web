import { CHAPTERS, SUBTESTS, type ContentQuestion } from "./content";

export type TryoutQuestion = ContentQuestion & {
  subtestId: string;
  subtestShort: string;
  subtestName: string;
  chapterId: string;
  chapterTitle: string;
};

export type TryoutPackage = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  level: "Pemula" | "Menengah" | "Tantangan";
  durationMinutes: number;
  questions: TryoutQuestion[];
};

export type SubtestScoreSummary = {
  subtestId: string;
  short: string;
  name: string;
  correct: number;
  total: number;
  score: number;
};

export type TryoutAttempt = {
  packageId: string;
  completedAt: string;
  durationUsedSec: number;
  answers: Record<string, number>;
  flagged: string[];
  correctCount: number;
  totalCount: number;
  utbkScore: number;
  bySubtest: SubtestScoreSummary[];
};

const STORAGE_KEY = "lumina_tryout_attempts_v1";

function poolBySubtest(subtestId: string): TryoutQuestion[] {
  const sub = SUBTESTS.find((s) => s.id === subtestId);
  if (!sub) return [];
  const list: TryoutQuestion[] = [];
  for (const ch of CHAPTERS) {
    if (ch.subtestId !== subtestId) continue;
    const all = [...ch.latsol, ...ch.similar, ...ch.warmup];
    for (const q of all) {
      list.push({
        ...q,
        subtestId: sub.id,
        subtestShort: sub.short,
        subtestName: sub.name,
        chapterId: ch.id,
        chapterTitle: ch.title,
      });
    }
  }
  return list;
}

function pickQuestions(perSubtest: number, offset: number): TryoutQuestion[] {
  const result: TryoutQuestion[] = [];
  for (const sub of SUBTESTS) {
    const pool = poolBySubtest(sub.id);
    if (pool.length === 0) continue;
    for (let i = 0; i < Math.min(perSubtest, pool.length); i++) {
      const idx = (offset + i) % pool.length;
      const item = pool[idx]!;
      result.push({
        ...item,
        id: `${sub.id}-${offset}-${i}-${item.id}`,
      });
    }
  }
  return result;
}

export const TRYOUT_PACKAGES: TryoutPackage[] = [
  {
    id: "to-1",
    code: "TO #1",
    title: "Mini Tryout Pemetaan",
    subtitle: "Pemanasan cepat lintas 4 subtes untuk mengukur kesiapan awal dengan timer CBT.",
    level: "Pemula",
    durationMinutes: 15,
    questions: pickQuestions(3, 0),
  },
  {
    id: "to-2",
    code: "TO #2",
    title: "Simulasi UTBK Nasional",
    subtitle: "Paket simulasi seimbang dengan variasi soal penalaran, bacaan, dan kuantitatif.",
    level: "Menengah",
    durationMinutes: 25,
    questions: pickQuestions(5, 2),
  },
  {
    id: "to-3",
    code: "TO #3",
    title: "Tryout Final Prediksi SNBT",
    subtitle: "Uji ketahanan penuh dengan komposisi soal lebih padat mendekati tekanan hari-H.",
    level: "Tantangan",
    durationMinutes: 30,
    questions: pickQuestions(6, 5),
  },
];

export function getTryoutPackage(id?: string): TryoutPackage | null {
  if (!id) return null;
  return TRYOUT_PACKAGES.find((p) => p.id === id) ?? null;
}

/** Konversi akurasi ke estimasi skor skala UTBK (250–960). */
export function estimateUtbkScore(correct: number, total: number): number {
  if (total <= 0) return 250;
  const ratio = Math.max(0, Math.min(1, correct / total));
  return Math.round(250 + ratio * 710);
}

/** Estimasi skor referensi target berdasarkan kampus & jurusan (data contoh untuk demo). */
export function getCampusTargetScore(campusName?: string | null, majorName?: string | null): number {
  const c = (campusName ?? "").toLowerCase();
  const m = (majorName ?? "").toLowerCase();
  let base = 680;
  if (c.includes("indonesia") || c.includes("bandung") || c.includes("gadjah mada")) {
    base = 720;
  } else if (c.includes("sepuluh nopember") || c.includes("airlangga")) {
    base = 695;
  } else if (c.includes("padjadjaran") || c.includes("ipb") || c.includes("pertanian")) {
    base = 680;
  }
  if (m.includes("kedokteran") || m.includes("informatika") || m.includes("ilmu komputer")) {
    base += 30;
  }
  return base;
}

export function evaluateTryout(
  pkg: TryoutPackage,
  answers: Record<string, number>,
  flagged: string[],
  durationUsedSec: number,
): TryoutAttempt {
  let correctCount = 0;
  const grouped = new Map<string, { short: string; name: string; correct: number; total: number }>();

  for (const q of pkg.questions) {
    const entry = grouped.get(q.subtestId) ?? {
      short: q.subtestShort,
      name: q.subtestName,
      correct: 0,
      total: 0,
    };
    entry.total += 1;
    if (answers[q.id] === q.answer) {
      entry.correct += 1;
      correctCount += 1;
    }
    grouped.set(q.subtestId, entry);
  }

  const bySubtest: SubtestScoreSummary[] = Array.from(grouped.entries()).map(([subtestId, s]) => ({
    subtestId,
    short: s.short,
    name: s.name,
    correct: s.correct,
    total: s.total,
    score: estimateUtbkScore(s.correct, s.total),
  }));

  return {
    packageId: pkg.id,
    completedAt: new Date().toISOString(),
    durationUsedSec,
    answers,
    flagged,
    correctCount,
    totalCount: pkg.questions.length,
    utbkScore: estimateUtbkScore(correctCount, pkg.questions.length),
    bySubtest,
  };
}

export function loadTryoutAttempts(): Record<string, TryoutAttempt> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, TryoutAttempt>;
  } catch {
    return {};
  }
}

export function saveTryoutAttempt(attempt: TryoutAttempt): Record<string, TryoutAttempt> {
  const all = loadTryoutAttempts();
  all[attempt.packageId] = attempt;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    /* abaikan jika storage penuh */
  }
  return all;
}
