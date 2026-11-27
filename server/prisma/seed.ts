import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient, QuestionKind } from "@prisma/client";
import { CAMPUSES, MAJOR_META } from "../../src/app/data/campuses.js";
import { CHAPTERS, COMING_SOON, DIAGNOSTIC, SUBTESTS } from "../../src/app/data/content.js";

const prisma = new PrismaClient();

const SHORT_STOP = new Set(["dan", "atau", "di", "ke", "dari", "yang", "untuk", "pada", "dalam"]);
function shortOf(name: string) {
  const words = name.split(/\s+/).filter((w) => w && !SHORT_STOP.has(w.toLowerCase()));
  const s = words.map((w) => w[0] ?? "").join("").toUpperCase().slice(0, 4);
  return s || "?";
}

const BELAJAR_XP = 20;
const LATSOL_XP_BY_STARS = [0, 20, 30, 40];
const REVIEW_XP = 30;

export async function seedDemoProgress(userId: string) {
  await prisma.diagnosticResult.deleteMany({ where: { userId } });
  await prisma.userChapterProgress.deleteMany({ where: { userId } });

  if (userId === "u-awal") {
    await prisma.user.update({
      where: { id: userId },
      data: { campusId: null, majorId: null, campusUndecided: false },
    });
    return;
  }

  if (userId === "u-tamat") {
    await prisma.user.update({
      where: { id: userId },
      data: { campusId: "itb", majorId: "itb-if", campusUndecided: false },
    });

    // Hitung hasil diagnostik awal akun hampir tamat
    const bySub = new Map<string, { correct: number; total: number }>();
    DIAGNOSTIC.forEach((q, i) => {
      const chosen = i % 3 === 0 ? (q.answer + 1) % 4 : q.answer;
      const s = bySub.get(q.submateri) ?? { correct: 0, total: 0 };
      s.total += 1;
      if (chosen === q.answer) s.correct += 1;
      bySub.set(q.submateri, s);
    });

    const subtestOfSub = (sub: string) => {
      const ch = CHAPTERS.find((c) => c.submateri.includes(sub));
      return SUBTESTS.find((s) => s.id === ch?.subtestId)?.name ?? "";
    };

    await prisma.diagnosticResult.createMany({
      data: [...bySub.entries()].map(([submateri, s]) => ({
        userId,
        submateri,
        subtestName: subtestOfSub(submateri),
        percent: Math.round((s.correct / s.total) * 100),
      })),
    });

    const stars = [3, 2, 3, 3, 2, 3, 2, 3, 2];
    await prisma.userChapterProgress.createMany({
      data: CHAPTERS.map((c, i) => {
        const last = i === CHAPTERS.length - 1;
        const st = stars[i] ?? 2;
        return {
          userId,
          chapterId: c.id,
          belajar: true,
          latsolStars: st,
          latsolPassed: true,
          review: !last,
          xp: BELAJAR_XP + LATSOL_XP_BY_STARS[st] + (last ? 0 : REVIEW_XP),
          lastWrongIds: last && c.latsol[4] ? [c.latsol[4].id] : [],
        };
      }),
    });
  }
}

async function main() {
  console.log("Seeding Lumina PostgreSQL database...");

  // 1. Campuses & Majors
  for (const c of CAMPUSES) {
    const logoUrl = c.logoUrl ?? `/images/logos/${c.id}.png`;
    await prisma.campus.upsert({
      where: { id: c.id },
      update: { name: c.name, short: c.short, city: c.city, logoUrl },
      create: { id: c.id, name: c.name, short: c.short, city: c.city, logoUrl },
    });
    for (const m of c.majors) {
      const meta = MAJOR_META[m.id] ?? { faculty: "", field: "teknologi", focus: "pu" };
      await prisma.major.upsert({
        where: { id: m.id },
        update: {
          campusId: c.id,
          name: m.name,
          faculty: meta.faculty,
          field: meta.field,
          focusSubtest: meta.focus,
        },
        create: {
          id: m.id,
          campusId: c.id,
          name: m.name,
          faculty: meta.faculty,
          field: meta.field,
          focusSubtest: meta.focus,
        },
      });
    }
  }

  // 2. Subtests (4 aktif + 3 segera hadir)
  for (let i = 0; i < SUBTESTS.length; i++) {
    const s = SUBTESTS[i]!;
    await prisma.subtest.upsert({
      where: { id: s.id },
      update: { name: s.name, short: s.short, implemented: true, orderIndex: i },
      create: { id: s.id, name: s.name, short: s.short, implemented: true, orderIndex: i },
    });
  }
  for (let i = 0; i < COMING_SOON.length; i++) {
    const name = COMING_SOON[i]!;
    const id = `soon-${i}`;
    await prisma.subtest.upsert({
      where: { id },
      update: { name, short: shortOf(name), implemented: false, orderIndex: SUBTESTS.length + i },
      create: { id, name, short: shortOf(name), implemented: false, orderIndex: SUBTESTS.length + i },
    });
  }

  // 3. Chapters, MaterialCards & Chapter Questions
  for (let i = 0; i < CHAPTERS.length; i++) {
    const ch = CHAPTERS[i]!;
    await prisma.chapter.upsert({
      where: { id: ch.id },
      update: {
        subtestId: ch.subtestId,
        title: ch.title,
        submateri: ch.submateri,
        orderIndex: i,
      },
      create: {
        id: ch.id,
        subtestId: ch.subtestId,
        title: ch.title,
        submateri: ch.submateri,
        orderIndex: i,
      },
    });

    await prisma.materialCard.deleteMany({ where: { chapterId: ch.id } });
    await prisma.materialCard.createMany({
      data: ch.materials.map((m, idx) => ({
        chapterId: ch.id,
        submateri: m.submateri,
        rule: m.rule,
        example: m.example,
        trap: m.trap,
        orderIndex: idx,
      })),
    });

    const groups: { kind: QuestionKind; list: typeof ch.warmup }[] = [
      { kind: QuestionKind.WARMUP, list: ch.warmup },
      { kind: QuestionKind.LATSOL, list: ch.latsol },
      { kind: QuestionKind.SIMILAR, list: ch.similar },
    ];
    for (const g of groups) {
      for (let qIdx = 0; qIdx < g.list.length; qIdx++) {
        const q = g.list[qIdx]!;
        await prisma.question.upsert({
          where: { id: q.id },
          update: {
            chapterId: ch.id,
            kind: g.kind,
            submateri: q.submateri,
            prompt: q.prompt,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation,
            misconception: q.misconception,
            orderIndex: qIdx,
          },
          create: {
            id: q.id,
            chapterId: ch.id,
            kind: g.kind,
            submateri: q.submateri,
            prompt: q.prompt,
            options: q.options,
            answer: q.answer,
            explanation: q.explanation,
            misconception: q.misconception,
            orderIndex: qIdx,
          },
        });
      }
    }
  }

  // 4. Diagnostic Questions
  for (let i = 0; i < DIAGNOSTIC.length; i++) {
    const q = DIAGNOSTIC[i]!;
    await prisma.question.upsert({
      where: { id: q.id },
      update: {
        chapterId: null,
        kind: QuestionKind.DIAGNOSTIC,
        submateri: q.submateri,
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        misconception: q.misconception,
        orderIndex: i,
      },
      create: {
        id: q.id,
        chapterId: null,
        kind: QuestionKind.DIAGNOSTIC,
        submateri: q.submateri,
        prompt: q.prompt,
        options: q.options,
        answer: q.answer,
        explanation: q.explanation,
        misconception: q.misconception,
        orderIndex: i,
      },
    });
  }

  // 5. Demo Accounts & Default Admin
  const demoHash = await bcrypt.hash("lumina123", 10);
  const adminHash = await bcrypt.hash("admin123", 10);
  const demos = [
    { id: "u-awal", name: "Aruna", email: "demo@lumina.id" },
    { id: "u-tamat", name: "Bima", email: "tamat@lumina.id" },
  ];

  for (const d of demos) {
    await prisma.user.upsert({
      where: { email: d.email },
      update: { name: d.name, passwordHash: demoHash, isDemo: true, role: "USER" },
      create: {
        id: d.id,
        name: d.name,
        email: d.email,
        passwordHash: demoHash,
        isDemo: true,
        role: "USER",
      },
    });
    await seedDemoProgress(d.id);
  }

  await prisma.user.upsert({
    where: { email: "admin@lumina.id" },
    update: { name: "Admin Lumina", passwordHash: adminHash, role: "ADMIN", isDemo: false },
    create: {
      id: "u-admin",
      name: "Admin Lumina",
      email: "admin@lumina.id",
      passwordHash: adminHash,
      role: "ADMIN",
      isDemo: false,
    },
  });

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
