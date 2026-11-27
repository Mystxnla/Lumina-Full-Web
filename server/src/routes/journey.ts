import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { CHAPTER_XP, EMPTY_PROGRESS } from "../services/progress.js";

const router = Router();

router.get("/map", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId!;
    const [user, subtests, progressRows] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        include: { campus: true, major: true },
      }),
      prisma.subtest.findMany({
        orderBy: { orderIndex: "asc" },
        include: { chapters: { orderBy: { orderIndex: "asc" } } },
      }),
      prisma.userChapterProgress.findMany({ where: { userId } }),
    ]);

    const progressMap = new Map(progressRows.map((p) => [p.chapterId, p]));
    let chaptersDone = 0;
    let chaptersTotal = 0;
    let campusXp = 0;

    const groups = subtests.map((sub) => {
      const chapters = sub.chapters.map((c) => {
        const cp = progressMap.get(c.id) ?? EMPTY_PROGRESS;
        const done = cp.review;
        chaptersTotal += 1;
        if (done) chaptersDone += 1;
        campusXp += cp.xp;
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
        implemented: sub.implemented,
        chapters,
        done: chapters.filter((c) => c.status === "done").length,
        total: chapters.length,
      };
    });

    res.json({
      groups,
      chaptersDone,
      chaptersTotal,
      campusXp,
      campusXpTarget: chaptersTotal * CHAPTER_XP,
      campusName: user.campus?.name ?? "",
      majorName: user.major?.name ?? "",
      allDone: chaptersTotal > 0 && chaptersDone === chaptersTotal,
    });
  } catch (err) {
    next(err);
  }
});

router.get("/skill-tree", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId!;
    const [subtests, progressRows] = await Promise.all([
      prisma.subtest.findMany({
        orderBy: { orderIndex: "asc" },
        include: { chapters: { orderBy: { orderIndex: "asc" } } },
      }),
      prisma.userChapterProgress.findMany({ where: { userId } }),
    ]);

    const progressMap = new Map(progressRows.map((p) => [p.chapterId, p]));
    let totalMastered = 0;
    let totalSkills = 0;

    const branches = subtests.map((sub) => {
      const leaves = sub.chapters.flatMap((c) => {
        const mastered = progressMap.get(c.id)?.latsolPassed ?? false;
        return c.submateri.map((s) => {
          totalSkills += 1;
          if (mastered) totalMastered += 1;
          return {
            id: `${c.id}:${s}`,
            name: s,
            mastered,
            chapterId: c.id,
            chapterTitle: c.title,
          };
        });
      });

      return {
        id: sub.id,
        name: sub.name,
        short: sub.short,
        implemented: sub.implemented,
        leaves,
        mastered: leaves.filter((l) => l.mastered).length,
        total: leaves.length,
      };
    });

    res.json({ branches, totalMastered, totalSkills });
  } catch (err) {
    next(err);
  }
});

router.get("/logbook", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId!;
    const [chapters, progressRows] = await Promise.all([
      prisma.chapter.findMany({
        orderBy: { orderIndex: "asc" },
        include: { subtest: true },
      }),
      prisma.userChapterProgress.findMany({ where: { userId } }),
    ]);

    const progressMap = new Map(progressRows.map((p) => [p.chapterId, p]));
    const entries = chapters
      .filter((c) => {
        const cp = progressMap.get(c.id);
        return Boolean(cp && (cp.belajar || cp.latsolPassed || cp.review));
      })
      .map((c) => {
        const cp = progressMap.get(c.id)!;
        return {
          chapterId: c.id,
          title: c.title,
          subtestName: c.subtest.name,
          subtestShort: c.subtest.short,
          stars: cp.latsolStars,
          done: cp.review,
          belajar: cp.belajar,
          latsolPassed: cp.latsolPassed,
          review: cp.review,
          submateri: c.submateri,
          xp: cp.xp,
          xpMax: CHAPTER_XP,
        };
      });

    const totalDone = chapters.filter((c) => progressMap.get(c.id)?.review).length;
    res.json({ entries, totalDone, totalChapters: chapters.length });
  } catch (err) {
    next(err);
  }
});

router.get("/ending", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId!;
    const [user, chaptersCount, progressRows] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        include: { campus: true, major: true },
      }),
      prisma.chapter.count(),
      prisma.userChapterProgress.findMany({ where: { userId } }),
    ]);

    const doneRows = progressRows.filter((p) => p.review);
    if (doneRows.length < chaptersCount || chaptersCount === 0) {
      throw new HttpError(403, "Bar kampus belum penuh.");
    }

    res.json({
      campusName: user.campus?.name ?? "",
      majorName: user.major?.name ?? "",
      totalXp: progressRows.reduce((s, p) => s + p.xp, 0),
      stars: doneRows.reduce((s, p) => s + p.latsolStars, 0),
      maxStars: chaptersCount * 3,
      chaptersDone: doneRows.length,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
