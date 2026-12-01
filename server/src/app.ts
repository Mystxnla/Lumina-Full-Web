import connectPgSimple from "connect-pg-simple";
import cors from "cors";
import express from "express";
import session from "express-session";
import { Pool } from "pg";
import { errorHandler } from "./middleware/errorHandler.js";
import adminRoutes from "./routes/admin.js";
import authRoutes from "./routes/auth.js";
import campusRoutes from "./routes/campus.js";
import chapterRoutes from "./routes/chapters.js";
import chatRoutes from "./routes/chat.js";
import diagnosticRoutes from "./routes/diagnostic.js";
import journeyRoutes from "./routes/journey.js";

const PgSession = connectPgSimple(session);

export function createApp() {
  const app = express();
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);

  if (isProd) {
    app.set("trust proxy", 1);
  }

  const allowedOrigins = process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean)
    : isProd
      ? true
      : "http://localhost:5173";

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  const pool = process.env.DATABASE_URL
    ? new Pool({
        connectionString: process.env.DATABASE_URL,
        max: 5,
        idleTimeoutMillis: 10_000,
        connectionTimeoutMillis: 5_000,
      })
    : undefined;

  // Hindari DDL blocking pada setiap cold start serverless production.
  // Jalankan otomatis hanya di dev lokal atau jika INIT_SESSION_TABLE=true diset eksplisit.
  const shouldInitSessionTable = !isProd || process.env.INIT_SESSION_TABLE === "true";
  let sessionTableReady: Promise<void> | null = null;
  if (pool && shouldInitSessionTable) {
    sessionTableReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS "session" (
          "sid" varchar NOT NULL COLLATE "default" PRIMARY KEY,
          "sess" json NOT NULL,
          "expire" timestamp(6) NOT NULL
        );
        CREATE INDEX IF NOT EXISTS "IDX_session_expire" ON "session" ("expire");
      `)
      .then(() => {})
      .catch((err) => {
        console.error("[Session table init error]", err);
        sessionTableReady = null;
      });
  }

  app.use(async (_req, res, next) => {
    if (sessionTableReady) {
      await sessionTableReady;
    }
    res.setHeader("Cache-Control", "private, no-cache");
    next();
  });

  const sessionStore = pool
    ? new PgSession({
        pool,
        tableName: "session",
        createTableIfMissing: false,
      })
    : undefined;

  app.use(
    session({
      name: "lumina.sid",
      store: sessionStore,
      secret: process.env.SESSION_SECRET || "lumina-dev-session-secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: isProd,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, service: "lumina-server" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api", campusRoutes);
  app.use("/api/diagnostic", diagnosticRoutes);
  app.use("/api", journeyRoutes);
  app.use("/api", chapterRoutes);
  app.use("/api/chat", chatRoutes);

  app.use("/api", (_req, res) => {
    res.status(404).json({ message: "Endpoint tidak ditemukan." });
  });

  app.use(errorHandler);
  return app;
}
