import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { generateXRay } from "../services/ai.js";
import {
  BELAJAR_XP,
  CHAPTER_XP,
  EMPTY_PROGRESS,
  LATSOL_XP_BY_STARS,
  PASS_PERCENT,
  REVIEW_XP,
  publicQuestion,
  stageStatuses,
  starsFor,
} from "../services/progress.js";

const router = Router();

const stageEnum = z.enum(["belajar", "latsol", "review"]);

const submitStageSchema = z.object({
  stage: stageEnum,
  answers: z.record(z.string(), z.number().int().min(0)),
});

const xraySchema = z.object({
  questionId: z.string().min(1),
  chosen: z.number().int().min(0),
});

router.get("/chapters/:id", requireAuth, async (req, res, next) => {
  try {
    const chapterId = String(req.params.id);
    const userId = req.session.userId!;

    const [chapter, progress] = await Promise.all([
      prisma.chapter.findUnique({
        where: { id: chapterId },
        include: {
          subtest: true,
          materials: { orderBy: { orderIndex: "asc" } },
        },
      }),
      prisma.userChapterProgress.findUnique({
        where: { userId_chapterId: { userId, chapterId } },
      }),
    ]);

    if (!chapter) throw new HttpError(404, "Bab tidak ditemukan.");

    const cp = progress ?? EMPTY_PROGRESS;
    res.json({
      id: chapter.id,
      title: chapter.title,
      subtest: chapter.subtest.name,
      submateri: chapter.submateri,
      stages: stageStatuses(cp),
      latsolStars: cp.latsolStars,
      xpEarned: cp.xp,
      xpMax: CHAPTER_XP,
      materials: chapter.materials.map((m) => ({
        submateri: m.submateri,
        rule: m.rule,
        example: m.example,
        trap: m.trap,
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/chapters/:id/questions", requireAuth, async (req, res, next) => {
  try {
    const chapterId = String(req.params.id);
    const stage = stageEnum.parse(req.query.stage);
    const userId = req.session.userId!;

    const [chapter, progress] = await Promise.all([
      prisma.chapter.findUnique({
        where: { id: chapterId },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      }),
      prisma.userChapterProgress.findUnique({
        where: { userId_chapterId: { userId, chapterId } },
      }),
    ]);

    if (!chapter) throw new HttpError(404, "Bab tidak ditemukan.");

    const cp = progress ?? EMPTY_PROGRESS;
    const status = stageStatuses(cp).find((s) => s.key === stage)!.status;
    if (status === "locked") throw new HttpError(403, "Tahap ini masih terkunci.");

    let list = chapter.questions;
    if (stage === "belajar") {
      list = chapter.questions.filter((q) => q.kind === "WARMUP");
    } else if (stage === "latsol") {
      list = chapter.questions.filter((q) => q.kind === "LATSOL");
    } else {
      const wrong = chapter.questions.filter(
        (q) => q.kind === "LATSOL" && cp.lastWrongIds.includes(q.id),
      );
      const similar = chapter.questions.filter((q) => q.kind === "SIMILAR");
      list = [...wrong, ...similar];
    }

    res.json({ stage, questions: list.map(publicQuestion) });
  } catch (err) {
    next(err);
  }
});

router.post("/chapters/:id/stage/submit", requireAuth, async (req, res, next) => {
  try {
    const chapterId = String(req.params.id);
    const { stage, answers } = submitStageSchema.parse(req.body);
    const userId = req.session.userId!;

    const [chapter, existingProgress] = await Promise.all([
      prisma.chapter.findUnique({
        where: { id: chapterId },
        include: { questions: { orderBy: { orderIndex: "asc" } } },
      }),
      prisma.userChapterProgress.findUnique({
        where: { userId_chapterId: { userId, chapterId } },
      }),
    ]);

    if (!chapter) throw new HttpError(404, "Bab tidak ditemukan.");

    const cp = existingProgress
      ? { ...existingProgress }
      : { ...EMPTY_PROGRESS, lastWrongIds: [] as string[] };

    const status = stageStatuses(cp).find((s) => s.key === stage)!.status;
    if (status === "locked") throw new HttpError(403, "Tahap ini masih terkunci.");

    const pool =
      stage === "belajar"
        ? chapter.questions.filter((q) => q.kind === "WARMUP")
        : stage === "latsol"
          ? chapter.questions.filter((q) => q.kind === "LATSOL")
          : chapter.questions.filter((q) => q.kind === "LATSOL" || q.kind === "SIMILAR");

    const asked = pool.filter((q) => q.id in answers);
    const correct = asked.filter((q) => answers[q.id] === q.answer).length;
    const total = asked.length;
    const percent = total ? Math.round((correct / total) * 100) : 100;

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
      cp.lastWrongIds = asked.filter((q) => answers[q.id] !== q.answer).map((q) => q.id);
    } else {
      if (!cp.review) xpGained = REVIEW_XP;
      cp.review = true;
    }

    cp.xp += xpGained;

    await prisma.userChapterProgress.upsert({
      where: { userId_chapterId: { userId, chapterId } },
      update: {
        belajar: cp.belajar,
        latsolStars: cp.latsolStars,
        latsolPassed: cp.latsolPassed,
        review: cp.review,
        xp: cp.xp,
        lastWrongIds: cp.lastWrongIds,
      },
      create: {
        userId,
        chapterId,
        belajar: cp.belajar,
        latsolStars: cp.latsolStars,
        latsolPassed: cp.latsolPassed,
        review: cp.review,
        xp: cp.xp,
        lastWrongIds: cp.lastWrongIds,
      },
    });

    const [allProgress, totalChapters] = await Promise.all([
      prisma.userChapterProgress.findMany({ where: { userId } }),
      prisma.chapter.count(),
    ]);

    const campusXp = allProgress.reduce((sum, p) => sum + p.xp, 0);
    const doneCount = allProgress.filter((p) => p.review).length;

    res.json({
      stage,
      correct,
      total,
      percent,
      passed,
      stars,
      xpGained,
      chapterXp: cp.xp,
      campusXp,
      campusXpTarget: totalChapters * CHAPTER_XP,
      chapterDone: cp.review,
      allDone: totalChapters > 0 && doneCount >= totalChapters,
    });
  } catch (err) {
    next(err);
  }
});

router.post("/xray", requireAuth, async (req, res, next) => {
  try {
    const { questionId, chosen } = xraySchema.parse(req.body);
    const question = await prisma.question.findUnique({ where: { id: questionId } });
    if (!question) throw new HttpError(404, "Soal tidak ditemukan.");
    if (chosen >= question.options.length) {
      throw new HttpError(400, "Pilihan jawaban tidak valid.");
    }

    const result = await generateXRay(question, chosen);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
