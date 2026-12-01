import { QuestionKind, UserRole } from "@prisma/client";
import { Router } from "express";
import { z } from "zod";
import { invalidateCurriculumCache } from "../lib/curriculumCache.js";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAdmin, requireAuth } from "../middleware/requireAuth.js";
import { getAiStatus, testAiConnection } from "../services/ai.js";

const router = Router();
router.use(requireAuth, requireAdmin);
router.use((req, _res, next) => {
  if (req.method !== "GET") invalidateCurriculumCache();
  next();
});

const slugId = z
  .string()
  .trim()
  .min(2, "ID minimal 2 karakter.")
  .max(64, "ID maksimal 64 karakter.")
  .regex(/^[a-z0-9-]+$/, "ID hanya boleh huruf kecil, angka, dan tanda hubung (-).");

function makeSlug(text: string, prefix: string) {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${base || "item"}-${suffix}`;
}

/* ============================================================================
 * 1. OVERVIEW
 * ==========================================================================*/
router.get("/overview", async (_req, res, next) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalCampuses,
      totalMajors,
      totalSubtests,
      totalChapters,
      totalMaterials,
      totalQuestions,
      usersWithDiag,
      completedChaptersCount,
      campuses,
      subtests,
      recentUsers,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: UserRole.ADMIN } }),
      prisma.campus.count(),
      prisma.major.count(),
      prisma.subtest.count(),
      prisma.chapter.count(),
      prisma.materialCard.count(),
      prisma.question.count(),
      prisma.diagnosticResult.groupBy({ by: ["userId"] }),
      prisma.userChapterProgress.count({ where: { review: true } }),
      prisma.campus.findMany({
        include: { _count: { select: { users: true, majors: true } } },
        orderBy: { users: { _count: "desc" } },
        take: 6,
      }),
      prisma.subtest.findMany({
        orderBy: { orderIndex: "asc" },
        include: {
          chapters: {
            include: {
              _count: { select: { materials: true, questions: true } },
            },
          },
        },
      }),
      prisma.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        include: {
          campus: { select: { short: true, name: true } },
          major: { select: { name: true } },
          _count: { select: { diagnosticResults: true, chapterProgress: true } },
        },
      }),
    ]);

    const diagnosticDoneUsers = usersWithDiag.length;

    res.json({
      stats: {
        totalUsers,
        totalAdmins,
        diagnosticDoneUsers,
        diagnosticRate: totalUsers > 0 ? Math.round((diagnosticDoneUsers / totalUsers) * 100) : 0,
        completedChaptersCount,
        totalCampuses,
        totalMajors,
        totalSubtests,
        totalChapters,
        totalMaterials,
        totalQuestions,
      },
      topCampuses: campuses.map((c) => ({
        id: c.id,
        name: c.name,
        short: c.short,
        city: c.city,
        userCount: c._count.users,
        majorCount: c._count.majors,
      })),
      subtestReadiness: subtests.map((s) => ({
        id: s.id,
        name: s.name,
        short: s.short,
        implemented: s.implemented,
        chapterCount: s.chapters.length,
        materialCount: s.chapters.reduce((sum, ch) => sum + ch._count.materials, 0),
        questionCount: s.chapters.reduce((sum, ch) => sum + ch._count.questions, 0),
      })),
      recentUsers: recentUsers.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isDemo: u.isDemo,
        campusShort: u.campus?.short ?? null,
        majorName: u.major?.name ?? null,
        diagnosticDone: u._count.diagnosticResults > 0,
        createdAt: u.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    next(err);
  }
});

/* ============================================================================
 * 2. USERS
 * ==========================================================================*/
router.get("/users", async (req, res, next) => {
  try {
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const roleParam = typeof req.query.role === "string" ? req.query.role : "";
    const roleFilter =
      roleParam === "ADMIN" || roleParam === "USER" ? (roleParam as UserRole) : undefined;

    const users = await prisma.user.findMany({
      where: {
        ...(roleFilter ? { role: roleFilter } : {}),
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { email: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ role: "desc" }, { createdAt: "desc" }],
      include: {
        campus: { select: { id: true, name: true, short: true } },
        major: { select: { id: true, name: true } },
        diagnosticResults: { select: { id: true } },
        chapterProgress: { select: { xp: true, review: true, latsolStars: true } },
      },
    });

    res.json({
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isDemo: u.isDemo,
        campusId: u.campusId,
        campusName: u.campus?.name ?? null,
        campusShort: u.campus?.short ?? null,
        majorName: u.major?.name ?? null,
        campusUndecided: u.campusUndecided,
        diagnosticDone: u.diagnosticResults.length > 0,
        chaptersDone: u.chapterProgress.filter((p) => p.review).length,
        totalXp: u.chapterProgress.reduce((sum, p) => sum + p.xp, 0),
        totalStars: u.chapterProgress.reduce((sum, p) => sum + p.latsolStars, 0),
        createdAt: u.createdAt.toISOString(),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.get("/users/:id", async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        campus: { select: { id: true, name: true, short: true } },
        major: { select: { id: true, name: true } },
        diagnosticResults: { orderBy: { percent: "asc" } },
        chapterProgress: {
          include: {
            chapter: {
              select: { id: true, title: true, subtest: { select: { short: true, name: true } } },
            },
          },
          orderBy: { chapter: { orderIndex: "asc" } },
        },
      },
    });

    if (!user) throw new HttpError(404, "Pengguna tidak ditemukan.");

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      isDemo: user.isDemo,
      campusName: user.campus?.name ?? null,
      majorName: user.major?.name ?? null,
      createdAt: user.createdAt.toISOString(),
      diagnostics: user.diagnosticResults.map((d) => ({
        submateri: d.submateri,
        subtestName: d.subtestName,
        percent: d.percent,
      })),
      chapters: user.chapterProgress.map((cp) => ({
        chapterId: cp.chapterId,
        chapterTitle: cp.chapter.title,
        subtestShort: cp.chapter.subtest.short,
        belajar: cp.belajar,
        latsolStars: cp.latsolStars,
        latsolPassed: cp.latsolPassed,
        review: cp.review,
        xp: cp.xp,
      })),
    });
  } catch (err) {
    next(err);
  }
});

const roleSchema = z.object({
  role: z.enum(["USER", "ADMIN"]),
});

router.patch("/users/:id/role", async (req, res, next) => {
  try {
    const { role } = roleSchema.parse(req.body);
    if (req.params.id === req.session.userId && role !== "ADMIN") {
      throw new HttpError(400, "Kamu tidak bisa menurunkan role akunmu sendiri.");
    }
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: { role },
      select: { id: true, role: true },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.post("/users/:id/reset-progress", async (req, res, next) => {
  try {
    const exists = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });
    if (!exists) throw new HttpError(404, "Pengguna tidak ditemukan.");

    await prisma.$transaction([
      prisma.diagnosticResult.deleteMany({ where: { userId: req.params.id } }),
      prisma.userChapterProgress.deleteMany({ where: { userId: req.params.id } }),
      prisma.user.update({
        where: { id: req.params.id },
        data: { campusId: null, majorId: null, campusUndecided: false },
      }),
    ]);

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.delete("/users/:id", async (req, res, next) => {
  try {
    if (req.params.id === req.session.userId) {
      throw new HttpError(400, "Kamu tidak bisa menghapus akunmu sendiri.");
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/* ============================================================================
 * 3. CURRICULUM (SUBTESTS, CHAPTERS, MATERIAL CARDS)
 * ==========================================================================*/
router.get("/curriculum", async (_req, res, next) => {
  try {
    const subtests = await prisma.subtest.findMany({
      orderBy: { orderIndex: "asc" },
      include: {
        chapters: {
          orderBy: { orderIndex: "asc" },
          include: {
            _count: { select: { materials: true } },
            questions: { select: { kind: true } },
          },
        },
      },
    });

    res.json({
      subtests: subtests.map((s) => ({
        id: s.id,
        name: s.name,
        short: s.short,
        implemented: s.implemented,
        orderIndex: s.orderIndex,
        chapters: s.chapters.map((c) => {
          const counts = { WARMUP: 0, LATSOL: 0, SIMILAR: 0 };
          for (const q of c.questions) {
            if (q.kind === "WARMUP") counts.WARMUP += 1;
            if (q.kind === "LATSOL") counts.LATSOL += 1;
            if (q.kind === "SIMILAR") counts.SIMILAR += 1;
          }
          return {
            id: c.id,
            subtestId: c.subtestId,
            title: c.title,
            submateri: c.submateri,
            orderIndex: c.orderIndex,
            materialCount: c._count.materials,
            questionCounts: counts,
          };
        }),
      })),
    });
  } catch (err) {
    next(err);
  }
});

const subtestCreateSchema = z.object({
  id: slugId.optional(),
  name: z.string().trim().min(2, "Nama subtes wajib diisi.").max(120),
  short: z.string().trim().min(1, "Singkatan wajib diisi.").max(12),
  implemented: z.boolean().default(true),
  orderIndex: z.number().int().min(0).optional(),
});

const subtestUpdateSchema = subtestCreateSchema.omit({ id: true }).partial();

router.post("/subtests", async (req, res, next) => {
  try {
    const data = subtestCreateSchema.parse(req.body);
    const count = await prisma.subtest.count();
    const created = await prisma.subtest.create({
      data: {
        id: data.id || makeSlug(data.short, "sub"),
        name: data.name,
        short: data.short.toUpperCase(),
        implemented: data.implemented,
        orderIndex: data.orderIndex ?? count,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/subtests/:id", async (req, res, next) => {
  try {
    const data = subtestUpdateSchema.parse(req.body);
    const updated = await prisma.subtest.update({
      where: { id: req.params.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.short !== undefined ? { short: data.short.toUpperCase() } : {}),
        ...(data.implemented !== undefined ? { implemented: data.implemented } : {}),
        ...(data.orderIndex !== undefined ? { orderIndex: data.orderIndex } : {}),
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/subtests/:id", async (req, res, next) => {
  try {
    await prisma.subtest.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const chapterCreateSchema = z.object({
  id: slugId.optional(),
  subtestId: z.string().trim().min(1, "Subtes wajib dipilih."),
  title: z.string().trim().min(2, "Judul bab wajib diisi.").max(140),
  submateri: z.array(z.string().trim().min(1)).min(1, "Minimal 1 submateri."),
  orderIndex: z.number().int().min(0).optional(),
});

const chapterUpdateSchema = chapterCreateSchema.omit({ id: true }).partial();

router.post("/chapters", async (req, res, next) => {
  try {
    const data = chapterCreateSchema.parse(req.body);
    const count = await prisma.chapter.count();
    const created = await prisma.chapter.create({
      data: {
        id: data.id || makeSlug(data.title, "bab"),
        subtestId: data.subtestId,
        title: data.title,
        submateri: data.submateri,
        orderIndex: data.orderIndex ?? count,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/chapters/:id", async (req, res, next) => {
  try {
    const data = chapterUpdateSchema.parse(req.body);
    const updated = await prisma.chapter.update({
      where: { id: req.params.id },
      data,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/chapters/:id", async (req, res, next) => {
  try {
    await prisma.chapter.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/* --- Material Cards --- */
router.get("/chapters/:chapterId/materials", async (req, res, next) => {
  try {
    const materials = await prisma.materialCard.findMany({
      where: { chapterId: req.params.chapterId },
      orderBy: { orderIndex: "asc" },
    });
    res.json({ materials });
  } catch (err) {
    next(err);
  }
});

const materialSchema = z.object({
  submateri: z.string().trim().min(1, "Submateri wajib diisi."),
  rule: z.string().trim().min(1, "Aturan/konsep wajib diisi."),
  example: z.string().trim().min(1, "Contoh wajib diisi."),
  trap: z.string().trim().min(1, "Jebakan umum wajib diisi."),
  orderIndex: z.number().int().min(0).optional(),
});

router.post("/chapters/:chapterId/materials", async (req, res, next) => {
  try {
    const data = materialSchema.parse(req.body);
    const count = await prisma.materialCard.count({
      where: { chapterId: req.params.chapterId },
    });
    const created = await prisma.materialCard.create({
      data: {
        chapterId: req.params.chapterId,
        submateri: data.submateri,
        rule: data.rule,
        example: data.example,
        trap: data.trap,
        orderIndex: data.orderIndex ?? count,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/materials/:id", async (req, res, next) => {
  try {
    const data = materialSchema.partial().parse(req.body);
    const updated = await prisma.materialCard.update({
      where: { id: req.params.id },
      data,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/materials/:id", async (req, res, next) => {
  try {
    await prisma.materialCard.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/* ============================================================================
 * 4. QUESTION BANK
 * ==========================================================================*/
router.get("/questions", async (req, res, next) => {
  try {
    const kindParam = typeof req.query.kind === "string" ? req.query.kind : "";
    const chapterId = typeof req.query.chapterId === "string" ? req.query.chapterId : "";
    const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

    const validKinds = new Set(["DIAGNOSTIC", "WARMUP", "LATSOL", "SIMILAR"]);
    const kind = validKinds.has(kindParam) ? (kindParam as QuestionKind) : undefined;

    const questions = await prisma.question.findMany({
      where: {
        ...(kind ? { kind } : {}),
        ...(chapterId ? { chapterId } : {}),
        ...(q
          ? {
              OR: [
                { prompt: { contains: q, mode: "insensitive" } },
                { submateri: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      include: {
        chapter: { select: { id: true, title: true } },
      },
      orderBy: [{ kind: "asc" }, { orderIndex: "asc" }],
    });

    res.json({
      questions: questions.map((item) => ({
        id: item.id,
        chapterId: item.chapterId,
        chapterTitle: item.chapter?.title ?? null,
        kind: item.kind,
        submateri: item.submateri,
        prompt: item.prompt,
        options: item.options,
        answer: item.answer,
        explanation: item.explanation,
        misconception: item.misconception,
        orderIndex: item.orderIndex,
      })),
    });
  } catch (err) {
    next(err);
  }
});

const questionCreateSchema = z.object({
  id: slugId.optional(),
  chapterId: z.string().trim().nullable().optional(),
  kind: z.enum(["DIAGNOSTIC", "WARMUP", "LATSOL", "SIMILAR"]),
  submateri: z.string().trim().min(1, "Submateri wajib diisi."),
  prompt: z.string().trim().min(5, "Pertanyaan terlalu pendek."),
  options: z
    .array(z.string().trim().min(1, "Semua opsi jawaban wajib diisi."))
    .length(4, "Harus tepat 4 pilihan jawaban."),
  answer: z.number().int().min(0).max(3),
  explanation: z.string().trim().min(1, "Pembahasan wajib diisi."),
  misconception: z.string().trim().default(""),
  orderIndex: z.number().int().min(0).optional(),
});

const questionUpdateSchema = questionCreateSchema.omit({ id: true }).partial();

router.post("/questions", async (req, res, next) => {
  try {
    const data = questionCreateSchema.parse(req.body);
    const chapterId = data.kind === "DIAGNOSTIC" ? null : data.chapterId || null;
    if (data.kind !== "DIAGNOSTIC" && !chapterId) {
      throw new HttpError(400, "Bab wajib dipilih untuk soal non-diagnostik.");
    }
    const count = await prisma.question.count({ where: { kind: data.kind, chapterId } });
    const created = await prisma.question.create({
      data: {
        id: data.id || makeSlug(data.submateri, data.kind.toLowerCase()),
        chapterId,
        kind: data.kind,
        submateri: data.submateri,
        prompt: data.prompt,
        options: data.options,
        answer: data.answer,
        explanation: data.explanation,
        misconception: data.misconception,
        orderIndex: data.orderIndex ?? count,
      },
      include: { chapter: { select: { title: true } } },
    });
    res.status(201).json({
      ...created,
      chapterTitle: created.chapter?.title ?? null,
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/questions/:id", async (req, res, next) => {
  try {
    const data = questionUpdateSchema.parse(req.body);
    const nextChapterId =
      data.kind === "DIAGNOSTIC"
        ? null
        : data.chapterId !== undefined
          ? data.chapterId
          : undefined;

    const updated = await prisma.question.update({
      where: { id: req.params.id },
      data: {
        ...(data.kind !== undefined ? { kind: data.kind } : {}),
        ...(nextChapterId !== undefined ? { chapterId: nextChapterId } : {}),
        ...(data.submateri !== undefined ? { submateri: data.submateri } : {}),
        ...(data.prompt !== undefined ? { prompt: data.prompt } : {}),
        ...(data.options !== undefined ? { options: data.options } : {}),
        ...(data.answer !== undefined ? { answer: data.answer } : {}),
        ...(data.explanation !== undefined ? { explanation: data.explanation } : {}),
        ...(data.misconception !== undefined ? { misconception: data.misconception } : {}),
        ...(data.orderIndex !== undefined ? { orderIndex: data.orderIndex } : {}),
      },
      include: { chapter: { select: { title: true } } },
    });

    res.json({
      ...updated,
      chapterTitle: updated.chapter?.title ?? null,
    });
  } catch (err) {
    next(err);
  }
});

router.delete("/questions/:id", async (req, res, next) => {
  try {
    await prisma.question.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/* ============================================================================
 * 5. CAMPUSES & MAJORS
 * ==========================================================================*/
router.get("/campuses", async (_req, res, next) => {
  try {
    const campuses = await prisma.campus.findMany({
      orderBy: { name: "asc" },
      include: {
        majors: {
          orderBy: { name: "asc" },
          include: { _count: { select: { users: true } } },
        },
        _count: { select: { users: true } },
      },
    });

    res.json({
      campuses: campuses.map((c) => ({
        id: c.id,
        name: c.name,
        short: c.short,
        city: c.city,
        logoUrl: c.logoUrl,
        userCount: c._count.users,
        majors: c.majors.map((m) => ({
          id: m.id,
          campusId: m.campusId,
          name: m.name,
          faculty: m.faculty,
          field: m.field,
          focusSubtest: m.focusSubtest,
          userCount: m._count.users,
        })),
      })),
    });
  } catch (err) {
    next(err);
  }
});

const campusCreateSchema = z.object({
  id: slugId.optional(),
  name: z.string().trim().min(2, "Nama kampus wajib diisi.").max(140),
  short: z.string().trim().min(2, "Singkatan wajib diisi.").max(20),
  city: z.string().trim().min(2, "Kota wajib diisi.").max(80),
  logoUrl: z.string().trim().max(1_500_000).nullable().optional(),
});

const campusUpdateSchema = campusCreateSchema.omit({ id: true }).partial();

router.post("/campuses", async (req, res, next) => {
  try {
    const data = campusCreateSchema.parse(req.body);
    const created = await prisma.campus.create({
      data: {
        id: data.id || makeSlug(data.short, "kampus"),
        name: data.name,
        short: data.short.toUpperCase(),
        city: data.city,
        logoUrl: data.logoUrl?.trim() ? data.logoUrl.trim() : null,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/campuses/:id", async (req, res, next) => {
  try {
    const data = campusUpdateSchema.parse(req.body);
    const updated = await prisma.campus.update({
      where: { id: req.params.id },
      data: {
        ...(data.name !== undefined ? { name: data.name } : {}),
        ...(data.short !== undefined ? { short: data.short.toUpperCase() } : {}),
        ...(data.city !== undefined ? { city: data.city } : {}),
        ...(data.logoUrl !== undefined
          ? { logoUrl: data.logoUrl?.trim() ? data.logoUrl.trim() : null }
          : {}),
      },
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/campuses/:id", async (req, res, next) => {
  try {
    await prisma.campus.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

const majorCreateSchema = z.object({
  id: slugId.optional(),
  campusId: z.string().trim().min(1, "Kampus wajib dipilih."),
  name: z.string().trim().min(2, "Nama jurusan wajib diisi.").max(140),
  faculty: z.string().trim().max(120).default(""),
  field: z.string().trim().min(2, "Bidang wajib diisi.").max(60),
  focusSubtest: z.string().trim().min(1, "Fokus subtes wajib diisi.").max(30),
});

const majorUpdateSchema = majorCreateSchema.omit({ id: true, campusId: true }).partial();

router.post("/majors", async (req, res, next) => {
  try {
    const data = majorCreateSchema.parse(req.body);
    const created = await prisma.major.create({
      data: {
        id: data.id || makeSlug(data.name, data.campusId),
        campusId: data.campusId,
        name: data.name,
        faculty: data.faculty,
        field: data.field,
        focusSubtest: data.focusSubtest,
      },
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch("/majors/:id", async (req, res, next) => {
  try {
    const data = majorUpdateSchema.parse(req.body);
    const updated = await prisma.major.update({
      where: { id: req.params.id },
      data,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete("/majors/:id", async (req, res, next) => {
  try {
    await prisma.major.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

/* ============================================================================
 * 6. AI (GEMINI) STATUS & TEST
 * ==========================================================================*/
router.get("/ai/status", (_req, res) => {
  res.json(getAiStatus());
});

router.post("/ai/test", async (_req, res, next) => {
  try {
    res.json(await testAiConnection());
  } catch (err) {
    next(err);
  }
});

export default router;
