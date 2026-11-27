import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { generateLuminaChat } from "../services/ai.js";

const router = Router();

/** Simple in-memory sliding-window rate limiter: max 15 messages / 60s per user. */
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 15;
const rateBuckets = new Map<string, number[]>();

function checkRateLimit(userId: string) {
  const now = Date.now();
  const timestamps = (rateBuckets.get(userId) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    throw new HttpError(429, "Terlalu banyak pesan dalam 1 menit. Tunggu sebentar ya.");
  }
  timestamps.push(now);
  rateBuckets.set(userId, timestamps);
}

const chatSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, "Tulis pertanyaanmu dulu.")
    .max(400, "Pertanyaan maksimal 400 karakter."),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(600),
      }),
    )
    .max(8)
    .default([]),
});

router.post("/", requireAuth, async (req, res, next) => {
  try {
    const userId = req.session.userId!;
    checkRateLimit(userId);

    const { message, history } = chatSchema.parse(req.body);

    const [user, chaptersTotal, chaptersDone, activeSubtests] = await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          name: true,
          campus: { select: { name: true } },
          major: { select: { name: true } },
        },
      }),
      prisma.chapter.count(),
      prisma.userChapterProgress.count({ where: { userId, review: true } }),
      prisma.subtest.findMany({
        where: { implemented: true },
        orderBy: { orderIndex: "asc" },
        select: { name: true, short: true },
      }),
    ]);

    const result = await generateLuminaChat(message, history, {
      userName: user.name,
      campusName: user.campus?.name ?? null,
      majorName: user.major?.name ?? null,
      chaptersDone,
      chaptersTotal,
      activeSubtests: activeSubtests.map((s) => `${s.name} (${s.short})`),
    });

    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
