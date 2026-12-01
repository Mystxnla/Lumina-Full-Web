import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  FourStar,
  IconCheck,
  IconClose,
  IconLock,
  ProgressBar,
  StarRating,
} from "@/lumina-ui";
import { api } from "../api";
import { fetchWithCache, getCached } from "../api/cache";
import { Hint } from "../components/Hint";
import { JourneyMapBoard, type SubtestDiagnosticMeta } from "../components/JourneyMapBoard";
import { campusBannerOf } from "../components/PixelSprites";
import { ScreenError, ScreenLoading, Skeleton } from "../components/ScreenState";
import {
  CampusCrestSticker,
  ConstellationVertex,
  journeyRank,
} from "../components/StorybookWidgets";
import { WEAK_THRESHOLD } from "../components/WeaknessChart";
import { useApi } from "../hooks";
import type { ChapterDetail, MapChapter, MapResponse, MapSubtestGroup, StageKey } from "../types";

const STAGE_NAME: Record<StageKey, string> = {
  belajar: "1. Belajar",
  latsol: "2. Latsol",
  review: "3. Review",
};

// ─── Strip Header Kampus dengan Ilustrasi 16-bit Pixel Sunset Castle ─────────
function CampusStrip({
  data,
  xpPct,
  stars,
  maxStars,
}: {
  data: MapResponse;
  xpPct: number;
  stars: number;
  maxStars: number;
}) {
  const rank = journeyRank(xpPct);
  return (
    <section
      data-tour="campus-bar"
      aria-label="Ringkasan target kampus"
      className="relative overflow-hidden border-b border-white/10 bg-[#111834]"
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={campusBannerOf(data.campusName)}
          onError={(e) => {
            if (!e.currentTarget.src.endsWith("/images/pixel-banner.jpg")) {
              e.currentTarget.src = "/images/pixel-banner.jpg";
            }
          }}
          alt=""
          decoding="async"
          className="h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111834]/95 via-[#111834]/72 to-[#111834]/20" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#111834] to-transparent" />
      </div>

      <div className="relative mx-auto flex max-w-[1380px] flex-col gap-5 px-4 py-6 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-4">
          <CampusCrestSticker campusName={data.campusName || "PTN"} />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#ffd780]/15 px-2.5 py-0.5 text-xs font-bold text-[#ffd780] ring-1 ring-[#ffd780]/35">
                {rank.label}
              </span>
              <span className="text-xs text-[#fff1c4]/85 tabular-nums">
                {data.chaptersDone}/{data.chaptersTotal} bab · {stars}/{maxStars} bintang
              </span>
            </div>
            <h1 className="mt-1 truncate text-xl leading-tight text-paper sm:text-2xl">
              {data.campusName || "Kampus tujuan"}
            </h1>
            {data.majorName && (
              <p className="truncate text-sm text-[#e3eefb]/85">{data.majorName}</p>
            )}
          </div>
        </div>

        <div className="w-full max-w-sm rounded-2xl bg-[#141b3d]/80 p-4 ring-1 ring-white/15 backdrop-blur-sm lg:w-80">
          <ProgressBar
            label="Bar kampus"
            value={data.campusXp}
            max={data.campusXpTarget}
            tone="gold"
            dark
          />
          <p className="mt-1.5 text-right text-xs text-[#ffd780]/85 tabular-nums">
            {rank.nextHint}
          </p>
        </div>
      </div>
    </section>
  );
}

// ─── Kartu Materi (Bab) bergaya 16-bit RPG Pixel ─────────────────────────────
function ExpandableChapterCard({
  chapter,
  index,
  isNext,
  weakMap,
  expanded,
  onToggle,
  onNavigate,
}: {
  chapter: MapChapter;
  index: number;
  isNext: boolean;
  weakMap: Record<string, number>;
  expanded: boolean;
  onToggle: () => void;
  onNavigate: (path: string) => void;
}) {
  const [detail, setDetail] = useState<ChapterDetail | null>(
    () => getCached<ChapterDetail>(`chapter:${chapter.id}`)?.data ?? null,
  );
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    if (!expanded || detail) return;
    let cancelled = false;
    setLoadingDetail(true);
    fetchWithCache(`chapter:${chapter.id}`, () => api.getChapter(chapter.id))
      .then((res) => {
        if (!cancelled) setDetail(res);
      })
      .catch(() => {
        /* fallback tampilkan daftar submateri dari chapter */
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });
    return () => {
      cancelled = true;
    };
  }, [expanded, detail, chapter.id]);

  const done = chapter.status === "done";
  const vertexStatus = done ? "done" : isNext ? "next" : "upcoming";
  const weakScores = chapter.submateri
    .map((s) => weakMap[s])
    .filter((v): v is number => v !== undefined && v < WEAK_THRESHOLD);
  const hasWeak = !done && weakScores.length > 0;

  return (
    <li
      className={`overflow-hidden rounded-2xl transition-colors duration-150 ${
        expanded
          ? "bg-white ring-2 ring-gold-deep shadow-sm"
          : isNext
            ? "bg-[#faf7f0] ring-1 ring-gold-deep/60"
            : "bg-paper-2/80 ring-1 ring-paper-line"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3.5 p-4 text-left hover:bg-white/70 sm:p-5"
      >
        <ConstellationVertex status={vertexStatus} index={index} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-display text-base leading-snug text-slate sm:text-lg">
              {chapter.title}
            </h3>
            {hasWeak && (
              <span className="rounded-md bg-ruby-soft px-2 py-0.5 text-xs font-bold text-ruby tabular-nums">
                Prioritas diagnostik · {Math.min(...weakScores)}%
              </span>
            )}
            {!hasWeak && isNext && (
              <span className="rounded-md bg-gold-soft px-2 py-0.5 text-xs font-bold text-[#8a5320] ring-1 ring-gold-deep/25">
                Disarankan
              </span>
            )}
            {done && (
              <span className="rounded-md bg-teal-100 px-2 py-0.5 text-xs font-bold text-teal-800">
                Selesai
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-mute tabular-nums">
            {chapter.submateri.length} submateri · {chapter.xp}/{chapter.xpMax} XP
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          {done && (
            <div className="hidden sm:block">
              <StarRating value={chapter.stars} size="sm" />
            </div>
          )}
          <span className="rounded-lg bg-paper-2 px-2.5 py-1 text-xs font-bold text-slate ring-1 ring-paper-line">
            {expanded ? "Tutup ▲" : "Submateri ▼"}
          </span>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-paper-line bg-[#faf7f0] px-4 pt-4 pb-5 sm:px-5">
          <p className="text-xs font-bold text-slate-mute">Daftar submateri di bab ini</p>

          {loadingDetail && (
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          )}

          {!loadingDetail && detail && detail.materials.length > 0 && (
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {detail.materials.map((m, idx) => {
                const diagPct = weakMap[m.submateri];
                const isWeak = diagPct !== undefined && diagPct < WEAK_THRESHOLD;
                return (
                  <div
                    key={m.submateri}
                    className={`rounded-xl bg-white p-3.5 ring-1 ${
                      isWeak ? "ring-ruby/45" : "ring-paper-line"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <span className="grid size-5 shrink-0 place-items-center rounded-md bg-gold-soft font-display text-[11px] text-[#8a5320] tabular-nums">
                          {idx + 1}
                        </span>
                        <p className="truncate font-display text-sm text-slate">{m.submateri}</p>
                      </div>
                      {diagPct !== undefined && (
                        <span
                          className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${
                            isWeak
                              ? "bg-ruby-soft text-ruby"
                              : diagPct < 80
                                ? "bg-gold-soft text-[#8a5320]"
                                : "bg-teal-100 text-teal-800"
                          }`}
                        >
                          Diagnostik {diagPct}%
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-soft">{m.rule}</p>
                    <p className="mt-2 rounded-lg bg-ruby-soft/65 px-2.5 py-1.5 text-[11px] leading-snug text-ruby">
                      <strong>Jebakan:</strong> {m.trap}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {!loadingDetail && (!detail || detail.materials.length === 0) && (
            <ul className="mt-2.5 flex flex-wrap gap-2">
              {chapter.submateri.map((s) => (
                <li
                  key={s}
                  className="rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-slate ring-1 ring-paper-line"
                >
                  {s}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-paper-line pt-4">
            <div className="flex flex-wrap gap-2">
              {(detail?.stages ?? []).map((st) => {
                const locked = st.status === "locked";
                const stDone = st.status === "done";
                return (
                  <button
                    key={st.key}
                    type="button"
                    disabled={locked}
                    onClick={() => onNavigate(`/bab/${chapter.id}/${st.key}`)}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors ${
                      locked
                        ? "cursor-not-allowed bg-paper-2 text-slate-mute/70 ring-1 ring-paper-line"
                        : stDone
                          ? "bg-teal-100 text-teal-800 ring-1 ring-teal-600/30 hover:bg-teal-600 hover:text-white"
                          : "bg-[#141b3d] text-[#ffd780] hover:bg-[#1f2b5c]"
                    }`}
                  >
                    {stDone && <IconCheck className="size-3.5" />}
                    {locked && <IconLock className="size-3" />}
                    <span>{STAGE_NAME[st.key]}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onNavigate(`/bab/${chapter.id}`)}
              className="px-btn-teal inline-flex h-10 items-center px-4 font-display text-xs"
            >
              Buka halaman bab →
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

// ─── Dialog Detail Subtes bergaya JRPG Window ────────────────────────────────
function SubtestDetailModal({
  group,
  nextId,
  weakMap,
  onClose,
  onNavigate,
}: {
  group: MapSubtestGroup | null;
  nextId: string | null;
  weakMap: Record<string, number>;
  onClose: () => void;
  onNavigate: (path: string) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  const sortedChapters = useMemo(() => {
    if (!group) return [];
    return [...group.chapters].sort((a, b) => {
      const aWeak =
        a.status !== "done" && a.submateri.some((s) => (weakMap[s] ?? 100) < WEAK_THRESHOLD);
      const bWeak =
        b.status !== "done" && b.submateri.some((s) => (weakMap[s] ?? 100) < WEAK_THRESHOLD);
      if (aWeak !== bWeak) return aWeak ? -1 : 1;
      return 0;
    });
  }, [group, weakMap]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (group && !el.open) {
      el.showModal();
      const target =
        sortedChapters.find((c) => c.id === nextId)?.id ?? sortedChapters[0]?.id ?? null;
      setExpandedChapterId(target);
    }
    if (!group && el.open) el.close();
  }, [group, nextId, sortedChapters]);

  const pct = group?.total ? Math.round((group.done / group.total) * 100) : 0;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="subtest-modal-title"
      className="m-auto max-h-[88svh] w-[min(94vw,760px)] overflow-y-auto bg-transparent p-0 text-slate backdrop:bg-[#090e26]/80"
    >
      {group && (
        <div className="px-box-paper p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4 border-b-2 border-[#d8c9a3] pb-4">
            <div className="flex min-w-0 items-center gap-3">
              <FourStar size={20} className="shrink-0 text-gold-deep" />
              <div className="min-w-0">
                <h2
                  id="subtest-modal-title"
                  className="font-display text-xl leading-tight text-slate sm:text-2xl"
                >
                  {group.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-mute tabular-nums">
                  {group.done} dari {group.total} bab selesai ({pct}%) · Klik bab untuk melihat
                  submateri
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Tutup detail subtes"
              onClick={onClose}
              className="grid size-10 shrink-0 place-items-center rounded-full bg-paper-2 text-slate ring-1 ring-paper-line transition-colors hover:bg-white"
            >
              <IconClose className="size-5" />
            </button>
          </div>

          <ol className="mt-5 space-y-3">
            {sortedChapters.map((c, i) => (
              <ExpandableChapterCard
                key={c.id}
                chapter={c}
                index={i}
                isNext={c.id === nextId}
                weakMap={weakMap}
                expanded={expandedChapterId === c.id}
                onToggle={() =>
                  setExpandedChapterId((prev) => (prev === c.id ? null : c.id))
                }
                onNavigate={(path) => {
                  onClose();
                  onNavigate(path);
                }}
              />
            ))}
          </ol>
        </div>
      )}
    </dialog>
  );
}

// ─── Layar utama ──────────────────────────────────────────────────────────────
export function MapScreen() {
  const { data, error, loading, reload } = useApi(() => api.getMap(), [], { cacheKey: "map" });
  const weakness = useApi(() => api.getWeakness(), [], { cacheKey: "weakness" });
  const navigate = useNavigate();
  const [openedGroup, setOpenedGroup] = useState<MapSubtestGroup | null>(null);

  const { weakMap, diagnosticBySubtest } = useMemo(() => {
    const wm: Record<string, number> = {};
    const grouped: Record<string, number[]> = {};
    for (const item of weakness.data?.items ?? []) {
      wm[item.submateri] = item.percent;
      (grouped[item.subtest] ??= []).push(item.percent);
    }
    const bySub: Record<string, SubtestDiagnosticMeta> = {};
    for (const [subtest, scores] of Object.entries(grouped)) {
      const avg = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      bySub[subtest] = {
        weakCount: scores.filter((s) => s < WEAK_THRESHOLD).length,
        avgPercent: avg,
      };
    }
    return { weakMap: wm, diagnosticBySubtest: bySub };
  }, [weakness.data]);

  const groups = data?.groups ?? [];
  const active = groups.filter((g) => g.implemented && g.chapters.length > 0);
  const chapters = active.flatMap((g) => g.chapters);

  const recommendedChapter = useMemo(() => {
    const unfinished = chapters.filter((c) => c.status !== "done");
    if (unfinished.length === 0) return null;
    const scoreOf = (c: MapChapter) => {
      const vals = c.submateri.map((s) => weakMap[s]).filter((v): v is number => v !== undefined);
      return vals.length > 0 ? Math.min(...vals) : 100;
    };
    return [...unfinished].sort((a, b) => scoreOf(a) - scoreOf(b))[0] ?? null;
  }, [chapters, weakMap]);

  const priorityGroupId = recommendedChapter?.subtestId ?? null;
  const stars = chapters.reduce((sum, c) => sum + c.stars, 0);
  const xpPct = data?.campusXpTarget
    ? Math.round((data.campusXp / data.campusXpTarget) * 100)
    : 0;

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      {loading && <ScreenLoading label="Membuka peta" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}

      {data && (
        <>
          <CampusStrip
            data={data}
            xpPct={xpPct}
            stars={stars}
            maxStars={chapters.length * 3}
          />

          <div className="mx-auto max-w-[1380px] space-y-5 px-4 py-6 sm:px-6 lg:py-8">
            <JourneyMapBoard
              groups={groups}
              priorityGroupId={priorityGroupId}
              diagnosticBySubtest={diagnosticBySubtest}
              campusName={data.campusName}
              allDone={data.allDone}
              xpPct={xpPct}
              nextLabel={recommendedChapter ? `Disarankan: ${recommendedChapter.title}` : null}
              onSelectGroup={(g) => g.implemented && setOpenedGroup(g)}
              onStartNext={() => recommendedChapter && navigate(`/bab/${recommendedChapter.id}`)}
              onOpenTryout={() => navigate("/tryout")}
              onOpenEnding={() => navigate("/ending")}
            />

            <Hint hintKey="map-bar">
              Kamu bebas memilih <strong>wilayah subtes mana saja</strong> terlebih dahulu. Pin{" "}
              <strong>Prioritas diagnostik</strong> menandai materi terlemahmu dari tes diagnostik.
            </Hint>
          </div>

          <SubtestDetailModal
            group={openedGroup}
            nextId={recommendedChapter?.id ?? null}
            weakMap={weakMap}
            onClose={() => setOpenedGroup(null)}
            onNavigate={(path) => navigate(path)}
          />
        </>
      )}
    </div>
  );
}
