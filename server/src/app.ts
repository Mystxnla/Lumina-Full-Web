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
  const isProd = process.env.NODE_ENV === "production";

  if (isProd) {
    app.set("trust proxy", 1);
  }

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));

  const sessionStore = process.env.DATABASE_URL
    ? new PgSession({
        pool: new Pool({ connectionString: process.env.DATABASE_URL }),
        tableName: "session",
        createTableIfMissing: true,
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
