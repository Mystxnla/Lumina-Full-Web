import { GoogleGenAI } from "@google/genai";
import type { Campus, Major, Question, Subtest } from "@prisma/client";
import { z } from "zod";

const INTEREST_LABELS: Record<string, string> = {
  teknologi: "teknologi dan komputer",
  kesehatan: "kesehatan dan sains hayati",
  sosial: "sosial, hukum, dan politik",
  komunikasi: "komunikasi dan media",
  bisnis: "bisnis dan pertanian",
  desain: "desain dan rekayasa",
};

const xraySchema = z.object({
  misconception: z.string().min(5).max(300),
  explanation: z.string().min(10).max(1000),
});

const recommendSchema = z.object({
  recommendations: z
    .array(
      z.object({
        campusId: z.string(),
        majorId: z.string(),
        fit: z.enum(["sangat_cocok", "cocok"]),
        reason: z.string().min(10).max(400),
      }),
    )
    .length(3),
});

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function getModelName() {
  return process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash";
}

function extractJson(text: string): unknown {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned);
}

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("AI request timed out")), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function generateXRay(question: Question, chosen: number) {
  const chosenText = question.options[chosen] ?? "";
  const answerText = question.options[question.answer] ?? "";

  const fallback = {
    misconception: question.misconception || "Langkah penyelesaian belum tepat.",
    explanation: `Kamu memilih "${chosenText}", sedangkan jawaban yang tepat "${answerText}". ${question.explanation}`,
  };

  const ai = getGeminiClient();
  if (!ai) return fallback;

  try {
    const prompt = [
      "Kamu adalah tutor UTBK/SNBT bernama Lumina yang ramah untuk siswa SMA Indonesia.",
      "Analisis kesalahan siswa pada soal berikut dan balas HANYA JSON valid dengan format:",
      '{ "misconception": "1 kalimat singkat letak miskonsepsi siswa", "explanation": "2-3 kalimat penjelasan jelas mengapa pilihan siswa kurang tepat dan cara benar mengerjakannya" }',
      "",
      `Submateri: ${question.submateri}`,
      `Soal: ${question.prompt}`,
      `Pilihan siswa: ${chosenText}`,
      `Jawaban benar: ${answerText}`,
      `Pembahasan referensi: ${question.explanation}`,
    ].join("\n");

    const response = await withTimeout(
      ai.models.generateContent({
        model: getModelName(),
        contents: prompt,
        config: { responseMimeType: "application/json" },
      }),
      8500,
    );

    const parsed = xraySchema.parse(extractJson(response.text ?? ""));
    return parsed;
  } catch (err) {
    console.warn("[AI X-Ray fallback]", err instanceof Error ? err.message : err);
    return fallback;
  }
}

export type WeaknessItem = { submateri: string; subtest: string; percent: number };
export type CampusWithMajors = Campus & { majors: Major[] };

export function computeFallbackRecommendations(
  weakness: WeaknessItem[],
  interests: string[],
  campuses: CampusWithMajors[],
  subtests: Subtest[],
  chapterSubtestBySubmateri: Map<string, string>,
) {
  const activeIds = ["pu", "pbm", "pk", "pm"] as const;
  type SubId = (typeof activeIds)[number];

  const avg = (id: SubId) => {
    const items = weakness.filter((w) => chapterSubtestBySubmateri.get(w.submateri) === id);
    return items.length ? Math.round(items.reduce((s, w) => s + w.percent, 0) / items.length) : 0;
  };

  const scores: Record<SubId, number> = {
    pu: avg("pu"),
    pbm: avg("pbm"),
    pk: avg("pk"),
    pm: avg("pm"),
  };
  const strongest = activeIds.reduce((a, b) => (scores[a] >= scores[b] ? a : b));

  const candidates = campuses
    .flatMap((c) =>
      c.majors.map((m) => {
        const focus = (activeIds.includes(m.focusSubtest as SubId) ? m.focusSubtest : "pu") as SubId;
        const score =
          (interests.includes(m.field) ? 3 : 0) +
          (focus === strongest ? 2 : 0) +
          scores[focus] / 100;
        return { c, m, focus, score };
      }),
    )
    .sort((a, b) => b.score - a.score);

  const picked: typeof candidates = [];
  for (const strict of [true, false]) {
    for (const cand of candidates) {
      if (picked.length === 3) break;
      if (picked.includes(cand) || picked.some((p) => p.c.id === cand.c.id)) continue;
      if (strict && picked.some((p) => p.m.name === cand.m.name)) continue;
      picked.push(cand);
    }
  }

  const subtestName = (id: string) => subtests.find((s) => s.id === id)?.name ?? id;

  return {
    source: "fallback" as const,
    recommendations: picked.map(({ c, m, focus, score }) => ({
      campusId: c.id,
      campusName: c.name,
      city: c.city,
      majorId: m.id,
      majorName: m.name,
      fit: score >= 4 ? ("sangat_cocok" as const) : ("cocok" as const),
      reason: `Dipilih dari kecocokan minat${interests.includes(m.field) ? ` (${INTEREST_LABELS[m.field] ?? m.field})` : ""} dan skor ${subtestName(focus)} (${scores[focus]}%).`,
    })),
  };
}

export async function generateCampusRecommendations(
  weakness: WeaknessItem[],
  interests: string[],
  campuses: CampusWithMajors[],
  subtests: Subtest[],
  chapterSubtestBySubmateri: Map<string, string>,
) {
  const ai = getGeminiClient();
  if (!ai) {
    return computeFallbackRecommendations(
      weakness,
      interests,
      campuses,
      subtests,
      chapterSubtestBySubmateri,
    );
  }

  try {
    const catalog = campuses.flatMap((c) =>
      c.majors.map((m) => ({
        campusId: c.id,
        campusName: c.name,
        city: c.city,
        majorId: m.id,
        majorName: m.name,
        field: m.field,
        focusSubtest: m.focusSubtest,
      })),
    );

    const prompt = [
      "Kamu adalah konselor pendidikan UTBK/SNBT Lumina.",
      "Pilih TEPAT 3 rekomendasi kampus & jurusan dari katalog berikut dengan 3 campusId berbeda.",
      "Balas HANYA JSON valid dengan format:",
      '{ "recommendations": [ { "campusId": "...", "majorId": "...", "fit": "sangat_cocok" | "cocok", "reason": "1-2 kalimat bahasa Indonesia personal yang menyebut minat & hasil diagnostik siswa" } ] }',
      "Jangan mengklaim peluang diterima; bahas tingkat kecocokan saja.",
      "",
      `Minat siswa: ${interests.length ? interests.map((i) => INTEREST_LABELS[i] ?? i).join(", ") : "Belum memilih minat khusus"}`,
      `Hasil diagnostik: ${JSON.stringify(weakness)}`,
      `Katalog kampus & jurusan: ${JSON.stringify(catalog)}`,
    ].join("\n");

    const response = await withTimeout(
      ai.models.generateContent({
        model: getModelName(),
        contents: prompt,
        config: { responseMimeType: "application/json" },
      }),
      10500,
    );

    const parsed = recommendSchema.parse(extractJson(response.text ?? ""));

    // Validasi bahwa setiap campusId & majorId benar-benar ada di database
    const resolved = parsed.recommendations.map((rec) => {
      const campus = campuses.find((c) => c.id === rec.campusId);
      const major = campus?.majors.find((m) => m.id === rec.majorId);
      if (!campus || !major) throw new Error("LLM returned invalid campusId/majorId");
      return {
        campusId: campus.id,
        campusName: campus.name,
        city: campus.city,
        majorId: major.id,
        majorName: major.name,
        fit: rec.fit,
        reason: rec.reason,
      };
    });

    return { source: "ai" as const, recommendations: resolved };
  } catch (err) {
    console.warn("[AI Recommend fallback]", err instanceof Error ? err.message : err);
    return computeFallbackRecommendations(
      weakness,
      interests,
      campuses,
      subtests,
      chapterSubtestBySubmateri,
    );
  }
}
