import type { Question, User, UserChapterProgress } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";

export const BELAJAR_XP = 20;
export const LATSOL_XP_BY_STARS = [0, 20, 30, 40] as const;
export const REVIEW_XP = 30;
export const CHAPTER_XP = BELAJAR_XP + LATSOL_XP_BY_STARS[3] + REVIEW_XP;
export const PASS_PERCENT = 70;

export type StageKey = "belajar" | "latsol" | "review";
export type StageStatus = "locked" | "available" | "done";

export type ProgressSnapshot = Pick<
  UserChapterProgress,
  "belajar" | "latsolStars" | "latsolPassed" | "review" | "xp" | "lastWrongIds"
>;

export const EMPTY_PROGRESS: ProgressSnapshot = {
  belajar: false,
  latsolStars: 0,
  latsolPassed: false,
  review: false,
  xp: 0,
  lastWrongIds: [],
};

export function starsFor(percent: number): number {
  if (percent >= 90) return 3;
  if (percent >= 80) return 2;
  if (percent >= PASS_PERCENT) return 1;
  return 0;
}

export function stageStatuses(cp: ProgressSnapshot): { key: StageKey; status: StageStatus }[] {
  return [
    { key: "belajar", status: cp.belajar ? "done" : "available" },
    { key: "latsol", status: !cp.belajar ? "locked" : cp.latsolPassed ? "done" : "available" },
    { key: "review", status: !cp.latsolPassed ? "locked" : cp.review ? "done" : "available" },
  ];
}

export function publicQuestion(q: Question) {
  return {
    id: q.id,
    prompt: q.prompt,
    options: q.options,
    answer: q.answer,
    submateri: q.submateri,
    explanation: q.explanation,
  };
}

export function nextRoute(
  user: Pick<User, "role" | "campusId" | "campusUndecided">,
  diagnosticDone: boolean,
) {
  if (user.role === "ADMIN") return "/admin";
  if (!user.campusId && !user.campusUndecided) return "/kampus";
  if (!diagnosticDone) return "/diagnostik";
  if (!user.campusId) return "/rekomendasi";
  return "/peta";
}

export async function buildMeResponse(userId: string) {
  const [user, diagCount] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.diagnosticResult.count({ where: { userId } }),
  ]);

  if (!user) {
    throw new HttpError(401, "Sesi kamu berakhir, silakan masuk lagi.");
  }

  const diagnosticDone = diagCount > 0;
  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      campusId: user.campusId,
      majorId: user.majorId,
      campusUndecided: Boolean(user.campusUndecided) && !user.campusId,
      diagnosticDone,
    },
    nextRoute: nextRoute(user, diagnosticDone),
  };
}

export async function resetDemoAccountIfNeeded(user: Pick<User, "id" | "isDemo">) {
  if (!user.isDemo) return;

  await prisma.diagnosticResult.deleteMany({ where: { userId: user.id } });
  await prisma.userChapterProgress.deleteMany({ where: { userId: user.id } });

  if (user.id === "u-awal") {
    await prisma.user.update({
      where: { id: user.id },
      data: { campusId: null, majorId: null, campusUndecided: false },
    });
    return;
  }

  if (user.id === "u-tamat") {
    const [chapters, diagQuestions] = await Promise.all([
      prisma.chapter.findMany({
        orderBy: { orderIndex: "asc" },
        include: {
          subtest: true,
          questions: { where: { kind: "LATSOL" }, orderBy: { orderIndex: "asc" } },
        },
      }),
      prisma.question.findMany({
        where: { kind: "DIAGNOSTIC" },
        orderBy: { orderIndex: "asc" },
      }),
    ]);

    await prisma.user.update({
      where: { id: user.id },
      data: { campusId: "itb", majorId: "itb-if", campusUndecided: false },
    });

    const bySub = new Map<string, { correct: number; total: number }>();
    diagQuestions.forEach((q, i) => {
      const chosen = i % 3 === 0 ? (q.answer + 1) % 4 : q.answer;
      const s = bySub.get(q.submateri) ?? { correct: 0, total: 0 };
      s.total += 1;
      if (chosen === q.answer) s.correct += 1;
      bySub.set(q.submateri, s);
    });

    const subtestOfSub = (sub: string) =>
      chapters.find((c) => c.submateri.includes(sub))?.subtest.name ?? "";

    await prisma.diagnosticResult.createMany({
      data: [...bySub.entries()].map(([submateri, s]) => ({
        userId: user.id,
        submateri,
        subtestName: subtestOfSub(submateri),
        percent: Math.round((s.correct / s.total) * 100),
      })),
    });

    const stars = [3, 2, 3, 3, 2, 3, 2, 3, 2];
    await prisma.userChapterProgress.createMany({
      data: chapters.map((c, i) => {
        const last = i === chapters.length - 1;
        const st = stars[i] ?? 2;
        return {
          userId: user.id,
          chapterId: c.id,
          belajar: true,
          latsolStars: st,
          latsolPassed: true,
          review: !last,
          xp: BELAJAR_XP + LATSOL_XP_BY_STARS[st] + (last ? 0 : REVIEW_XP),
          lastWrongIds: last && c.questions[4] ? [c.questions[4].id] : [],
        };
      }),
    });
  }
}
