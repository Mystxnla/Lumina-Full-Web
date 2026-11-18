import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Badge,
  Button,
  Castle,
  Dialog,
  FourStar,
  GoldStar,
  IslandArt,
  Notice,
  ProgressBar,
  StarDust,
  StarRating,
} from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { MapChapter, MapSubtestGroup } from "../types";

// ─── Palet warna per subtes ──────────────────────────────────────────────────
const SUBTEST_PALETTE: Record<
  string,
  { sky: [string, string]; islandTone: "done" | "active" | "locked" | "soon"; accent: string }
> = {
  pu:  { sky: ["#0a1545", "#2a5fad"], islandTone: "active",  accent: "#ffd780" },
  pbm: { sky: ["#0d2440", "#1a6b6b"], islandTone: "done",    accent: "#5fc9c2" },
  pk:  { sky: ["#1a0d40", "#5b2da0"], islandTone: "active",   accent: "#a58ad8" },
  pm:  { sky: ["#0d1f40", "#1a568a"], islandTone: "active",  accent: "#7ea6e6" },
};

function paletteOf(id: string) {
  return (
    SUBTEST_PALETTE[id] ?? {
      sky: ["#101828", "#1f3050"] as [string, string],
      islandTone: "locked" as const,
      accent: "#d8c9a3",
    }
  );
}

// ─── Komponen sky SVG mini ───────────────────────────────────────────────────
function MiniSky({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const pal = paletteOf(id);
  return (
    <svg
      viewBox="0 0 320 180"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={pal.sky[0]} />
          <stop offset="1" stopColor={pal.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#sky-${id})`} />
      <StarDust width={320} height={180} count={35} seed={id.charCodeAt(0)} />
    </svg>
  );
}

// ─── Level 1: satu kartu subtes (pulau besar) ────────────────────────────────
function SubtestIslandCard({
  group,
  onClick,
}: {
  group: MapSubtestGroup;
  onClick: () => void;
}) {
  const pal = paletteOf(group.id);
  const done = group.done === group.total && group.total > 0;
  const tone = done ? "done" : group.implemented ? "active" : "soon";
  const pct = group.total ? Math.round((group.done / group.total) * 100) : 0;

  return (
    <button
      type="button"
      onClick={group.implemented ? onClick : undefined}
      disabled={!group.implemented}
      aria-label={`${group.name}, ${group.implemented ? `${pct}% selesai` : "segera hadir"}`}
      className="group relative flex w-full flex-col items-center overflow-hidden rounded-3xl ring-1 ring-white/10 transition duration-300 enabled:hover:-translate-y-1 enabled:hover:shadow-[0_16px_40px_rgba(0,0,0,0.5)] disabled:cursor-default"
    >
      {/* Sky background */}
      <div className="relative h-44 w-full sm:h-52">
        <MiniSky id={group.id} />
        {/* Cahaya di bawah bintang */}
        <div
          className="absolute left-1/2 top-6 h-16 w-28 -translate-x-1/2 rounded-full blur-2xl"
          style={{ background: `${pal.accent}55` }}
          aria-hidden="true"
        />
        {/* Pulau */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
          <div className="relative">
            {tone === "active" && (
              <span
                className="absolute inset-x-3 top-2 h-10 rounded-full blur-lg anim-pulse-ring"
                style={{ background: `${pal.accent}88` }}
                aria-hidden="true"
              />
            )}
            <IslandArt tone={tone} className="relative w-32 drop-shadow-[0_12px_18px_rgba(0,0,0,0.6)]" />
          </div>
        </div>
        {/* Bintang jika semua bab selesai */}
        {done && (
          <div className="absolute right-4 top-4" aria-hidden="true">
            <svg viewBox="-20 -20 40 40" width="32" height="32">
              <GoldStar x={0} y={0} size={18} ring={false} />
            </svg>
          </div>
        )}
        {/* Badge "Segera hadir" */}
        {!group.implemented && (
          <div className="absolute inset-0 grid place-items-center">
            <span className="rounded-full bg-night-950/80 px-3 py-1 text-[11px] font-bold text-paper/70 ring-1 ring-white/15">
              Segera hadir
            </span>
          </div>
        )}
      </div>

      {/* Footer info */}
      <div
        className="relative w-full border-t border-white/10 px-4 py-3 text-left"
        style={{
          background: `linear-gradient(to right, ${pal.sky[0]}cc, ${pal.sky[1]}cc)`,
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="block font-display text-[13px] leading-tight text-paper">
              {group.name}
            </span>
            <span className="block text-[11px] font-bold text-sky-100/60">
              {group.implemented
                ? `${group.done}/${group.total} bab`
                : "Belum tersedia"}
            </span>
          </div>
          <span
            className="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold"
            style={{ background: `${pal.accent}33`, color: pal.accent }}
          >
            {group.short}
          </span>
        </div>
        {group.implemented && group.total > 0 && (
          <div
            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10"
            role="progressbar"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progres ${group.name}`}
          >
            <div
              className="h-full rounded-full transition-[width] duration-500"
              style={{ width: `${pct}%`, background: pal.accent }}
            />
          </div>
        )}
      </div>
    </button>
  );
}

// ─── Level 2: detail pulau per bab ───────────────────────────────────────────
function SubIslandButton({
  chapter,
  onClick,
}: {
  chapter: MapChapter;
  onClick: () => void;
}) {
  const done = chapter.status === "done";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${chapter.title}, ${done ? "Selesai" : "Bisa dikerjakan"}${done ? `, ${chapter.stars} dari 3 bintang` : ""}`}
      className="group flex flex-col items-center text-center transition duration-300 hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      <span className="relative block">
        {!done && (
          <span
            className="absolute inset-x-2 top-2 h-8 rounded-full bg-sky-300/30 blur-md anim-pulse-ring"
            aria-hidden="true"
          />
        )}
        <IslandArt
          tone={done ? "done" : "active"}
          className="relative w-24 drop-shadow-[0_10px_14px_rgba(0,0,0,0.6)] transition duration-300 group-hover:scale-110 sm:w-28"
        />
        {done && (
          <span className="absolute inset-x-0 top-[14%] grid place-items-center" aria-hidden="true">
            <span className="grid size-9 place-items-center rounded-full bg-paper text-teal-600 shadow ring-2 ring-teal-400">
              <FourStar size={14} />
            </span>
          </span>
        )}
        {!done && (
          <span className="absolute inset-x-0 top-[14%] grid place-items-center" aria-hidden="true">
            <span className="grid size-10 place-items-center rounded-full bg-slate text-gold shadow-lg ring-2 ring-gold">
              <FourStar size={16} className="anim-twinkle" />
            </span>
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 text-[13px] font-bold leading-tight text-paper drop-shadow">
        {chapter.title}
      </span>
      <span className={`text-[11px] font-bold ${done ? "text-gold" : "text-sky-100/70"}`}>
        {done ? <StarRating value={chapter.stars} size="sm" /> : "Bisa dikerjakan"}
      </span>
    </button>
  );
}

function SubtestDetailView({
  group,
  onSelectChapter,
  onBack,
}: {
  group: MapSubtestGroup;
  onSelectChapter: (c: MapChapter) => void;
  onBack: () => void;
}) {
  const pal = paletteOf(group.id);
  return (
    <div
      className="relative flex min-h-[calc(100svh-var(--shell-top,0px))] flex-col overflow-hidden"
      style={{
        background: `linear-gradient(to bottom, ${pal.sky[0]}, ${pal.sky[1]} 55%, ${pal.sky[0]})`,
      }}
    >
      {/* Sky decoration */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-30"
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <StarDust width={400} height={600} count={80} seed={group.id.charCodeAt(0) + 3} />
      </svg>

      {/* Header */}
      <header className="relative z-10 flex items-center gap-3 px-4 py-4 sm:px-6">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali ke peta"
          className="grid size-10 place-items-center rounded-full bg-white/10 text-paper ring-1 ring-paper/30 transition hover:bg-white/20"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-5"
            aria-hidden="true"
          >
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
        </button>
        <div>
          <p
            className="text-[11px] font-bold tracking-[0.2em] uppercase"
            style={{ color: pal.accent }}
          >
            {group.short} · {group.done}/{group.total} bab selesai
          </p>
          <h2 className="font-display text-xl leading-tight text-paper">{group.name}</h2>
        </div>
      </header>

      {/* Pulau-pulau bab */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        {group.chapters.length === 0 ? (
          <p className="text-center text-sky-100/60">Belum ada bab yang tersedia.</p>
        ) : (
          <div
            className={`grid gap-x-6 gap-y-10 ${
              group.chapters.length === 1
                ? "grid-cols-1"
                : group.chapters.length === 2
                  ? "grid-cols-2"
                  : group.chapters.length <= 4
                    ? "grid-cols-2 sm:grid-cols-3"
                    : "grid-cols-2 sm:grid-cols-3"
            } mx-auto max-w-xl`}
          >
            {group.chapters.map((c) => (
              <SubIslandButton key={c.id} chapter={c} onClick={() => onSelectChapter(c)} />
            ))}
          </div>
        )}
      </div>

      {/* Kastil kecil di puncak */}
      <div className="pointer-events-none absolute top-0 right-0 opacity-20" aria-hidden="true">
        <svg viewBox="0 0 200 160" width="200" height="160">
          <Castle x={130} y={130} scale={0.7} color={pal.accent} />
        </svg>
      </div>
    </div>
  );
}

// ─── Dialog ringkasan bab ────────────────────────────────────────────────────
function ChapterDialog({
  chapter,
  onClose,
  onOpen,
}: {
  chapter: MapChapter | null;
  onClose: () => void;
  onOpen: () => void;
}) {
  return (
    <Dialog
      open={chapter !== null}
      onClose={onClose}
      title={chapter?.title ?? "Bab"}
      confirmLabel="Buka bab"
      onConfirm={onOpen}
    >
      {chapter && (
        <div className="space-y-4 text-left">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
            {chapter.subtestName}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {chapter.submateri.map((s) => (
              <Badge key={s} tone="gold">
                {s}
              </Badge>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-xl bg-paper-2/70 px-3 py-2.5 ring-1 ring-paper-line">
            <span className="text-sm font-bold text-slate">Bintang Latsol</span>
            <StarRating value={chapter.stars} size="sm" />
          </div>
          <ProgressBar
            label="XP bab ini"
            value={chapter.xp}
            max={chapter.xpMax}
            tone="gold"
            dark
          />
          <p className={`text-xs font-bold ${chapter.status === "done" ? "text-teal-600" : "text-gold-deep"}`}>
            {chapter.status === "done"
              ? "Bab selesai — bebas dikerjakan ulang."
              : "Bisa dikerjakan sekarang."}
          </p>
        </div>
      )}
    </Dialog>
  );
}

// ─── Header utama peta ───────────────────────────────────────────────────────
function MapHeader({
  done,
  total,
  campusXp,
  campusXpTarget,
  campusName,
  majorName,
}: {
  done: number;
  total: number;
  campusXp: number;
  campusXpTarget: number;
  campusName: string;
  majorName: string;
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            Peta perjalanan · {done}/{total} bab
          </p>
          <h1 className="truncate text-xl leading-tight text-paper">
            {campusName || "Kampus belum dipilih"}
          </h1>
          {majorName && (
            <p className="truncate text-sm text-sky-100/70">{majorName}</p>
          )}
        </div>
        <div
          className="shrink-0 rounded-full bg-night-800/70 p-1 ring-1 ring-white/15"
          aria-hidden="true"
        >
          <svg viewBox="-20 -20 40 40" width="36" height="36">
            <GoldStar x={0} y={0} size={16} ring />
          </svg>
        </div>
      </div>
      <ProgressBar
        className="mt-3"
        label="Bar kampus (XP)"
        value={campusXp}
        max={campusXpTarget}
        tone="gold"
        dark
      />
    </header>
  );
}

// ─── Layar utama ─────────────────────────────────────────────────────────────
type View = { kind: "map" } | { kind: "subtest"; group: MapSubtestGroup };

export function MapScreen() {
  const { data, error, loading, reload } = useApi(() => api.getMap());
  const { user } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState<View>({ kind: "map" });
  const [selectedChapter, setSelectedChapter] = useState<MapChapter | null>(null);

  // Animasi zoom
  const [animating, setAnimating] = useState(false);
  const [zoomTarget, setZoomTarget] = useState<{ x: number; y: number } | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  const enterSubtest = (group: MapSubtestGroup, el?: HTMLDivElement) => {
    if (el) {
      const rect = el.getBoundingClientRect();
      setZoomTarget({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
    }
    setAnimating(true);
    setTimeout(() => {
      setView({ kind: "subtest", group });
      setAnimating(false);
      setZoomTarget(null);
    }, 350);
  };

  const exitSubtest = () => {
    setAnimating(true);
    setTimeout(() => {
      setView({ kind: "map" });
      setAnimating(false);
    }, 280);
  };

  // Reset ke peta saat data berubah (misalnya setelah selesai bab)
  useEffect(() => {
    if (view.kind === "subtest" && data) {
      const updated = data.groups.find((g) => g.id === view.group.id);
      if (updated) setView({ kind: "subtest", group: updated });
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const isSubtest = view.kind === "subtest";

  return (
    <div
      className="relative min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper"
      style={{
        transition: animating ? "opacity 0.28s ease, transform 0.28s cubic-bezier(0.4,0,0.2,1)" : undefined,
        opacity: animating ? 0 : 1,
        transformOrigin: zoomTarget
          ? `${zoomTarget.x}px ${zoomTarget.y}px`
          : "center center",
        transform: animating && !isSubtest ? "scale(1.08)" : animating && isSubtest ? "scale(0.94)" : undefined,
      }}
    >
      {/* ── Level 2: dalam subtes ── */}
      {isSubtest && (
        <SubtestDetailView
          group={view.group}
          onSelectChapter={(c) => setSelectedChapter(c)}
          onBack={exitSubtest}
        />
      )}

      {/* ── Level 1: peta utama ── */}
      {!isSubtest && (
        <>
          {data ? (
            <MapHeader
              done={data.chaptersDone}
              total={data.chaptersTotal}
              campusXp={data.campusXp}
              campusXpTarget={data.campusXpTarget}
              campusName={data.campusName}
              majorName={data.majorName}
            />
          ) : (
            <div className="h-[60px]" />
          )}

          {loading && <ScreenLoading label="Membuka peta" dark />}
          {error && (
            <div className="px-4 py-10">
              <ScreenError message={error} onRetry={reload} dark />
            </div>
          )}

          {data && (
            <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
              {data.allDone && (
                <div className="mb-6">
                  <Notice title="Bar kampus penuh!" className="rounded-2xl">
                    <Button size="sm" className="mt-2" onClick={() => navigate("/ending")}>
                      Lihat layar akhir
                    </Button>
                  </Notice>
                </div>
              )}

              <p className="mb-5 flex items-center gap-2 text-sm text-sky-100/70">
                <FourStar size={11} className="text-gold" />
                Pilih subtes yang ingin kamu jelajahi.
                {user?.name ? ` Semangat, ${user.name}!` : ""}
              </p>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                {data.groups.map((g) => (
                  <div
                    key={g.id}
                    ref={(el) => {
                      if (el) cardRefs.current.set(g.id, el);
                    }}
                  >
                    <SubtestIslandCard
                      group={g}
                      onClick={() => enterSubtest(g, cardRefs.current.get(g.id))}
                    />
                  </div>
                ))}
              </div>

              <p className="mt-8 text-center text-xs text-sky-100/50">
                <FourStar size={10} className="mr-1 inline text-gold" />
                Semua subtes SNBT · bab boleh dikerjakan dalam urutan bebas
              </p>
            </div>
          )}
        </>
      )}

      {/* Dialog ringkasan bab */}
      <ChapterDialog
        chapter={selectedChapter}
        onClose={() => setSelectedChapter(null)}
        onOpen={() => {
          if (selectedChapter) navigate(`/bab/${selectedChapter.id}`);
          setSelectedChapter(null);
        }}
      />
    </div>
  );
}
