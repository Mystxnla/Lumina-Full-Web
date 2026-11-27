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
  adminLogin: (email, password) => request("POST", "/api/auth/admin/login", { email, password }),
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
  chat: (message, history = []) => request("POST", "/api/chat", { message, history }),

  // Admin Panel APIs
  adminGetOverview: () => request("GET", "/api/admin/overview"),
  adminListUsers: (params) => {
    const qs = new URLSearchParams();
    if (params?.q) qs.set("q", params.q);
    if (params?.role) qs.set("role", params.role);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request("GET", `/api/admin/users${suffix}`);
  },
  adminGetUser: (id) => request("GET", `/api/admin/users/${id}`),
  adminUpdateUserRole: (id, role) => request("PATCH", `/api/admin/users/${id}/role`, { role }),
  adminResetUserProgress: (id) => request("POST", `/api/admin/users/${id}/reset-progress`),
  adminDeleteUser: (id) => request("DELETE", `/api/admin/users/${id}`),

  adminGetCurriculum: () => request("GET", "/api/admin/curriculum"),
  adminCreateSubtest: (input) => request("POST", "/api/admin/subtests", input),
  adminUpdateSubtest: (id, input) => request("PATCH", `/api/admin/subtests/${id}`, input),
  adminDeleteSubtest: (id) => request("DELETE", `/api/admin/subtests/${id}`),

  adminCreateChapter: (input) => request("POST", "/api/admin/chapters", input),
  adminUpdateChapter: (id, input) => request("PATCH", `/api/admin/chapters/${id}`, input),
  adminDeleteChapter: (id) => request("DELETE", `/api/admin/chapters/${id}`),

  adminListMaterials: (chapterId) => request("GET", `/api/admin/chapters/${chapterId}/materials`),
  adminCreateMaterial: (chapterId, input) =>
    request("POST", `/api/admin/chapters/${chapterId}/materials`, input),
  adminUpdateMaterial: (id, input) => request("PATCH", `/api/admin/materials/${id}`, input),
  adminDeleteMaterial: (id) => request("DELETE", `/api/admin/materials/${id}`),

  adminListQuestions: (params) => {
    const qs = new URLSearchParams();
    if (params?.kind) qs.set("kind", params.kind);
    if (params?.chapterId) qs.set("chapterId", params.chapterId);
    if (params?.q) qs.set("q", params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request("GET", `/api/admin/questions${suffix}`);
  },
  adminCreateQuestion: (input) => request("POST", "/api/admin/questions", input),
  adminUpdateQuestion: (id, input) => request("PATCH", `/api/admin/questions/${id}`, input),
  adminDeleteQuestion: (id) => request("DELETE", `/api/admin/questions/${id}`),

  adminListCampuses: () => request("GET", "/api/admin/campuses"),
  adminCreateCampus: (input) => request("POST", "/api/admin/campuses", input),
  adminUpdateCampus: (id, input) => request("PATCH", `/api/admin/campuses/${id}`, input),
  adminDeleteCampus: (id) => request("DELETE", `/api/admin/campuses/${id}`),

  adminCreateMajor: (input) => request("POST", "/api/admin/majors", input),
  adminUpdateMajor: (id, input) => request("PATCH", `/api/admin/majors/${id}`, input),
  adminDeleteMajor: (id) => request("DELETE", `/api/admin/majors/${id}`),

  adminGetAiStatus: () => request("GET", "/api/admin/ai/status"),
  adminTestAi: () => request("POST", "/api/admin/ai/test"),
};
