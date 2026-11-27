import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const first = err.issues[0]?.message ?? "Data yang dikirim belum valid.";
    res.status(400).json({ message: first });
    return;
  }

  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "P2002") {
      res.status(409).json({ message: "Data sudah terdaftar." });
      return;
    }
    if (code === "P2021" || code === "42P01") {
      res.status(500).json({
        message: "Tabel database belum tersedia di PostgreSQL (jalankan db:push & db:seed ke database).",
      });
      return;
    }
    if (code === "P1001" || code === "P1000") {
      res.status(500).json({
        message: "Gagal terhubung ke database PostgreSQL. Periksa DATABASE_URL di server.",
      });
      return;
    }
  }

  console.error("[Lumina API Error]", err);
  res.status(500).json({ message: "Terjadi kesalahan di server." });
}
