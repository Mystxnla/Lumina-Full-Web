import { API } from "@/config";
import { clearCache, invalidateCache } from "./cache";
import { httpApi } from "./http";
import { ApiError, type LuminaApi } from "./types";

export { ApiError };
export { clearCache, invalidateCache, prefetchCache } from "./cache";
export type { Answers, LuminaApi } from "./types";

let onUnauthorized: ((message: string) => void) | null = null;

/** Dipasang oleh AuthProvider: respons 401 di layar mana pun membawa user ke S1 (FR-1.4). */
export function setUnauthorizedHandler(fn: ((message: string) => void) | null) {
  onUnauthorized = fn;
}

// Lazy-load mockApi hanya jika VITE_USE_MOCK=true agar tidak masuk ke bundle production.
let mockApiPromise: Promise<LuminaApi> | null = null;
function getMockApi(): Promise<LuminaApi> {
  if (!mockApiPromise) {
    mockApiPromise = import("./mock").then((m) => m.mockApi);
  }
  return mockApiPromise;
}

// Panggilan yang 401-nya bukan berarti "sesi habis".
const SILENT_401 = new Set<keyof LuminaApi>(["login", "adminLogin", "register", "me", "logout"]);

// Mutasi yang harus mengosongkan atau menyegarkan cache tertentu setelah sukses.
const FULL_CLEAR_METHODS = new Set<keyof LuminaApi>([
  "login",
  "adminLogin",
  "register",
  "logout",
]);

const INVALIDATE_MAP: Partial<Record<keyof LuminaApi, string[]>> = {
  saveCampus: ["map", "ending"],
  skipCampus: ["map", "ending"],
  submitDiagnostic: ["weakness", "map", "skill-tree", "logbook"],
  submitStage: ["map", "skill-tree", "logbook", "ending", "chapter:", "questions:"],
  adminUpdateUserRole: ["admin:"],
  adminResetUserProgress: ["admin:", "map", "skill-tree", "logbook", "weakness", "chapter:"],
  adminDeleteUser: ["admin:"],
  adminCreateSubtest: ["admin:", "map", "skill-tree"],
  adminUpdateSubtest: ["admin:", "map", "skill-tree"],
  adminDeleteSubtest: ["admin:", "map", "skill-tree"],
  adminCreateChapter: ["admin:", "map", "skill-tree", "logbook"],
  adminUpdateChapter: ["admin:", "map", "skill-tree", "logbook", "chapter:"],
  adminDeleteChapter: ["admin:", "map", "skill-tree", "logbook", "chapter:"],
  adminCreateMaterial: ["admin:", "chapter:"],
  adminUpdateMaterial: ["admin:", "chapter:"],
  adminDeleteMaterial: ["admin:", "chapter:"],
  adminCreateQuestion: ["admin:", "questions:"],
  adminUpdateQuestion: ["admin:", "questions:"],
  adminDeleteQuestion: ["admin:", "questions:"],
  adminCreateCampus: ["admin:", "campuses"],
  adminUpdateCampus: ["admin:", "campuses"],
  adminDeleteCampus: ["admin:", "campuses"],
  adminCreateMajor: ["admin:", "campuses"],
  adminUpdateMajor: ["admin:", "campuses"],
  adminDeleteMajor: ["admin:", "campuses"],
};

const API_KEYS = Object.keys(httpApi) as (keyof LuminaApi)[];

export const api = Object.fromEntries(
  API_KEYS.map((name) => [
    name,
    async (...args: unknown[]) => {
      try {
        const target = API.useMock ? await getMockApi() : httpApi;
        const fn = target[name] as (...a: unknown[]) => Promise<unknown>;
        const result = await fn(...args);

        if (FULL_CLEAR_METHODS.has(name)) {
          clearCache();
        } else {
          const prefixes = INVALIDATE_MAP[name];
          if (prefixes) invalidateCache(prefixes);
        }

        return result;
      } catch (e) {
        if (e instanceof ApiError && e.status === 401 && !SILENT_401.has(name)) {
          clearCache();
          onUnauthorized?.(e.message);
        }
        throw e;
      }
    },
  ]),
) as LuminaApi;
