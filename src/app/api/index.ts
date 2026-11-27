import { API } from "@/config";
import { httpApi } from "./http";
import { mockApi } from "./mock";
import { ApiError, type LuminaApi } from "./types";

export { ApiError };
export type { Answers, LuminaApi } from "./types";

let onUnauthorized: ((message: string) => void) | null = null;

/** Dipasang oleh AuthProvider: respons 401 di layar mana pun membawa user ke S1 (FR-1.4). */
export function setUnauthorizedHandler(fn: ((message: string) => void) | null) {
  onUnauthorized = fn;
}

const base: LuminaApi = API.useMock ? mockApi : httpApi;

// Panggilan yang 401-nya bukan berarti "sesi habis".
const SILENT_401 = new Set<keyof LuminaApi>(["login", "adminLogin", "register", "me", "logout"]);

export const api = Object.fromEntries(
  Object.entries(base).map(([name, fn]) => [
    name,
    async (...args: unknown[]) => {
      try {
        return await (fn as (...a: unknown[]) => Promise<unknown>)(...args);
      } catch (e) {
        if (e instanceof ApiError && e.status === 401 && !SILENT_401.has(name as keyof LuminaApi)) {
          onUnauthorized?.(e.message);
        }
        throw e;
      }
    },
  ]),
) as LuminaApi;
