import { forwardRef, type ReactNode } from "react";
import { FourStar, IconLock, IslandArt, ProgressBar, StarRating } from "@/lumina-ui";
import type { MapIsland } from "../types";

export const ISLAND_ROW = 172;
export const POSITION_X: Record<MapIsland["position"], number> = {
  left: 26,
  center: 50,
  right: 74,
};

const statusLabel: Record<MapIsland["status"], string> = {
  done: "Selesai",
  active: "Kamu di sini",
  locked: "Terkunci",
  boss: "Boss",
  coming_soon: "Segera hadir",
};

/** Satu pulau di peta. Status dibedakan lewat warna dan ikon (PRD bagian 10). */
export const IslandNode = forwardRef<
  HTMLButtonElement,
  { island: MapIsland; onOpen: (island: MapIsland) => void }
>(function IslandNode({ island, onOpen }, ref) {
  const { status } = island;
  const tone = status === "coming_soon" ? "soon" : status;
  const tappable = status === "done" || status === "active" || status === "boss";
  return (
    <button
      ref={ref}
      type="button"
      disabled={!tappable}
      onClick={() => onOpen(island)}
      aria-label={`${island.title}, ${statusLabel[status]}${island.stars ? `, ${island.stars} dari 3 bintang` : ""}`}
      className="group relative flex w-[132px] flex-col items-center text-center disabled:cursor-default"
    >
      {status === "active" && (
        <span className="absolute -top-9 z-10 flex animate-bounce items-center gap-1 rounded-full bg-paper px-3 py-1 text-xs font-bold whitespace-nowrap text-slate shadow-lg">
          <FourStar size={10} className="text-gold-deep" /> Kamu di sini
        </span>
      )}
      <span className="relative block w-28 transition duration-300 group-enabled:group-hover:-translate-y-1">
        {status === "active" && (
          <span
            className="absolute inset-x-3 top-3 h-10 rounded-full bg-gold/50 blur-md anim-pulse-ring"
            aria-hidden="true"
          />
        )}
        <IslandArt
          tone={tone}
          className="relative w-full drop-shadow-[0_14px_16px_rgba(8,17,58,0.45)]"
        />
        {/* Ikon status di atas pulau */}
        <span className="absolute inset-x-0 top-[14%] grid place-items-center" aria-hidden="true">
          {status === "locked" && (
            <span className="grid size-9 place-items-center rounded-full bg-night-900/80 text-paper ring-1 ring-paper/30">
              <IconLock className="size-4" />
            </span>
          )}
          {status === "done" && (
            <span className="grid size-9 place-items-center rounded-full bg-paper text-teal-600 shadow ring-2 ring-teal-400">
              <FourStar size={14} />
            </span>
          )}
          {status === "active" && (
            <span className="grid size-10 place-items-center rounded-full bg-slate text-gold shadow-lg ring-2 ring-gold">
              <FourStar size={16} className="anim-twinkle" />
            </span>
          )}
          {status === "boss" && (
            <span className="rounded-full bg-night-950 px-2.5 py-1 font-display text-xs tracking-widest text-gold ring-1 ring-gold">
              BOSS
            </span>
          )}
          {status === "coming_soon" && (
            <span className="font-display text-2xl text-paper/80">?</span>
          )}
        </span>
      </span>
      <span className="mt-1 line-clamp-2 text-[13px] leading-tight font-bold text-paper drop-shadow">
        {island.title}
      </span>
      <span
        className={`text-[11px] font-bold ${status === "active" ? "text-gold" : "text-sky-100/75"}`}
      >
        {status === "done" ? (
          <StarRating value={island.stars ?? 0} size="sm" />
        ) : (
          statusLabel[status]
        )}
      </span>
    </button>
  );
});

/**
 * Jalur putus-putus antarpulau: satu elemen SVG yang tingginya mengikuti jumlah pulau (FR-5.7).
 * Bagian yang sudah dilalui digambar emas solid.
 */
export function MapPath({
  islands,
  width,
  height,
  bottomPad,
}: {
  islands: MapIsland[];
  width: number;
  height: number;
  bottomPad: number;
}) {
  const pts = islands.map((isl, i) => ({
    x: (POSITION_X[isl.position] / 100) * width,
    y: height - bottomPad - i * ISLAND_ROW,
  }));
  const seg = (a: { x: number; y: number }, b: { x: number; y: number }) => {
    const midY = (a.y + b.y) / 2;
    return `C ${a.x} ${midY}, ${b.x} ${midY}, ${b.x} ${b.y}`;
  };
  const full = pts.reduce(
    (d, p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `${d} ${seg(pts[i - 1], p)}`),
    "",
  );
  const activeIndex = islands.findIndex((i) => i.status === "active");
  const reached = activeIndex === -1 ? pts.length - 1 : activeIndex;
  const walked = pts
    .slice(0, reached + 1)
    .reduce((d, p, i, arr) => (i === 0 ? `M ${p.x} ${p.y}` : `${d} ${seg(arr[i - 1], p)}`), "");

  return (
    <svg
      className="pointer-events-none absolute inset-0"
      width={width}
      height={height}
      aria-hidden="true"
    >
      <path
        d={full}
        fill="none"
        stroke="var(--color-paper)"
        strokeOpacity="0.45"
        strokeWidth="3"
        strokeDasharray="2 12"
        strokeLinecap="round"
      />
      <path
        d={walked}
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="3.5"
        strokeDasharray="10 10"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Header peta yang menempel: nama subtes, progres pulau, dan bar XP kampus (FR-5.2). */
export function StickyHeader({
  subtestName,
  islandsDone,
  islandsTotal,
  campusXp,
  campusXpTarget,
  right,
}: {
  subtestName: string;
  islandsDone: number;
  islandsTotal: number;
  campusXp: number;
  campusXpTarget: number;
  right?: ReactNode;
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/75 px-4 pt-3 pb-3.5 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            Peta perjalanan · {islandsDone}/{islandsTotal} pulau
          </p>
          <h1 className="truncate text-xl leading-tight text-paper">{subtestName}</h1>
        </div>
        {right}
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
