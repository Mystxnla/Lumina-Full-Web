import { prisma } from "./prisma.js";

const TTL_MS = 60_000;

type SubtestsWithChapters = Awaited<ReturnType<typeof querySubtestsWithChapters>>;
type ChaptersWithSubtest = Awaited<ReturnType<typeof queryChaptersWithSubtest>>;

let subtestsCache: { data: SubtestsWithChapters; expiresAt: number } | null = null;
let chaptersCache: { data: ChaptersWithSubtest; expiresAt: number } | null = null;

function querySubtestsWithChapters() {
  return prisma.subtest.findMany({
    orderBy: { orderIndex: "asc" },
    include: { chapters: { orderBy: { orderIndex: "asc" } } },
  });
}

function queryChaptersWithSubtest() {
  return prisma.chapter.findMany({
    orderBy: { orderIndex: "asc" },
    include: { subtest: true },
  });
}

export async function getCachedSubtestsWithChapters(): Promise<SubtestsWithChapters> {
  if (subtestsCache && Date.now() < subtestsCache.expiresAt) {
    return subtestsCache.data;
  }
  const data = await querySubtestsWithChapters();
  subtestsCache = { data, expiresAt: Date.now() + TTL_MS };
  return data;
}

export async function getCachedChaptersWithSubtest(): Promise<ChaptersWithSubtest> {
  if (chaptersCache && Date.now() < chaptersCache.expiresAt) {
    return chaptersCache.data;
  }
  const data = await queryChaptersWithSubtest();
  chaptersCache = { data, expiresAt: Date.now() + TTL_MS };
  return data;
}

export function invalidateCurriculumCache() {
  subtestsCache = null;
  chaptersCache = null;
}
