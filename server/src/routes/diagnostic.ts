import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { publicQuestion } from "../services/progress.js";

const router = Router();

const submitSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0)),
});

router.get("/", requireAuth, async (_req, res, next) => {
  try {
    const questions = await prisma.question.findMany({
      where: { kind: "DIAGNOSTIC" },
      orderBy: { orderIndex: "asc" },
    });
    res.json({ questions: questions.map(publicQuestion) });
  } catch (err) {
    next(err);
  }
});

router.post("/submit", requireAuth, async (req, res, next) => {
  try {
    const { answers } = submitSchema.parse(req.body);
    const userId = req.session.userId!;

    const [questions, chapters] = await Promise.all([
      prisma.question.findMany({
        where: { kind: "DIAGNOSTIC" },
        orderBy: { orderIndex: "asc" },
      }),
      prisma.chapter.findMany({ include: { subtest: true } }),
    ]);

    const bySub = new Map<string, { correct: number; total: number }>();
    for (const q of questions) {
      const s = bySub.get(q.submateri) ?? { correct: 0, total: 0 };
      s.total += 1;
      if (answers[q.id] === q.answer) s.correct += 1;
      bySub.set(q.submateri, s);
    }

    const subtestOfSub = (sub: string) =>
      chapters.find((c) => c.submateri.includes(sub))?.subtest.name ?? "";

    const items = [...bySub.entries()]
      .map(([submateri, s]) => ({
        submateri,
        subtest: subtestOfSub(submateri),
        percent: Math.round((s.correct / s.total) * 100),
      }))
      .sort((a, b) => a.percent - b.percent);

    await prisma.$transaction([
      prisma.diagnosticResult.deleteMany({ where: { userId } }),
      prisma.diagnosticResult.createMany({
        data: items.map((item) => ({
          userId,
          submateri: item.submateri,
          subtestName: item.subtest,
          percent: item.percent,
        })),
      }),
    ]);

    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.get("/result", requireAuth, async (req, res, next) => {
  try {
    const rows = await prisma.diagnosticResult.findMany({
      where: { userId: req.session.userId! },
      orderBy: { percent: "asc" },
    });
    if (rows.length === 0) {
      throw new HttpError(404, "Kamu belum mengerjakan tes diagnostik.");
    }
    res.json({
      items: rows.map((r) => ({
        submateri: r.submateri,
        subtest: r.subtestName,
        percent: r.percent,
      })),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
