import { API } from "@/config";
import { ApiError, type LuminaApi } from "./types";

/** Panggilan sungguhan ke backend Express. Semua memakai cookie session. */
async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API.baseUrl}${path}`, {
      method,
      credentials: "include",
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.");
  }
  if (!res.ok) {
    const data = await res.json().catch(() => null);
    throw new ApiError(res.status, data?.message ?? "Terjadi kesalahan di server.");
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

export const httpApi: LuminaApi = {
  login: (email, password) => request("POST", "/api/auth/login", { email, password }),
  // Tambahan di luar tabel PRD: daftar akun baru, backend langsung membuat session.
  register: (name, email, password) =>
    request("POST", "/api/auth/register", { name, email, password }),
  me: () => request("GET", "/api/auth/me"),
  logout: () => request("POST", "/api/auth/logout"),
  getCampuses: () => request("GET", "/api/campuses"),
  saveCampus: (campusId, majorId) => request("POST", "/api/user/campus", { campusId, majorId }),
  skipCampus: () => request("POST", "/api/user/campus/skip"),
  recommendCampus: (interests) => request("POST", "/api/campus/recommend", { interests }),
  getDiagnostic: () => request("GET", "/api/diagnostic"),
  submitDiagnostic: (answers) => request("POST", "/api/diagnostic/submit", { answers }),
  // Tambahan di luar tabel PRD: agar layar S4 dan S11 tetap terisi saat halaman di-refresh.
  getWeakness: () => request("GET", "/api/diagnostic/result"),
  getMap: () => request("GET", "/api/map"),
  getSkillTree: () => request("GET", "/api/skill-tree"),
  getLogbook: () => request("GET", "/api/logbook"),
  getChapter: (id) => request("GET", `/api/chapters/${id}`),
  getQuestions: (id, stage) => request("GET", `/api/chapters/${id}/questions?stage=${stage}`),
  submitStage: (id, stage, answers) =>
    request("POST", `/api/chapters/${id}/stage/submit`, { stage, answers }),
  xray: (questionId, chosen) => request("POST", "/api/xray", { questionId, chosen }),
  getEnding: () => request("GET", "/api/ending"),
};
