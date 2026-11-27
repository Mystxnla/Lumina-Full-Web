/**
 * Smoke test end-to-end untuk 17 endpoint API Lumina.
 * Jalankan saat server Express aktif: `npm run server:smoke`
 */
const BASE = process.env.API_BASE || "http://localhost:3000";
let cookieHeader = "";

async function api<T>(method: string, path: string, body?: unknown): Promise<{ status: number; data: T }> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(cookieHeader ? { Cookie: cookieHeader } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const setCookie = res.headers.get("set-cookie");
  if (setCookie) {
    cookieHeader = setCookie.split(";")[0] ?? cookieHeader;
  }

  const data = res.status === 204 ? (undefined as T) : ((await res.json().catch(() => null)) as T);
  return { status: res.status, data };
}

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(`ASSERTION FAILED: ${msg}`);
}

async function run() {
  const email = `smoke-${Date.now()}@lumina.id`;

  const health = await api<{ ok: boolean }>("GET", "/api/health");
  assert(health.status === 200 && health.data.ok, "GET /api/health should be 200");

  const unauth = await api("GET", "/api/auth/me");
  assert(unauth.status === 401, "GET /api/auth/me without session should be 401");

  const reg = await api<{ user: { email: string }; nextRoute: string }>("POST", "/api/auth/register", {
    name: "Smoke Tester",
    email,
    password: "password123",
  });
  assert(reg.status === 200 && reg.data.nextRoute === "/kampus", "Register should return /kampus");
  assert(cookieHeader.includes("lumina.sid="), "Register should set lumina.sid cookie");

  const campuses = await api<{ campuses: { id: string; majors: { id: string }[] }[] }>("GET", "/api/campuses");
  assert(campuses.status === 200 && campuses.data.campuses.length >= 7, "GET /api/campuses should return campuses");

  const saveCampus = await api<{ nextRoute: string }>("POST", "/api/user/campus", {
    campusId: "itb",
    majorId: "itb-if",
  });
  assert(saveCampus.status === 200 && saveCampus.data.nextRoute === "/diagnostik", "Save campus should advance to /diagnostik");

  const diag = await api<{ questions: { id: string; answer: number }[] }>("GET", "/api/diagnostic");
  assert(diag.status === 200 && diag.data.questions.length > 0, "GET /api/diagnostic should return questions");

  const diagAnswers = Object.fromEntries(diag.data.questions.map((q) => [q.id, q.answer]));
  const diagSub = await api<{ items: unknown[] }>("POST", "/api/diagnostic/submit", { answers: diagAnswers });
  assert(diagSub.status === 200 && diagSub.data.items.length > 0, "POST /api/diagnostic/submit should return weakness items");

  const diagRes = await api<{ items: unknown[] }>("GET", "/api/diagnostic/result");
  assert(diagRes.status === 200 && diagRes.data.items.length > 0, "GET /api/diagnostic/result should persist");

  const rec = await api<{ recommendations: unknown[]; source: string }>("POST", "/api/campus/recommend", {
    interests: ["teknologi"],
  });
  assert(rec.status === 200 && rec.data.recommendations.length === 3, "POST /api/campus/recommend should return 3 items");

  const map = await api<{ groups: unknown[]; chaptersTotal: number }>("GET", "/api/map");
  assert(map.status === 200 && map.data.chaptersTotal > 0, "GET /api/map should return chapters");

  const skillTree = await api<{ totalSkills: number }>("GET", "/api/skill-tree");
  assert(skillTree.status === 200 && skillTree.data.totalSkills > 0, "GET /api/skill-tree should work");

  const chapter = await api<{ id: string }>("GET", "/api/chapters/pu-1");
  assert(chapter.status === 200 && chapter.data.id === "pu-1", "GET /api/chapters/pu-1 should work");

  const qBelajar = await api<{ questions: { id: string; answer: number }[] }>(
    "GET",
    "/api/chapters/pu-1/questions?stage=belajar",
  );
  assert(qBelajar.status === 200 && qBelajar.data.questions.length > 0, "GET warmup questions should work");

  const submitBelajar = await api<{ xpGained: number }>("POST", "/api/chapters/pu-1/stage/submit", {
    stage: "belajar",
    answers: Object.fromEntries(qBelajar.data.questions.map((q) => [q.id, q.answer])),
  });
  assert(submitBelajar.status === 200 && submitBelajar.data.xpGained === 20, "Submit belajar should award 20 XP");

  const logbook = await api<{ entries: unknown[] }>("GET", "/api/logbook");
  assert(logbook.status === 200 && logbook.data.entries.length === 1, "GET /api/logbook should record pu-1");

  const xray = await api<{ misconception: string; explanation: string }>("POST", "/api/xray", {
    questionId: qBelajar.data.questions[0]!.id,
    chosen: (qBelajar.data.questions[0]!.answer + 1) % 4,
  });
  assert(xray.status === 200 && Boolean(xray.data.explanation), "POST /api/xray should return explanation");

  const logout = await api("POST", "/api/auth/logout");
  assert(logout.status === 204, "POST /api/auth/logout should return 204");

  const afterLogout = await api("GET", "/api/auth/me");
  assert(afterLogout.status === 401, "GET /api/auth/me after logout should be 401");

  console.log("ALL SMOKE TESTS PASSED!");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
