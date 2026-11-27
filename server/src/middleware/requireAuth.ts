import type { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { HttpError } from "./errorHandler.js";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      throw new HttpError(401, "Sesi kamu berakhir, silakan masuk lagi.");
    }
    const exists = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true },
    });
    if (!exists) {
      req.session.destroy(() => {});
      throw new HttpError(401, "Sesi kamu berakhir, silakan masuk lagi.");
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAdmin(req: Request, _res: Response, next: NextFunction) {
  try {
    const userId = req.session?.userId;
    if (!userId) {
      throw new HttpError(401, "Sesi kamu berakhir, silakan masuk lagi.");
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });
    if (!user) {
      req.session.destroy(() => {});
      throw new HttpError(401, "Sesi kamu berakhir, silakan masuk lagi.");
    }
    if (user.role !== "ADMIN") {
      throw new HttpError(403, "Akses khusus admin.");
    }
    next();
  } catch (err) {
    next(err);
  }
}
