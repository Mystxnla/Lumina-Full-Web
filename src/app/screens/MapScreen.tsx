import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Badge,
  Button,
  Castle,
  Dialog,
  FourStar,
  GoldStar,
  IconLock,
  IslandArt,
  Notice,
  ProgressBar,
  StarDust,
  StarRating,
  SkyScene,
} from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { StageStepper } from "../components/StageStepper";
import { useApi } from "../hooks";
import type { MapChapter, MapSubtestGroup } from "../types";

// ─── Konstanta layout peta ────────────────────────────────────────────────────
const ISLAND_ROW = 190;   // jarak vertikal antar pulau
const BOTTOM_PAD = 140;   // ruang di bawah pulau pertama
const TOP_PAD    = 360;   // ruang di atas untuk kastil + langit

const POSITION_X: Record<"left" | "center" | "right", number> = {
  left:   26,
  center: 50,
  right:  74,
};

// posisi kiri/tengah/kanan bergantian (7 pulau)
const ISLAND_POSITIONS: Array<"left" | "center" | "right"> = [
  "center", "left", "right", "center", "left", "right", "center",
];

// ─── Tone pulau berdasarkan status subtes ────────────────────────────────────
function islandToneOf(group: MapSubtestGroup): "done" | "active" | "locked" | "soon" {
  if (!group.implemented) return "soon";
  if (group.done === group.total && group.total > 0) return "done";
  if (group.done > 0) return "active";
  return "active"; // semua bisa dikerjakan bebas
}

// ─── Komponen jalur SVG antarpulau ───────────────────────────────────────────
function MapPath({
  groups,
  width,
  height,
}: {
  groups: MapSubtestGroup[];
  width: number;
  height: number;
}) {
  const pts = groups.map((g, i) => ({
    x: (POSITION_X[ISLAND_POSITIONS[i] ?? "center"] / 100) * width,
    y: height - BOTTOM_PAD - i * ISLAND_ROW,
  }));

  const seg = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const midY = (a.y + b.y) / 2;
    return `C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
  };

  const full = pts.reduce(
    (d, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${d} ${seg(pts[i - 1]!, p)}`),
    "",
  );

  // bagian yang sudah "dilalui" (semua bab selesai)
  const walkedUntil = groups.reduce(
    (last, g, i) => (g.done > 0 ? i : last),
    -1,
  );
  const walked = walkedUntil >= 0
    ? pts
        .slice(0, walkedUntil + 1)
        .reduce((d, p, i, arr) => (i === 0 ? `M ${p.x} ${p.y}` : `${d} ${seg(arr[i - 1]!, p)}`), "")
    : "";

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={width}
      height={height}
      aria-hidden="true"
    >
      {/* Jalur abu-abu putus */}
      <path
        d={full}
        fill="none"
        stroke="var(--color-paper)"
        strokeOpacity="0.35"
        strokeWidth="3"
        strokeDasharray="4 14"
        strokeLinecap="round"
      />
      {/* Jalur emas solid bagian yang sudah dilewati */}
      {walked && (
        <path
          d={walked}
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="4"
          strokeDasharray="10 10"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

// ─── Satu pulau besar subtes ─────────────────────────────────────────────────
function SubtestIsland({
  group,
  position,
  onOpen,
  nodeRef,
}: {
  group: MapSubtestGroup;
  position: "left" | "center" | "right";
  onOpen: (group: MapSubtestGroup) => void;
  nodeRef?: React.Ref<HTMLButtonElement>;
}) {
  const tone = islandToneOf(group);
  const tappable = group.implemented;
  const pct = group.total ? Math.round((group.done / group.total) * 100) : 0;

  return (
    <button
      ref={nodeRef}
      type="button"
      disabled={!tappable}
      onClick={() => onOpen(group)}
      aria-label={`${group.name}, ${group.implemented ? `${pct}% selesai` : "segera hadir"}`}
      className="group relative flex w-[148px] flex-col items-center text-center disabled:cursor-default"
    >
      {/* Label "aktif" di atas pulau */}
      {tone === "active" && group.done > 0 && (
        <span className="absolute -top-9 z-10 flex animate-bounce items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-bold whitespace-nowrap text-slate shadow-lg">
          <FourStar size={10} className="text-gold-deep" /> Sedang dikerjakan
        </span>
      )}

      <span className="relative block w-32 transition duration-300 group-enabled:group-hover:-translate-y-1.5">
        {/* Glow pada pulau aktif */}
        {tone === "active" && (
          <span
            className="absolute inset-x-3 top-3 h-10 rounded-full bg-gold/40 blur-md anim-pulse-ring"
            aria-hidden="true"
          />
        )}
        <IslandArt
          tone={tone}
          className="relative w-full drop-shadow-[0_14px_18px_rgba(8,17,58,0.5)]"
        />
        {/* Ikon di atas pulau */}
        <span className="absolute inset-x-0 top-[14%] grid place-items-center" aria-hidden="true">
          {tone === "locked" && (
            <span className="grid size-9 place-items-center rounded-full bg-night-900/80 text-paper ring-1 ring-paper/30">
              <IconLock className="size-4" />
            </span>
          )}
          {tone === "done" && (
            <span className="grid size-9 place-items-center rounded-full bg-paper text-teal-600 shadow ring-2 ring-teal-400">
              <FourStar size={14} />
            </span>
          )}
          {tone === "active" && (
            <span className="grid size-10 place-items-center rounded-full bg-slate text-gold shadow-lg ring-2 ring-gold">
              <FourStar size={16} className="anim-twinkle" />
            </span>
          )}
          {tone === "soon" && (
            <span className="font-display text-2xl text-paper/70">?</span>
          )}
        </span>
      </span>

      {/* Nama dan status */}
      <span className="mt-1.5 line-clamp-2 text-[13px] font-bold leading-tight text-paper drop-shadow">
        {group.name}
      </span>
      <span className={`mt-0.5 text-[11px] font-bold ${tone === "active" ? "text-gold" : "text-sky-100/65"}`}>
        {!group.implemented
          ? "Segera hadir"
          : tone === "done"
            ? `Selesai · ${pct}%`
            : `${group.done}/${group.total} bab`}
      </span>
    </button>
  );
}

// ─── Header menempel ──────────────────────────────────────────────────────────
function StickyHeader({
  done,
  total,
  campusXp,
  campusXpTarget,
}: {
  done: number;
  total: number;
  campusXp: number;
  campusXpTarget: number;
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/75 px-4 pt-3 pb-3.5 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            Peta perjalanan · {done}/{total} bab selesai
          </p>
          <h1 className="truncate text-xl leading-tight text-paper">Rute bintang</h1>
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

// ─── Panel samping bab (desktop) ─────────────────────────────────────────────
function SubtestPanel({
  group,
  onEnter,
}: {
  group: MapSubtestGroup;
  onEnter: () => void;
}) {
  const navigate = useNavigate();
  const pct = group.total ? Math.round((group.done / group.total) * 100) : 0;
  return (
    <div className="space-y-4">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">{group.short}</p>
        <h2 className="mt-1 text-2xl leading-tight text-paper">{group.name}</h2>
        <p className="mt-1 text-sm text-sky-100/70">
          {group.done}/{group.total} bab selesai · {pct}%
        </p>
      </div>

      <ProgressBar
        label="Progres subtes"
        value={group.done}
        max={group.total || 1}
        tone="gold"
        dark
      />

      {group.chapters.length > 0 && (
        <div className="space-y-2">
          {group.chapters.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => navigate(`/bab/${c.id}`)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left ring-1 transition hover:bg-white/10 ${
                c.status === "done"
                  ? "bg-white/5 ring-white/10"
                  : "bg-gold/10 ring-gold/30"
              }`}
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full ${
                  c.status === "done"
                    ? "bg-teal-600 text-white"
                    : "bg-slate text-gold ring-1 ring-gold"
                }`}
              >
                {c.status === "done" ? (
                  <FourStar size={12} />
                ) : (
                  <FourStar size={12} className="anim-twinkle" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-paper">{c.title}</p>
                <p className="text-[11px] text-sky-100/60">
                  {c.status === "done" ? (
                    <StarRating value={c.stars} size="sm" />
                  ) : (
                    "Bisa dikerjakan"
                  )}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Button
        variant="ghost-light"
        icon="none"
        className="w-full justify-center"
        onClick={onEnter}
      >
        Masuk ke subtes ini
      </Button>
    </div>
  );
}

// ─── Level 2: detail dalam subtes ────────────────────────────────────────────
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
      aria-label={`${chapter.title}, ${done ? "Selesai" : "Bisa dikerjakan"}`}
      className="group flex flex-col items-center text-center transition duration-300 hover:-translate-y-1"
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
          className="relative w-24 drop-shadow-[0_10px_14px_rgba(0,0,0,0.6)] transition duration-300 group-hover:scale-105 sm:w-28"
        />
        <span className="absolute inset-x-0 top-[14%] grid place-items-center" aria-hidden="true">
          {done ? (
            <span className="grid size-9 place-items-center rounded-full bg-paper text-teal-600 shadow ring-2 ring-teal-400">
              <FourStar size={13} />
            </span>
          ) : (
            <span className="grid size-10 place-items-center rounded-full bg-slate text-gold shadow-lg ring-2 ring-gold">
              <FourStar size={15} className="anim-twinkle" />
            </span>
          )}
        </span>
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
  return (
    <div className="relative flex min-h-[calc(100svh-var(--shell-top,0px))] flex-col overflow-hidden bg-gradient-to-b from-night-950 via-night-900 to-night-700">
      {/* Stardust latar */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
        viewBox="0 0 400 600"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <StarDust width={400} height={600} count={80} seed={group.id.charCodeAt(0) + 3} />
      </svg>

      {/* Header dalam subtes */}
      <header className="relative z-10 sticky top-[var(--shell-top,0px)] flex items-center gap-3 border-b border-white/10 bg-night-950/75 px-4 py-3 backdrop-blur-md sm:px-6">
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
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            {group.short} · {group.done}/{group.total} bab selesai
          </p>
          <h2 className="font-display text-xl leading-tight text-paper">{group.name}</h2>
        </div>
      </header>

      {/* Pulau bab */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-10">
        {group.chapters.length === 0 ? (
          <p className="text-center text-sky-100/60">Belum ada bab yang tersedia.</p>
        ) : (
          <div
            className={`mx-auto grid gap-x-8 gap-y-12 ${
              group.chapters.length <= 2
                ? "grid-cols-2"
                : group.chapters.length <= 4
                  ? "grid-cols-2 sm:grid-cols-2"
                  : "grid-cols-2 sm:grid-cols-3"
            } max-w-lg`}
          >
            {group.chapters.map((c) => (
              <SubIslandButton key={c.id} chapter={c} onClick={() => onSelectChapter(c)} />
            ))}
          </div>
        )}
      </div>

      {/* Dekorasi kastil */}
      <div className="pointer-events-none absolute top-12 right-4 opacity-15" aria-hidden="true">
        <svg viewBox="0 0 200 160" width="180" height="140">
          <Castle x={130} y={130} scale={0.7} color="#ffd780" />
        </svg>
      </div>
    </div>
  );
}

// ─── Dialog ringkasan bab ─────────────────────────────────────────────────────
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
          <div className="flex flex-wrap gap-2">
            {chapter.submateri.map((s) => (
              <Badge key={s} tone="gold">{s}</Badge>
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

// ─── Hook lebar kontainer ─────────────────────────────────────────────────────
function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [el]);
  return { ref: setEl, width };
}

const isDesktop = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

// ─── Layar utama ──────────────────────────────────────────────────────────────
type View = { kind: "map" } | { kind: "subtest"; group: MapSubtestGroup };

export function MapScreen() {
  const { data, error, loading, reload } = useApi(() => api.getMap());
  const { user } = useAuth();
  const navigate = useNavigate();
  const { ref: mapRef, width } = useWidth<HTMLDivElement>();

  const [view, setView] = useState<View>({ kind: "map" });
  const [selectedChapter, setSelectedChapter] = useState<MapChapter | null>(null);
  // Panel samping desktop: subtes yang dipilih
  const [panelGroup, setPanelGroup] = useState<MapSubtestGroup | null>(null);

  // Animasi transisi masuk/keluar subtes
  const [fade, setFade] = useState(false);
  const enterSubtest = (group: MapSubtestGroup) => {
    if (!isDesktop()) {
      setFade(true);
      setTimeout(() => {
        setView({ kind: "subtest", group });
        setFade(false);
      }, 250);
    } else {
      setView({ kind: "subtest", group });
    }
  };
  const exitSubtest = () => {
    setFade(true);
    setTimeout(() => {
      setView({ kind: "map" });
      setFade(false);
    }, 220);
  };

  // Sinkronkan panel saat data berubah
  useEffect(() => {
    if (!data) return;
    if (view.kind === "subtest") {
      const updated = data.groups.find((g) => g.id === view.group.id);
      if (updated) setView({ kind: "subtest", group: updated });
    }
    if (panelGroup) {
      const updated = data.groups.find((g) => g.id === panelGroup.id);
      setPanelGroup(updated ?? null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const groups = data?.groups ?? [];
  const height = BOTTOM_PAD + TOP_PAD + Math.max(groups.length - 1, 0) * ISLAND_ROW;

  // ── Render Level 2 (dalam subtes) ──
  if (view.kind === "subtest") {
    return (
      <div
        style={{ opacity: fade ? 0 : 1, transition: "opacity 0.22s ease" }}
      >
        <SubtestDetailView
          group={view.group}
          onSelectChapter={(c) => setSelectedChapter(c)}
          onBack={exitSubtest}
        />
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

  // ── Render Level 1 (peta utama) ──
  return (
    <div
      className="min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper lg:grid lg:grid-cols-[minmax(0,1fr)_380px] overflow-x-hidden"
      style={{ opacity: fade ? 0 : 1, transition: "opacity 0.22s ease" }}
    >
      {/* Kolom kiri: peta vertikal */}
      <div className="min-w-0 overflow-x-hidden">
        {/* Header menempel */}
        {data ? (
          <div className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/75 px-4 pt-3 pb-3.5 backdrop-blur-md sm:px-6">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
                  Peta perjalanan · {data.chaptersDone}/{data.chaptersTotal} bab selesai
                </p>
                <h1 className="truncate text-xl leading-tight text-paper">
                  {data.campusName || "Rute bintang"}
                </h1>
              </div>
            </div>
            <ProgressBar
              className="mt-3"
              label="Bar kampus (XP)"
              value={data.campusXp}
              max={data.campusXpTarget}
              tone="gold"
              dark
            />
          </div>
        ) : (
          <div className="h-[100px]" />
        )}

        {loading && <ScreenLoading label="Membuka peta" dark />}
        {error && (
          <div className="px-4 py-10">
            <ScreenError message={error} onRetry={reload} dark />
          </div>
        )}

        {data && (
          <>
            {data.allDone && (
              <div className="sticky top-[calc(var(--shell-top,0px)+104px)] z-20 px-4 pt-3 lg:hidden">
                <Notice title="Bar kampus penuh!" className="rounded-2xl">
                  <Button size="sm" className="mt-2" onClick={() => navigate("/ending")}>
                    Lihat layar akhir
                  </Button>
                </Notice>
              </div>
            )}

            {/* Kontainer peta dengan tinggi proporsional */}
            <div
              ref={mapRef}
              className="relative mx-auto max-w-[640px]"
              style={{ height }}
            >
              {/* Puncak: kastil kampus impian */}
              <div className="absolute inset-x-[-20%] top-0 h-[360px] overflow-hidden">
                <SkyScene
                  className="absolute inset-0 h-full w-full"
                  castle
                  star={{ x: 800, y: 300, size: 120 }}
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night-900" />
                <div className="absolute inset-x-0 top-6 text-center">
                  <p className="text-[11px] font-bold tracking-[0.3em] text-gold uppercase">
                    Tujuan akhir
                  </p>
                  <p className="glow-text mt-1 font-display text-2xl text-paper">
                    {data.campusName || "Kampus impianmu"}
                  </p>
                  <p className="text-sm text-sky-100/80">{data.majorName}</p>
                </div>
              </div>

              {/* Bintang latar */}
              <svg
                className="pointer-events-none absolute inset-x-0 top-[340px] bottom-0 w-full"
                style={{ height: Math.max(height - 340, 0) }}
                viewBox="0 0 430 1600"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
              >
                <StarDust width={430} height={1600} count={110} seed={7} />
              </svg>

              {/* Jalur antarpulau */}
              {width > 0 && (
                <MapPath groups={groups} width={width} height={height} />
              )}

              {/* Pulau-pulau subtes */}
              <ol>
                {groups.map((group, i) => {
                  const pos = ISLAND_POSITIONS[i] ?? "center";
                  return (
                    <li
                      key={group.id}
                      className="absolute -translate-x-1/2 -translate-y-[38%]"
                      style={{
                        left: `${POSITION_X[pos]}%`,
                        top: height - BOTTOM_PAD - i * ISLAND_ROW,
                      }}
                    >
                      <SubtestIsland
                        group={group}
                        position={pos}
                        onOpen={(g) => {
                          if (isDesktop()) {
                            setPanelGroup(g);
                          } else {
                            enterSubtest(g);
                          }
                        }}
                      />
                    </li>
                  );
                })}
              </ol>

              {/* Label awal perjalanan */}
              <p className="absolute inset-x-0 bottom-3 text-center text-xs text-sky-100/55">
                <FourStar size={10} className="mr-1 inline text-gold" /> Awal perjalanan
                {user?.name ? ` · ${user.name}` : ""}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Kolom kanan: panel subtes (desktop) */}
      <aside className="hidden border-l border-white/10 bg-night-950/50 lg:block">
        <div className="sticky top-0 flex max-h-svh flex-col gap-5 overflow-y-auto p-6">
          {data?.allDone && (
            <div className="rounded-2xl bg-gradient-to-br from-gold-deep to-gold p-5 text-night-950">
              <p className="font-display text-xl">Bar kampus penuh!</p>
              <p className="mt-1 text-sm">Semua bab selesai. Saatnya melihat layar akhir.</p>
              <Button size="sm" className="mt-3" onClick={() => navigate("/ending")}>
                Lihat layar akhir
              </Button>
            </div>
          )}

          {panelGroup ? (
            <SubtestPanel
              group={panelGroup}
              onEnter={() => enterSubtest(panelGroup)}
            />
          ) : (
            data && (
              <div className="text-center text-sky-100/60">
                <svg
                  className="mx-auto mb-3 opacity-40"
                  viewBox="0 0 24 24"
                  width="32"
                  height="32"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  aria-hidden="true"
                >
                  <path d="M3 12h18c-1.5 4-5 7.5-9 9-4-1.5-7.5-5-9-9Z" />
                  <path d="M12 12V6M12 6c-2-2.5-4.5-2-6-1M12 6c2-2.5 4.5-2 6-1" />
                </svg>
                <p className="text-sm">Klik pulau untuk melihat detail subtes.</p>
              </div>
            )
          )}
        </div>
      </aside>

      {/* Dialog bab (mobile, dari panel) */}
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
