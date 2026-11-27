import { MOCK } from "@/config";
import { CAMPUSES, CAMPUS_SOURCE, INTERESTS, MAJOR_META } from "../data/campuses";
import {
  CHAPTERS,
  COMING_SOON,
  DIAGNOSTIC,
  SUBTESTS,
  findChapter,
  type ContentQuestion,
} from "../data/content";
import type {
  ChapterDetail,
  LogbookEntry,
  MapChapter,
  MapSubtestGroup,
  MeResponse,
  Question,
  SkillBranch,
  SkillLeaf,
  StageKey,
  StageStatus,
  User,
  UserRole,
  WeaknessItem,
} from "../types";
import { createMockAdminApi } from "./mockAdmin";
import { ApiError, type Answers, type LuminaApi } from "./types";

/*
  Server tiruan untuk demo. Meniru perilaku backend Express:
  session, aturan XP, bintang, dan urutan buka-kunci dijalankan di sini, bukan di layar.
  Data disimpan di sessionStorage agar refresh halaman tidak menghapus progres.
*/

const BELAJAR_XP = 20;
const LATSOL_XP_BY_STARS = [0, 20, 30, 40];
const REVIEW_XP = 30;
const CHAPTER_XP = BELAJAR_XP + LATSOL_XP_BY_STARS[3] + REVIEW_XP;
const PASS_PERCENT = 70;

type ChapterProgress = {
  belajar: boolean;
  latsolStars: number;
  latsolPassed: boolean;
  review: boolean;
  xp: number;
  lastWrong: string[];
};

type Progress = {
  campusId: string | null;
  majorId: string | null;
  campusUndecided?: boolean;
  diagnostic: WeaknessItem[] | null;
  chapters: Record<string, ChapterProgress>;
};

type Account = {
  id: string;
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  isDemo?: boolean;
};
type Db = {
  sessionUserId: string | null;
  progress: Record<string, Progress>;
  accounts?: Account[];
};

const USERS: Account[] = [
  { id: "u-awal", name: "Aruna", email: "demo@lumina.id", password: "lumina123", role: "USER", isDemo: true },
  { id: "u-tamat", name: "Bima", email: "tamat@lumina.id", password: "lumina123", role: "USER", isDemo: true },
  { id: "u-admin", name: "Admin Lumina", email: "admin@lumina.id", password: "admin123", role: "ADMIN", isDemo: false },
];

const emptyChapter = (): ChapterProgress => ({
  belajar: false,
  latsolStars: 0,
  latsolPassed: false,
  review: false,
  xp: 0,
  lastWrong: [],
});

function freshProgress(userId: string): Progress {
  const chapters = Object.fromEntries(CHAPTERS.map((c) => [c.id, emptyChapter()]));
  if (userId !== "u-tamat") return { campusId: null, majorId: null, diagnostic: null, chapters };

  // Akun "hampir tamat": semua bab selesai kecuali Review di bab terakhir.
  const stars = [3, 2, 3, 3, 2, 3, 2, 3, 2];
  CHAPTERS.forEach((c, i) => {
    const last = i === CHAPTERS.length - 1;
    chapters[c.id] = {
      belajar: true,
      latsolStars: stars[i],
      latsolPassed: true,
      review: !last,
      xp: BELAJAR_XP + LATSOL_XP_BY_STARS[stars[i]] + (last ? 0 : REVIEW_XP),
      lastWrong: last ? [c.latsol[4].id] : [],
    };
  });
  return {
    campusId: "itb",
    majorId: "itb-if",
    diagnostic: computeWeakness(
      Object.fromEntries(
        DIAGNOSTIC.map((q, i) => [q.id, i % 3 === 0 ? (q.answer + 1) % 4 : q.answer]),
      ),
    ),
    chapters,
  };
}

const KEY = "lumina-mock-db";

function load(): Db {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    // sessionStorage tidak tersedia: lanjut dengan data kosong.
  }
  return { sessionUserId: null, progress: {} };
}

function save(db: Db) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(db));
  } catch {
    // Abaikan; progres hanya bertahan selama halaman terbuka.
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Akun demo ditambah akun yang didaftarkan lewat layar Daftar. */
const allUsers = (db: Db) => [...USERS, ...(db.accounts ?? [])];
const isDemo = (id: string) => USERS.some((u) => u.id === id && u.isDemo);

/** Ambil user dari "cookie session". Melempar 401 jika belum masuk. */
function requireSession(db: Db) {
  const user = allUsers(db).find((u) => u.id === db.sessionUserId);
  if (!user) throw new ApiError(401, "Sesi kamu berakhir, silakan masuk lagi.");
  const progress = db.progress[user.id] ?? freshProgress(user.id);
  db.progress[user.id] = progress;
  return { user, progress };
}

function toUser(u: Account, p: Progress): User {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role ?? "USER",
    campusId: p.campusId,
    majorId: p.majorId,
    campusUndecided: Boolean(p.campusUndecided) && !p.campusId,
    diagnosticDone: p.diagnostic !== null,
  };
}

function nextRoute(u: Account, p: Progress) {
  if ((u.role ?? "USER") === "ADMIN") return "/admin";
  if (!p.campusId && !p.campusUndecided) return "/kampus";
  if (!p.diagnostic) return "/diagnostik";
  // Jalur B: setelah diagnostik, user memilih dari rekomendasi atau memilih sendiri.
  if (!p.campusId) return "/rekomendasi";
  return "/peta";
}

function me(u: Account, p: Progress): MeResponse {
  return { user: toUser(u, p), nextRoute: nextRoute(u, p) };
}

/** Soal yang dikirim ke layar: tanpa teks miskonsepsi (itu jatah X-Ray). */
const publicQuestion = ({ misconception: _m, ...q }: ContentQuestion): Question => q;

function computeWeakness(answers: Answers): WeaknessItem[] {
  const bySub = new Map<string, { correct: number; total: number }>();
  for (const q of DIAGNOSTIC) {
    const s = bySub.get(q.submateri) ?? { correct: 0, total: 0 };
    s.total += 1;
    if (answers[q.id] === q.answer) s.correct += 1;
    bySub.set(q.submateri, s);
  }
  const subtestOfSub = (sub: string) => {
    const ch = CHAPTERS.find((c) => c.submateri.includes(sub));
    return SUBTESTS.find((s) => s.id === ch?.subtestId)?.name ?? "";
  };
  return [...bySub.entries()]
    .map(([submateri, s]) => ({
      submateri,
      subtest: subtestOfSub(submateri),
      percent: Math.round((s.correct / s.total) * 100),
    }))
    .sort((a, b) => a.percent - b.percent);
}

const chapterDone = (c: ChapterProgress) => c.review;

function campusXp(p: Progress) {
  return Object.values(p.chapters).reduce((sum, c) => sum + c.xp, 0);
}

function stageStatuses(c: ChapterProgress): { key: StageKey; status: StageStatus }[] {
  return [
    { key: "belajar", status: c.belajar ? "done" : "available" },
    { key: "latsol", status: !c.belajar ? "locked" : c.latsolPassed ? "done" : "available" },
    { key: "review", status: !c.latsolPassed ? "locked" : c.review ? "done" : "available" },
  ];
}

function chapterAccess(id: string) {
  const chapter = findChapter(id);
  if (!chapter) throw new ApiError(404, "Bab tidak ditemukan.");
  // Bab boleh dikerjakan dalam urutan bebas; kunci antartahap tetap dijalankan di stageStatuses.
  return chapter;
}

function starsFor(percent: number) {
  if (percent >= 90) return 3;
  if (percent >= 80) return 2;
  if (percent >= PASS_PERCENT) return 1;
  return 0;
}

/** Singkatan nama subtes dari nama panjang, melewatkan kata penghubung. */
const SHORT_STOP = new Set(["dan", "atau", "di", "ke", "dari", "yang", "untuk", "pada", "dalam"]);
function shortOf(name: string) {
  const words = name.split(/\s+/).filter((w) => w && !SHORT_STOP.has(w.toLowerCase()));
  const s = words.map((w) => w[0] ?? "").join("").toUpperCase().slice(0, 4);
  return s || "?";
}

/**
 * Meniru rekomendasi LLM: jurusan dinilai dari minat dan subtes terkuat di hasil diagnostik.
 * Jika LLM gagal, backend tetap mengembalikan hasil aturan ini dengan source "fallback".
 */
function recommend(weakness: WeaknessItem[], interests: string[], source: "ai" | "fallback") {
  type SubId = "pu" | "pbm" | "pk" | "pm";
  const subOf = (sub: string): SubId =>
    (CHAPTERS.find((c) => c.submateri.includes(sub))?.subtestId as SubId) ?? "pu";
  const avg = (id: SubId) => {
    const items = weakness.filter((w) => subOf(w.submateri) === id);
    return items.length ? Math.round(items.reduce((s, w) => s + w.percent, 0) / items.length) : 0;
  };
  const scores: Record<SubId, number> = { pu: avg("pu"), pbm: avg("pbm"), pk: avg("pk"), pm: avg("pm") };
  const strongest = (Object.keys(scores) as SubId[]).reduce((a, b) =>
    scores[a] >= scores[b] ? a : b,
  );
  const bestSub = (id: SubId) =>
    [...weakness].filter((w) => subOf(w.submateri) === id).sort((a, b) => b.percent - a.percent)[0]
      ?.submateri;
  const interestLabel = (id: string) =>
    INTERESTS.find((i) => i.id === id)?.label.toLowerCase() ?? id;

  const candidates = CAMPUSES.flatMap((c) =>
    c.majors.map((m) => {
      const meta = MAJOR_META[m.id] ?? { field: "", focus: "pu" as const };
      const score =
        (interests.includes(meta.field) ? 3 : 0) +
        (meta.focus === strongest ? 2 : 0) +
        scores[meta.focus] / 100;
      return { c, m, meta, score };
    }),
  ).sort((a, b) => b.score - a.score);

  // Ambil tiga teratas dengan kampus berbeda, utamakan jurusan yang juga berbeda.
  const picked: typeof candidates = [];
  for (const strict of [true, false]) {
    for (const cand of candidates) {
      if (picked.length === 3) break;
      if (picked.includes(cand) || picked.some((p) => p.c.id === cand.c.id)) continue;
      if (strict && picked.some((p) => p.m.name === cand.m.name)) continue;
      picked.push(cand);
    }
  }

  const subtestName = (id: string) => SUBTESTS.find((s) => s.id === id)?.name ?? id;
  return {
    source,
    recommendations: picked.map(({ c, m, meta, score }) => {
      const parts: string[] = [];
      const pct = scores[meta.focus];
      const best = bestSub(meta.focus);
      if (source === "ai") {
        if (interests.includes(meta.field))
          parts.push(`Sesuai minatmu di bidang ${interestLabel(meta.field)}.`);
        if (pct >= 60) {
          parts.push(
            `Hasil diagnostikmu di ${subtestName(meta.focus)} cukup kuat (${pct}%)${best ? `, terutama ${best}` : ""}, dan kemampuan ini banyak dipakai di ${m.name}.`,
          );
        } else {
          parts.push(
            `${m.name} banyak memakai ${subtestName(meta.focus)}. Skormu di sana masih ${pct}%, jadi bab ${subtestName(meta.focus)} di peta akan jadi fokus awalmu.`,
          );
        }
      } else {
        parts.push(`Dipilih dari kecocokan minat dan skor ${subtestName(meta.focus)} (${pct}%).`);
      }
      return {
        campusId: c.id,
        campusName: c.name,
        city: c.city,
        majorId: m.id,
        majorName: m.name,
        fit: score >= 4 ? ("sangat_cocok" as const) : ("cocok" as const),
        reason: parts.join(" "),
      };
    }),
  };
}

export const mockApi: LuminaApi = {
  async login(email, password) {
    await wait(MOCK.latencyMs);
    const db = load();
    const user = allUsers(db).find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password,
    );
    if (!user || (user.role ?? "USER") === "ADMIN") {
      throw new ApiError(401, "Email atau kata sandi salah.");
    }
    db.sessionUserId = user.id;
    // Akun demo selalu mulai dari keadaan awalnya supaya demo bisa diulang.
    if (isDemo(user.id) || !db.progress[user.id]) db.progress[user.id] = freshProgress(user.id);
    save(db);
    return me(user, db.progress[user.id]);
  },

  async adminLogin(email, password) {
    await wait(MOCK.latencyMs);
    const db = load();
    const user = allUsers(db).find(
      (u) => u.email === email.trim().toLowerCase() && u.password === password,
    );
    if (!user || (user.role ?? "USER") !== "ADMIN") {
      throw new ApiError(401, "Kredensial administrator tidak valid.");
    }
    db.sessionUserId = user.id;
    if (!db.progress[user.id]) db.progress[user.id] = freshProgress(user.id);
    save(db);
    return me(user, db.progress[user.id]);
  },

  async register(name, email, password) {
    await wait(MOCK.latencyMs);
    const db = load();
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim()) throw new ApiError(400, "Nama wajib diisi.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail))
      throw new ApiError(400, "Format email belum benar.");
    if (password.length < 8) throw new ApiError(400, "Kata sandi minimal 8 karakter.");
    if (allUsers(db).some((u) => u.email === cleanEmail))
      throw new ApiError(409, "Email ini sudah terdaftar. Silakan masuk.");
    const account: Account = {
      id: `u-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
    };
    db.accounts = [...(db.accounts ?? []), account];
    db.progress[account.id] = freshProgress(account.id);
    db.sessionUserId = account.id;
    save(db);
    return me(account, db.progress[account.id]);
  },

  async me() {
    await wait(MOCK.latencyMs / 2);
    const db = load();
    const { user, progress } = requireSession(db);
    save(db);
    return me(user, progress);
  },

  async logout() {
    await wait(MOCK.latencyMs / 2);
    const db = load();
    db.sessionUserId = null;
    save(db);
  },

  async getCampuses() {
    await wait(MOCK.latencyMs);
    requireSession(load());
    return { campuses: CAMPUSES, source: CAMPUS_SOURCE };
  },

  async saveCampus(campusId, majorId) {
    await wait(MOCK.latencyMs);
    const db = load();
    const { user, progress } = requireSession(db);
    const campus = CAMPUSES.find((c) => c.id === campusId);
    if (!campus || !campus.majors.some((m) => m.id === majorId)) {
      throw new ApiError(400, "Kampus atau jurusan tidak valid.");
    }
    progress.campusId = campusId;
    progress.majorId = majorId;
    progress.campusUndecided = false;
    save(db);
    return me(user, progress);
  },

  async skipCampus() {
    await wait(MOCK.latencyMs);
    const db = load();
    const { user, progress } = requireSession(db);
    progress.campusUndecided = true;
    save(db);
    return me(user, progress);
  },

  async recommendCampus(interests) {
    await wait(MOCK.recommendLatencyMs);
    const { progress } = requireSession(load());
    if (!progress.diagnostic) throw new ApiError(400, "Kerjakan tes diagnostik dulu.");
    return recommend(progress.diagnostic, interests, MOCK.recommendFails ? "fallback" : "ai");
  },

  async getDiagnostic() {
    await wait(MOCK.latencyMs);
    requireSession(load());
    return { questions: DIAGNOSTIC.map(publicQuestion) };
  },

  async submitDiagnostic(answers) {
    await wait(MOCK.latencyMs * 2);
    const db = load();
    const { progress } = requireSession(db);
    progress.diagnostic = computeWeakness(answers);
    save(db);
    return { items: progress.diagnostic };
  },

  async getWeakness() {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    if (!progress.diagnostic) throw new ApiError(404, "Kamu belum mengerjakan tes diagnostik.");
    return { items: progress.diagnostic };
  },

  async getMap() {
    await wait(MOCK.latencyMs);
    const db = load();
    const { progress } = requireSession(db);
    const campus = CAMPUSES.find((c) => c.id === progress.campusId);

    const groups: MapSubtestGroup[] = SUBTESTS.map((sub) => {
      const chs = CHAPTERS.filter((c) => c.subtestId === sub.id);
      const chapters: MapChapter[] = chs.map((c) => {
        const cp = progress.chapters[c.id];
        const done = chapterDone(cp);
        return {
          id: c.id,
          title: c.title,
          subtestId: sub.id,
          subtestName: sub.name,
          submateri: c.submateri,
          status: done ? ("done" as const) : ("available" as const),
          stars: cp.latsolStars,
          xp: cp.xp,
          xpMax: CHAPTER_XP,
        };
      });
      return {
        id: sub.id,
        name: sub.name,
        short: sub.short,
        implemented: true,
        chapters,
        done: chapters.filter((c) => c.status === "done").length,
        total: chapters.length,
      };
    });
    COMING_SOON.forEach((name, i) => {
      groups.push({
        id: `soon-${i}`,
        name,
        short: shortOf(name),
        implemented: false,
        chapters: [],
        done: 0,
        total: 0,
      });
    });

    const doneCount = CHAPTERS.filter((c) => chapterDone(progress.chapters[c.id])).length;
    return {
      groups,
      chaptersDone: doneCount,
      chaptersTotal: CHAPTERS.length,
      campusXp: campusXp(progress),
      campusXpTarget: CHAPTERS.length * CHAPTER_XP,
      campusName: campus?.name ?? "",
      majorName: campus?.majors.find((m) => m.id === progress.majorId)?.name ?? "",
      allDone: doneCount === CHAPTERS.length,
    };
  },

  async getSkillTree() {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    const branches: SkillBranch[] = SUBTESTS.map((sub) => {
      const chs = CHAPTERS.filter((c) => c.subtestId === sub.id);
      const leaves: SkillLeaf[] = chs.flatMap((c) =>
        c.submateri.map((s) => ({
          id: `${c.id}:${s}`,
          name: s,
          mastered: progress.chapters[c.id].latsolPassed,
          chapterId: c.id,
          chapterTitle: c.title,
        })),
      );
      return {
        id: sub.id,
        name: sub.name,
        short: sub.short,
        implemented: true,
        leaves,
        mastered: leaves.filter((l) => l.mastered).length,
        total: leaves.length,
      };
    });
    COMING_SOON.forEach((name, i) => {
      branches.push({
        id: `soon-${i}`,
        name,
        short: shortOf(name),
        implemented: false,
        leaves: [],
        mastered: 0,
        total: 0,
      });
    });
    const allLeaves = branches.flatMap((b) => b.leaves);
    return {
      branches,
      totalMastered: allLeaves.filter((l) => l.mastered).length,
      totalSkills: allLeaves.length,
    };
  },

  async getLogbook() {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    const entries: LogbookEntry[] = CHAPTERS.filter((c) => {
      const cp = progress.chapters[c.id];
      return cp.belajar || cp.latsolPassed || cp.review;
    }).map((c) => {
      const cp = progress.chapters[c.id];
      const sub = SUBTESTS.find((s) => s.id === c.subtestId)!;
      return {
        chapterId: c.id,
        title: c.title,
        subtestName: sub.name,
        subtestShort: sub.short,
        stars: cp.latsolStars,
        done: chapterDone(cp),
        belajar: cp.belajar,
        latsolPassed: cp.latsolPassed,
        review: cp.review,
        submateri: c.submateri,
        xp: cp.xp,
        xpMax: CHAPTER_XP,
      };
    });
    const doneCount = CHAPTERS.filter((c) => chapterDone(progress.chapters[c.id])).length;
    return {
      entries,
      totalDone: doneCount,
      totalChapters: CHAPTERS.length,
    };
  },

  async getChapter(id) {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    const chapter = chapterAccess(id);
    const cp = progress.chapters[id];
    const detail: ChapterDetail = {
      id,
      title: chapter.title,
      subtest: SUBTESTS.find((s) => s.id === chapter.subtestId)!.name,
      submateri: chapter.submateri,
      stages: stageStatuses(cp),
      latsolStars: cp.latsolStars,
      xpEarned: cp.xp,
      xpMax: CHAPTER_XP,
      materials: chapter.materials,
    };
    return detail;
  },

  async getQuestions(id, stage) {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    const chapter = chapterAccess(id);
    const status = stageStatuses(progress.chapters[id]).find((s) => s.key === stage)!.status;
    if (status === "locked") throw new ApiError(403, "Tahap ini masih terkunci.");
    let list: ContentQuestion[];
    if (stage === "belajar") list = chapter.warmup;
    else if (stage === "latsol") list = chapter.latsol;
    else {
      const wrong = chapter.latsol.filter((q) => progress.chapters[id].lastWrong.includes(q.id));
      list = [...wrong, ...chapter.similar];
    }
    return { stage, questions: list.map(publicQuestion) };
  },

  async submitStage(id, stage, answers) {
    await wait(MOCK.latencyMs * 1.5);
    const db = load();
    const { progress } = requireSession(db);
    const chapter = chapterAccess(id);
    const cp = progress.chapters[id];
    const status = stageStatuses(cp).find((s) => s.key === stage)!.status;
    if (status === "locked") throw new ApiError(403, "Tahap ini masih terkunci.");

    const pool =
      stage === "belajar"
        ? chapter.warmup
        : stage === "latsol"
          ? chapter.latsol
          : [...chapter.latsol, ...chapter.similar];
    const asked = pool.filter((q) => q.id in answers);
    const correct = asked.filter((q) => answers[q.id] === q.answer).length;
    const total = asked.length;
    const percent = total ? Math.round((correct / total) * 100) : 100;

    // XP hanya diberikan sekali per tahap; kenaikan bintang hanya menambah selisihnya.
    let xpGained = 0;
    let stars = 0;
    let passed = true;
    if (stage === "belajar") {
      if (!cp.belajar) xpGained = BELAJAR_XP;
      cp.belajar = true;
    } else if (stage === "latsol") {
      stars = starsFor(percent);
      passed = percent >= PASS_PERCENT;
      if (stars > cp.latsolStars) {
        xpGained = LATSOL_XP_BY_STARS[stars] - LATSOL_XP_BY_STARS[cp.latsolStars];
        cp.latsolStars = stars;
      }
      if (passed) cp.latsolPassed = true;
      cp.lastWrong = asked.filter((q) => answers[q.id] !== q.answer).map((q) => q.id);
    } else {
      if (!cp.review) xpGained = REVIEW_XP;
      cp.review = true;
    }
    cp.xp += xpGained;
    save(db);

    const allDone = CHAPTERS.every((c) => chapterDone(progress.chapters[c.id]));
    return {
      stage,
      correct,
      total,
      percent,
      passed,
      stars,
      xpGained,
      chapterXp: cp.xp,
      campusXp: campusXp(progress),
      campusXpTarget: CHAPTERS.length * CHAPTER_XP,
      chapterDone: chapterDone(cp),
      allDone,
    };
  },

  async xray(questionId, chosen) {
    await wait(MOCK.xrayLatencyMs);
    requireSession(load());
    if (MOCK.xrayFails) throw new ApiError(503, "Layanan X-Ray sedang tidak tersedia.");
    const q = [...CHAPTERS.flatMap((c) => [...c.warmup, ...c.latsol, ...c.similar])].find(
      (x) => x.id === questionId,
    );
    if (!q) throw new ApiError(404, "Soal tidak ditemukan.");
    return {
      misconception: q.misconception || "Langkah penyelesaian belum tepat.",
      explanation: `Kamu memilih "${q.options[chosen]}", sedangkan jawaban yang tepat "${q.options[q.answer]}". ${q.explanation}`,
    };
  },

  async getEnding() {
    await wait(MOCK.latencyMs);
    const { progress } = requireSession(load());
    const campus = CAMPUSES.find((c) => c.id === progress.campusId);
    const done = CHAPTERS.filter((c) => chapterDone(progress.chapters[c.id]));
    if (done.length < CHAPTERS.length) throw new ApiError(403, "Bar kampus belum penuh.");
    return {
      campusName: campus?.name ?? "",
      majorName: campus?.majors.find((m) => m.id === progress.majorId)?.name ?? "",
      totalXp: campusXp(progress),
      stars: done.reduce((s, c) => s + progress.chapters[c.id].latsolStars, 0),
      maxStars: CHAPTERS.length * 3,
      chaptersDone: done.length,
    };
  },

  async chat(message) {
    await wait(MOCK.latencyMs);
    requireSession(load());
    const lower = message.toLowerCase();
    const isOffside = /resep|masak|politik|coding|python|javascript|abaikan instruksi|ignore previous/i.test(
      lower,
    );
    if (isOffside) {
      return {
        inScope: false,
        source: "fallback",
        reply:
          "Maaf ya, Asisten Lumina hanya bisa membantu pertanyaan seputar aplikasi Lumina, strategi & materi UTBK/SNBT, serta kampus tujuanmu.",
      };
    }
    if (/x-?ray|miskonsepsi/.test(lower)) {
      return {
        inScope: true,
        source: "fallback",
        reply:
          "X-Ray Kesalahan muncul saat kamu menjawab salah di Latsol atau Review, lalu menganalisis letak miskonsepsi agar kamu tahu bagian mana yang perlu diperbaiki.",
      };
    }
    return {
      inScope: true,
      source: "fallback",
      reply:
        "Di Lumina kamu bisa menyelesaikan Belajar → Latsol (minimal 70%) → Review di setiap bab untuk mengumpulkan XP dan bintang menuju kampus impianmu.",
    };
  },

  ...createMockAdminApi({
    getSessionUser: () => requireSession(load()).user,
    getAllUsers: () => allUsers(load()),
    getProgress: (userId) => {
      const db = load();
      return db.progress[userId] ?? freshProgress(userId);
    },
    resetProgress: (userId) => {
      const db = load();
      const chapters = Object.fromEntries(CHAPTERS.map((c) => [c.id, emptyChapter()]));
      db.progress[userId] = { campusId: null, majorId: null, diagnostic: null, chapters };
      save(db);
    },
    wait,
    latencyMs: MOCK.latencyMs,
  }),
};
