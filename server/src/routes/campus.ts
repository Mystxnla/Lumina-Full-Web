import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { generateCampusRecommendations } from "../services/ai.js";
import { buildMeResponse } from "../services/progress.js";

const router = Router();

const CAMPUS_SOURCE = "Data kampus & jurusan Lumina (PostgreSQL).";

const saveCampusSchema = z.object({
  campusId: z.string().min(1),
  majorId: z.string().min(1),
});

const recommendSchema = z.object({
  interests: z.array(z.string()).default([]),
});

router.get("/campuses", requireAuth, async (_req, res, next) => {
  try {
    const campuses = await prisma.campus.findMany({
      include: {
        majors: { select: { id: true, name: true, faculty: true }, orderBy: { id: "asc" } },
      },
      orderBy: { id: "asc" },
    });
    res.json({ campuses, source: CAMPUS_SOURCE });
  } catch (err) {
    next(err);
  }
});

router.post("/user/campus", requireAuth, async (req, res, next) => {
  try {
    const { campusId, majorId } = saveCampusSchema.parse(req.body);
    const major = await prisma.major.findFirst({
      where: { id: majorId, campusId },
    });
    if (!major) {
      throw new HttpError(400, "Kampus atau jurusan tidak valid.");
    }

    await prisma.user.update({
      where: { id: req.session.userId! },
      data: { campusId, majorId, campusUndecided: false },
    });

    res.json(await buildMeResponse(req.session.userId!));
  } catch (err) {
    next(err);
  }
});

router.post("/user/campus/skip", requireAuth, async (req, res, next) => {
  try {
    await prisma.user.update({
      where: { id: req.session.userId! },
      data: { campusUndecided: true },
    });
    res.json(await buildMeResponse(req.session.userId!));
  } catch (err) {
    next(err);
  }
});

router.post("/campus/recommend", requireAuth, async (req, res, next) => {
  try {
    const { interests } = recommendSchema.parse(req.body ?? {});
    const userId = req.session.userId!;

    const [diagResults, campuses, subtests, chapters] = await Promise.all([
      prisma.diagnosticResult.findMany({
        where: { userId },
        orderBy: { percent: "asc" },
      }),
      prisma.campus.findMany({ include: { majors: true }, orderBy: { id: "asc" } }),
      prisma.subtest.findMany({ orderBy: { orderIndex: "asc" } }),
      prisma.chapter.findMany({ select: { subtestId: true, submateri: true } }),
    ]);

    if (diagResults.length === 0) {
      throw new HttpError(400, "Kerjakan tes diagnostik dulu.");
    }

    const chapterSubtestBySubmateri = new Map<string, string>();
    for (const ch of chapters) {
      for (const sm of ch.submateri) {
        chapterSubtestBySubmateri.set(sm, ch.subtestId);
      }
    }

    const weakness = diagResults.map((d) => ({
      submateri: d.submateri,
      subtest: d.subtestName,
      percent: d.percent,
    }));

    const result = await generateCampusRecommendations(
      weakness,
      interests,
      campuses,
      subtests,
      chapterSubtestBySubmateri,
    );

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
