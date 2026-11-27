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

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    (err as { code?: string }).code === "P2002"
  ) {
    res.status(409).json({ message: "Data sudah terdaftar." });
    return;
  }

  console.error("[Lumina API Error]", err);
  res.status(500).json({ message: "Terjadi kesalahan di server." });
}
