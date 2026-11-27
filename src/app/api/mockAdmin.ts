import { CAMPUSES, MAJOR_META } from "../data/campuses";
import { CHAPTERS, COMING_SOON, DIAGNOSTIC, SUBTESTS } from "../data/content";
import type {
  AdminCampus,
  AdminMaterialCard,
  AdminOverviewResponse,
  AdminQuestion,
  AdminSubtest,
  AdminUserDetail,
  AdminUserSummary,
  UserRole,
} from "../types";
import { ApiError, type LuminaApi } from "./types";

export type MockAccount = {
  id: string;
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  isDemo?: boolean;
  createdAt?: string;
};

export type MockChapterProgress = {
  belajar: boolean;
  latsolStars: number;
  latsolPassed: boolean;
  review: boolean;
  xp: number;
  lastWrong: string[];
};

export type MockProgress = {
  campusId: string | null;
  majorId: string | null;
  campusUndecided?: boolean;
  diagnostic: { submateri: string; subtest: string; percent: number }[] | null;
  chapters: Record<string, MockChapterProgress>;
};

export type MockAdminStore = {
  subtests: AdminSubtest[];
  materials: Record<string, AdminMaterialCard[]>;
  questions: AdminQuestion[];
  campuses: AdminCampus[];
  roleOverrides: Record<string, UserRole>;
  deletedUserIds: string[];
};

const ADMIN_STORE_KEY = "lumina-mock-admin-store";

const SHORT_STOP = new Set(["dan", "atau", "di", "ke", "dari", "yang", "untuk", "pada", "dalam"]);
function shortOf(name: string) {
  const words = name.split(/\s+/).filter((w) => w && !SHORT_STOP.has(w.toLowerCase()));
  return (
    words
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase()
      .slice(0, 4) || "?"
  );
}

function makeSlug(text: string, prefix: string) {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 28);
  return `${prefix}-${base || "item"}-${Math.random().toString(36).slice(2, 6)}`;
}

function buildInitialStore(): MockAdminStore {
  const materials: Record<string, AdminMaterialCard[]> = {};
  const questions: AdminQuestion[] = [];

  for (const ch of CHAPTERS) {
    materials[ch.id] = ch.materials.map((m, idx) => ({
      id: `mat-${ch.id}-${idx}`,
      chapterId: ch.id,
      submateri: m.submateri,
      rule: m.rule,
      example: m.example,
      trap: m.trap,
      orderIndex: idx,
    }));

    ch.warmup.forEach((q, idx) =>
      questions.push({
        id: q.id,
        chapterId: ch.id,
        chapterTitle: ch.title,
        kind: "WARMUP",
        submateri: q.submateri,
        prompt: q.prompt,
        options: [...q.options],
        answer: q.answer,
        explanation: q.explanation,
        misconception: q.misconception,
        orderIndex: idx,
      }),
    );
    ch.latsol.forEach((q, idx) =>
      questions.push({
        id: q.id,
        chapterId: ch.id,
        chapterTitle: ch.title,
        kind: "LATSOL",
        submateri: q.submateri,
        prompt: q.prompt,
        options: [...q.options],
        answer: q.answer,
        explanation: q.explanation,
        misconception: q.misconception,
        orderIndex: idx,
      }),
    );
    ch.similar.forEach((q, idx) =>
      questions.push({
        id: q.id,
        chapterId: ch.id,
        chapterTitle: ch.title,
        kind: "SIMILAR",
        submateri: q.submateri,
        prompt: q.prompt,
        options: [...q.options],
        answer: q.answer,
        explanation: q.explanation,
        misconception: q.misconception,
        orderIndex: idx,
      }),
    );
  }

  DIAGNOSTIC.forEach((q, idx) =>
    questions.push({
      id: q.id,
      chapterId: null,
      chapterTitle: null,
      kind: "DIAGNOSTIC",
      submateri: q.submateri,
      prompt: q.prompt,
      options: [...q.options],
      answer: q.answer,
      explanation: q.explanation,
      misconception: q.misconception,
      orderIndex: idx,
    }),
  );

  const subtests: AdminSubtest[] = [
    ...SUBTESTS.map((s, idx) => ({
      id: s.id,
      name: s.name,
      short: s.short,
      implemented: true,
      orderIndex: idx,
      chapters: CHAPTERS.filter((c) => c.subtestId === s.id).map((c, cIdx) => ({
        id: c.id,
        subtestId: c.subtestId,
        title: c.title,
        submateri: [...c.submateri],
        orderIndex: cIdx,
        materialCount: c.materials.length,
        questionCounts: {
          WARMUP: c.warmup.length,
          LATSOL: c.latsol.length,
          SIMILAR: c.similar.length,
        },
      })),
    })),
    ...COMING_SOON.map((name, idx) => ({
      id: `soon-${idx}`,
      name,
      short: shortOf(name),
      implemented: false,
      orderIndex: SUBTESTS.length + idx,
      chapters: [],
    })),
  ];

  const campuses: AdminCampus[] = CAMPUSES.map((c) => ({
    id: c.id,
    name: c.name,
    short: c.short,
    city: c.city,
    logoUrl: c.logoUrl ?? `/images/logos/${c.id}.png`,
    userCount: 0,
    majors: c.majors.map((m) => {
      const meta = MAJOR_META[m.id] ?? { faculty: "", field: "teknologi", focus: "pu" };
      return {
        id: m.id,
        campusId: c.id,
        name: m.name,
        faculty: meta.faculty,
        field: meta.field,
        focusSubtest: meta.focus,
        userCount: 0,
      };
    }),
  }));

  return {
    subtests,
    materials,
    questions,
    campuses,
    roleOverrides: {},
    deletedUserIds: [],
  };
}

function loadStore(): MockAdminStore {
  try {
    const raw = sessionStorage.getItem(ADMIN_STORE_KEY);
    if (raw) return JSON.parse(raw) as MockAdminStore;
  } catch {
    /* noop */
  }
  const initial = buildInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(store: MockAdminStore) {
  try {
    sessionStorage.setItem(ADMIN_STORE_KEY, JSON.stringify(store));
  } catch {
    /* noop */
  }
}

export type MockAdminContext = {
  getSessionUser: () => MockAccount;
  getAllUsers: () => MockAccount[];
  getProgress: (userId: string) => MockProgress;
  resetProgress: (userId: string) => void;
  wait: (ms: number) => Promise<unknown>;
  latencyMs: number;
};

type AdminApiMethods = Pick<
  LuminaApi,
  | "adminGetOverview"
  | "adminListUsers"
  | "adminGetUser"
  | "adminUpdateUserRole"
  | "adminResetUserProgress"
  | "adminDeleteUser"
  | "adminGetCurriculum"
  | "adminCreateSubtest"
  | "adminUpdateSubtest"
  | "adminDeleteSubtest"
  | "adminCreateChapter"
  | "adminUpdateChapter"
  | "adminDeleteChapter"
  | "adminListMaterials"
  | "adminCreateMaterial"
  | "adminUpdateMaterial"
  | "adminDeleteMaterial"
  | "adminListQuestions"
  | "adminCreateQuestion"
  | "adminUpdateQuestion"
  | "adminDeleteQuestion"
  | "adminListCampuses"
  | "adminCreateCampus"
  | "adminUpdateCampus"
  | "adminDeleteCampus"
  | "adminCreateMajor"
  | "adminUpdateMajor"
  | "adminDeleteMajor"
  | "adminGetAiStatus"
  | "adminTestAi"
>;

export function createMockAdminApi(ctx: MockAdminContext): AdminApiMethods {
  const requireAdmin = () => {
    const user = ctx.getSessionUser();
    const store = loadStore();
    const role = store.roleOverrides[user.id] ?? user.role ?? "USER";
    if (role !== "ADMIN") throw new ApiError(403, "Akses khusus admin.");
    return { user, store };
  };

  const activeUsers = (store: MockAdminStore) =>
    ctx
      .getAllUsers()
      .filter((u) => !store.deletedUserIds.includes(u.id))
      .map((u) => ({
        ...u,
        role: store.roleOverrides[u.id] ?? u.role ?? ("USER" as UserRole),
      }));

  const recalcSubtests = (store: MockAdminStore): AdminSubtest[] =>
    store.subtests
      .slice()
      .sort((a, b) => a.orderIndex - b.orderIndex)
      .map((s) => ({
        ...s,
        chapters: s.chapters
          .slice()
          .sort((a, b) => a.orderIndex - b.orderIndex)
          .map((c) => {
            const qs = store.questions.filter((q) => q.chapterId === c.id);
            return {
              ...c,
              materialCount: (store.materials[c.id] ?? []).length,
              questionCounts: {
                WARMUP: qs.filter((q) => q.kind === "WARMUP").length,
                LATSOL: qs.filter((q) => q.kind === "LATSOL").length,
                SIMILAR: qs.filter((q) => q.kind === "SIMILAR").length,
              },
            };
          }),
      }));

  return {
    async adminGetOverview(): Promise<AdminOverviewResponse> {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const users = activeUsers(store);
      const subtests = recalcSubtests(store);

      let diagnosticDoneUsers = 0;
      let completedChaptersCount = 0;
      const campusCounts = new Map<string, number>();

      for (const u of users) {
        const p = ctx.getProgress(u.id);
        if (p.diagnostic) diagnosticDoneUsers += 1;
        if (p.campusId) campusCounts.set(p.campusId, (campusCounts.get(p.campusId) ?? 0) + 1);
        completedChaptersCount += Object.values(p.chapters).filter((cp) => cp.review).length;
      }

      const totalChapters = subtests.reduce((s, st) => s + st.chapters.length, 0);
      const totalMaterials = Object.values(store.materials).reduce((s, m) => s + m.length, 0);
      const totalMajors = store.campuses.reduce((s, c) => s + c.majors.length, 0);

      return {
        stats: {
          totalUsers: users.length,
          totalAdmins: users.filter((u) => u.role === "ADMIN").length,
          diagnosticDoneUsers,
          diagnosticRate: users.length ? Math.round((diagnosticDoneUsers / users.length) * 100) : 0,
          completedChaptersCount,
          totalCampuses: store.campuses.length,
          totalMajors,
          totalSubtests: subtests.length,
          totalChapters,
          totalMaterials,
          totalQuestions: store.questions.length,
        },
        topCampuses: store.campuses
          .map((c) => ({
            id: c.id,
            name: c.name,
            short: c.short,
            city: c.city,
            userCount: campusCounts.get(c.id) ?? 0,
            majorCount: c.majors.length,
          }))
          .sort((a, b) => b.userCount - a.userCount)
          .slice(0, 6),
        subtestReadiness: subtests.map((s) => ({
          id: s.id,
          name: s.name,
          short: s.short,
          implemented: s.implemented,
          chapterCount: s.chapters.length,
          materialCount: s.chapters.reduce((sum, ch) => sum + ch.materialCount, 0),
          questionCount: s.chapters.reduce(
            (sum, ch) =>
              sum +
              ch.questionCounts.WARMUP +
              ch.questionCounts.LATSOL +
              ch.questionCounts.SIMILAR,
            0,
          ),
        })),
        recentUsers: users.slice(0, 6).map((u) => {
          const p = ctx.getProgress(u.id);
          const campus = store.campuses.find((c) => c.id === p.campusId);
          const major = campus?.majors.find((m) => m.id === p.majorId);
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            isDemo: Boolean(u.isDemo),
            campusShort: campus?.short ?? null,
            majorName: major?.name ?? null,
            diagnosticDone: p.diagnostic !== null,
            createdAt: u.createdAt ?? new Date().toISOString(),
          };
        }),
      };
    },

    async adminListUsers(params) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const q = (params?.q ?? "").trim().toLowerCase();
      const role = params?.role ?? "";

      const users: AdminUserSummary[] = activeUsers(store)
        .filter((u) => {
          if (role && u.role !== role) return false;
          if (q && !u.name.toLowerCase().includes(q) && !u.email.toLowerCase().includes(q)) {
            return false;
          }
          return true;
        })
        .map((u) => {
          const p = ctx.getProgress(u.id);
          const campus = store.campuses.find((c) => c.id === p.campusId);
          const major = campus?.majors.find((m) => m.id === p.majorId);
          const cps = Object.values(p.chapters);
          return {
            id: u.id,
            name: u.name,
            email: u.email,
            role: u.role,
            isDemo: Boolean(u.isDemo),
            campusId: p.campusId,
            campusName: campus?.name ?? null,
            campusShort: campus?.short ?? null,
            majorName: major?.name ?? null,
            campusUndecided: Boolean(p.campusUndecided),
            diagnosticDone: p.diagnostic !== null,
            chaptersDone: cps.filter((c) => c.review).length,
            totalXp: cps.reduce((s, c) => s + c.xp, 0),
            totalStars: cps.reduce((s, c) => s + c.latsolStars, 0),
            createdAt: u.createdAt ?? new Date().toISOString(),
          };
        });

      return { users };
    },

    async adminGetUser(id): Promise<AdminUserDetail> {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const u = activeUsers(store).find((x) => x.id === id);
      if (!u) throw new ApiError(404, "Pengguna tidak ditemukan.");
      const p = ctx.getProgress(u.id);
      const campus = store.campuses.find((c) => c.id === p.campusId);
      const major = campus?.majors.find((m) => m.id === p.majorId);
      const allChapters = store.subtests.flatMap((s) =>
        s.chapters.map((c) => ({ ...c, subtestShort: s.short })),
      );

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isDemo: Boolean(u.isDemo),
        campusName: campus?.name ?? null,
        majorName: major?.name ?? null,
        createdAt: u.createdAt ?? new Date().toISOString(),
        diagnostics: (p.diagnostic ?? []).map((d) => ({
          submateri: d.submateri,
          subtestName: d.subtest,
          percent: d.percent,
        })),
        chapters: Object.entries(p.chapters)
          .filter(([, cp]) => cp.belajar || cp.latsolPassed || cp.review || cp.xp > 0)
          .map(([chapterId, cp]) => {
            const ch = allChapters.find((c) => c.id === chapterId);
            return {
              chapterId,
              chapterTitle: ch?.title ?? chapterId,
              subtestShort: ch?.subtestShort ?? "-",
              belajar: cp.belajar,
              latsolStars: cp.latsolStars,
              latsolPassed: cp.latsolPassed,
              review: cp.review,
              xp: cp.xp,
            };
          }),
      };
    },

    async adminUpdateUserRole(id, role) {
      await ctx.wait(ctx.latencyMs);
      const { user, store } = requireAdmin();
      if (id === user.id && role !== "ADMIN") {
        throw new ApiError(400, "Kamu tidak bisa menurunkan role akunmu sendiri.");
      }
      store.roleOverrides[id] = role;
      saveStore(store);
      return { id, role };
    },

    async adminResetUserProgress(id) {
      await ctx.wait(ctx.latencyMs);
      requireAdmin();
      ctx.resetProgress(id);
      return { ok: true };
    },

    async adminDeleteUser(id) {
      await ctx.wait(ctx.latencyMs);
      const { user, store } = requireAdmin();
      if (id === user.id) throw new ApiError(400, "Kamu tidak bisa menghapus akunmu sendiri.");
      if (!store.deletedUserIds.includes(id)) store.deletedUserIds.push(id);
      saveStore(store);
    },

    async adminGetCurriculum() {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      return { subtests: recalcSubtests(store) };
    },

    async adminCreateSubtest(input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const created: AdminSubtest = {
        id: input.id || makeSlug(input.short, "sub"),
        name: input.name,
        short: input.short.toUpperCase(),
        implemented: input.implemented,
        orderIndex: input.orderIndex ?? store.subtests.length,
        chapters: [],
      };
      store.subtests.push(created);
      saveStore(store);
      return created;
    },

    async adminUpdateSubtest(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const s = store.subtests.find((x) => x.id === id);
      if (!s) throw new ApiError(404, "Subtes tidak ditemukan.");
      if (input.name !== undefined) s.name = input.name;
      if (input.short !== undefined) s.short = input.short.toUpperCase();
      if (input.implemented !== undefined) s.implemented = input.implemented;
      if (input.orderIndex !== undefined) s.orderIndex = input.orderIndex;
      saveStore(store);
      return s;
    },

    async adminDeleteSubtest(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      store.subtests = store.subtests.filter((x) => x.id !== id);
      saveStore(store);
    },

    async adminCreateChapter(input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const sub = store.subtests.find((s) => s.id === input.subtestId);
      if (!sub) throw new ApiError(404, "Subtes tidak ditemukan.");
      const created = {
        id: input.id || makeSlug(input.title, "bab"),
        subtestId: input.subtestId,
        title: input.title,
        submateri: input.submateri,
        orderIndex: input.orderIndex ?? sub.chapters.length,
        materialCount: 0,
        questionCounts: { WARMUP: 0, LATSOL: 0, SIMILAR: 0 },
      };
      sub.chapters.push(created);
      store.materials[created.id] = [];
      saveStore(store);
      return created;
    },

    async adminUpdateChapter(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const s of store.subtests) {
        const ch = s.chapters.find((c) => c.id === id);
        if (ch) {
          if (input.title !== undefined) ch.title = input.title;
          if (input.submateri !== undefined) ch.submateri = input.submateri;
          if (input.orderIndex !== undefined) ch.orderIndex = input.orderIndex;
          saveStore(store);
          return ch;
        }
      }
      throw new ApiError(404, "Bab tidak ditemukan.");
    },

    async adminDeleteChapter(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const s of store.subtests) {
        s.chapters = s.chapters.filter((c) => c.id !== id);
      }
      delete store.materials[id];
      store.questions = store.questions.filter((q) => q.chapterId !== id);
      saveStore(store);
    },

    async adminListMaterials(chapterId) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      return { materials: (store.materials[chapterId] ?? []).slice() };
    },

    async adminCreateMaterial(chapterId, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const list = store.materials[chapterId] ?? [];
      const created: AdminMaterialCard = {
        id: makeSlug(input.submateri, "mat"),
        chapterId,
        submateri: input.submateri,
        rule: input.rule,
        example: input.example,
        trap: input.trap,
        orderIndex: input.orderIndex ?? list.length,
      };
      store.materials[chapterId] = [...list, created];
      saveStore(store);
      return created;
    },

    async adminUpdateMaterial(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const list of Object.values(store.materials)) {
        const m = list.find((x) => x.id === id);
        if (m) {
          Object.assign(m, input);
          saveStore(store);
          return m;
        }
      }
      throw new ApiError(404, "Kartu materi tidak ditemukan.");
    },

    async adminDeleteMaterial(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const [k, list] of Object.entries(store.materials)) {
        store.materials[k] = list.filter((x) => x.id !== id);
      }
      saveStore(store);
    },

    async adminListQuestions(params) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const q = (params?.q ?? "").trim().toLowerCase();
      const list = store.questions.filter((item) => {
        if (params?.kind && item.kind !== params.kind) return false;
        if (params?.chapterId && item.chapterId !== params.chapterId) return false;
        if (
          q &&
          !item.prompt.toLowerCase().includes(q) &&
          !item.submateri.toLowerCase().includes(q)
        ) {
          return false;
        }
        return true;
      });
      return { questions: list };
    },

    async adminCreateQuestion(input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const chapterId = input.kind === "DIAGNOSTIC" ? null : input.chapterId;
      const chapter = store.subtests.flatMap((s) => s.chapters).find((c) => c.id === chapterId);
      const created: AdminQuestion = {
        id: input.id || makeSlug(input.submateri, input.kind.toLowerCase()),
        chapterId,
        chapterTitle: chapter?.title ?? null,
        kind: input.kind,
        submateri: input.submateri,
        prompt: input.prompt,
        options: [...input.options],
        answer: input.answer,
        explanation: input.explanation,
        misconception: input.misconception,
        orderIndex: input.orderIndex ?? store.questions.length,
      };
      store.questions.push(created);
      saveStore(store);
      return created;
    },

    async adminUpdateQuestion(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const item = store.questions.find((q) => q.id === id);
      if (!item) throw new ApiError(404, "Soal tidak ditemukan.");
      Object.assign(item, input);
      if (item.kind === "DIAGNOSTIC") {
        item.chapterId = null;
        item.chapterTitle = null;
      } else if (item.chapterId) {
        const ch = store.subtests.flatMap((s) => s.chapters).find((c) => c.id === item.chapterId);
        item.chapterTitle = ch?.title ?? null;
      }
      saveStore(store);
      return item;
    },

    async adminDeleteQuestion(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      store.questions = store.questions.filter((q) => q.id !== id);
      saveStore(store);
    },

    async adminListCampuses() {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const users = activeUsers(store);
      return {
        campuses: store.campuses.map((c) => ({
          ...c,
          userCount: users.filter((u) => ctx.getProgress(u.id).campusId === c.id).length,
          majors: c.majors.map((m) => ({
            ...m,
            userCount: users.filter((u) => ctx.getProgress(u.id).majorId === m.id).length,
          })),
        })),
      };
    },

    async adminCreateCampus(input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const created: AdminCampus = {
        id: input.id || makeSlug(input.short, "kampus"),
        name: input.name,
        short: input.short.toUpperCase(),
        city: input.city,
        logoUrl: input.logoUrl?.trim() ? input.logoUrl.trim() : null,
        userCount: 0,
        majors: [],
      };
      store.campuses.push(created);
      saveStore(store);
      return created;
    },

    async adminUpdateCampus(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const c = store.campuses.find((x) => x.id === id);
      if (!c) throw new ApiError(404, "Kampus tidak ditemukan.");
      if (input.name !== undefined) c.name = input.name;
      if (input.short !== undefined) c.short = input.short.toUpperCase();
      if (input.city !== undefined) c.city = input.city;
      if (input.logoUrl !== undefined) {
        c.logoUrl = input.logoUrl?.trim() ? input.logoUrl.trim() : null;
      }
      saveStore(store);
      return c;
    },

    async adminDeleteCampus(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      store.campuses = store.campuses.filter((x) => x.id !== id);
      saveStore(store);
    },

    async adminCreateMajor(input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      const c = store.campuses.find((x) => x.id === input.campusId);
      if (!c) throw new ApiError(404, "Kampus tidak ditemukan.");
      const created = {
        id: input.id || makeSlug(input.name, c.id),
        campusId: c.id,
        name: input.name,
        faculty: input.faculty,
        field: input.field,
        focusSubtest: input.focusSubtest,
        userCount: 0,
      };
      c.majors.push(created);
      saveStore(store);
      return created;
    },

    async adminUpdateMajor(id, input) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const c of store.campuses) {
        const m = c.majors.find((x) => x.id === id);
        if (m) {
          if (input.name !== undefined) m.name = input.name;
          if (input.faculty !== undefined) m.faculty = input.faculty;
          if (input.field !== undefined) m.field = input.field;
          if (input.focusSubtest !== undefined) m.focusSubtest = input.focusSubtest;
          saveStore(store);
          return m;
        }
      }
      throw new ApiError(404, "Jurusan tidak ditemukan.");
    },

    async adminDeleteMajor(id) {
      await ctx.wait(ctx.latencyMs);
      const { store } = requireAdmin();
      for (const c of store.campuses) {
        c.majors = c.majors.filter((x) => x.id !== id);
      }
      saveStore(store);
    },

    async adminGetAiStatus() {
      await ctx.wait(ctx.latencyMs);
      requireAdmin();
      return {
        configured: false,
        keyCount: 0,
        model: "mock-mode",
        xrayCacheSize: 0,
      };
    },

    async adminTestAi() {
      await ctx.wait(ctx.latencyMs);
      requireAdmin();
      return {
        ok: false,
        model: "mock-mode",
        latencyMs: ctx.latencyMs,
        error: "Mode mock aktif. Matikan VITE_USE_MOCK untuk menguji Gemini di backend.",
      };
    },
  };
}
