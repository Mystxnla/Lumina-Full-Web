import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "../middleware/errorHandler.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { buildMeResponse, resetDemoAccountIfNeeded } from "../services/progress.js";

const router = Router();

/** Brute-force limiter khusus login Admin: maks 5 percobaan gagal / 15 menit per IP. */
const ADMIN_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_MAX_FAILS = 5;
const adminFailedAttempts = new Map<string, number[]>();

function getClientIp(ip: string | undefined): string {
  return ip || "unknown";
}

function checkAdminRateLimit(ip: string) {
  const now = Date.now();
  const fails = (adminFailedAttempts.get(ip) ?? []).filter((t) => now - t < ADMIN_WINDOW_MS);
  adminFailedAttempts.set(ip, fails);
  if (fails.length >= ADMIN_MAX_FAILS) {
    throw new HttpError(429, "Terlalu banyak percobaan gagal. Silakan coba lagi 15 menit kemudian.");
  }
}

function recordAdminFail(ip: string) {
  const now = Date.now();
  const fails = (adminFailedAttempts.get(ip) ?? []).filter((t) => now - t < ADMIN_WINDOW_MS);
  fails.push(now);
  adminFailedAttempts.set(ip, fails);
}

const loginSchema = z.object({
  email: z.string().trim().email("Format email belum benar."),
  password: z.string().min(1, "Kata sandi wajib diisi."),
});

const registerSchema = z.object({
  name: z.string().trim().min(1, "Nama wajib diisi.").max(80, "Nama terlalu panjang."),
  email: z.string().trim().email("Format email belum benar."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(128),
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const cleanEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    // Blokir login akun ADMIN di form publik siswa agar terpisah penuh
    if (!user || user.role === "ADMIN" || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, "Email atau kata sandi salah.");
    }

    await resetDemoAccountIfNeeded(user);

    req.session.userId = user.id;
    await new Promise<void>((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    res.json(await buildMeResponse(user.id));
  } catch (err) {
    next(err);
  }
});

router.post("/admin/login", async (req, res, next) => {
  try {
    const ip = getClientIp(req.ip);
    checkAdminRateLimit(ip);

    const { email, password } = loginSchema.parse(req.body);
    const cleanEmail = email.toLowerCase();

    const user = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (!user || user.role !== "ADMIN" || !(await bcrypt.compare(password, user.passwordHash))) {
      recordAdminFail(ip);
      throw new HttpError(401, "Kredensial administrator tidak valid.");
    }

    adminFailedAttempts.delete(ip);
    req.session.userId = user.id;
    await new Promise<void>((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    res.json(await buildMeResponse(user.id));
  } catch (err) {
    next(err);
  }
});

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const cleanEmail = email.toLowerCase();

    const existing = await prisma.user.findUnique({
      where: { email: cleanEmail },
      select: { id: true },
    });
    if (existing) {
      throw new HttpError(409, "Email ini sudah terdaftar. Silakan masuk.");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email: cleanEmail, passwordHash },
    });

    req.session.userId = user.id;
    await new Promise<void>((resolve, reject) => {
      req.session.save((err) => (err ? reject(err) : resolve()));
    });

    res.json(await buildMeResponse(user.id));
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    res.json(await buildMeResponse(req.session.userId!));
  } catch (err) {
    next(err);
  }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) {
      next(err);
      return;
    }
    res.clearCookie("lumina.sid");
    res.status(204).end();
  });
});

export default router;
