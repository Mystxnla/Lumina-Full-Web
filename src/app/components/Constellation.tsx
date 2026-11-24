import { FourStar, IconLock, StarDust } from "@/lumina-ui";
import type { MapChapter, MapSubtestGroup } from "../types";

/**
 * Peta perjalanan versi konstelasi: tiap subtes digambar sebagai gugus bintang.
 * Node bab disambung garis tipis; bab yang selesai menyala emas, bab yang bisa
 * dikerjakan menyala biru langit. Subtes "segera hadir" tampil redup tanpa node.
 */

/** Pola koordinat (dalam persen) untuk menempatkan node bab dalam satu gugus. */
const PATTERNS: Record<number, { x: number; y: number }[]> = {
  1: [{ x: 50, y: 54 }],
  2: [
    { x: 31, y: 66 },
    { x: 69, y: 38 },
  ],
  3: [
    { x: 22, y: 70 },
    { x: 50, y: 34 },
    { x: 78, y: 66 },
  ],
  4: [
    { x: 16, y: 60 },
    { x: 40, y: 32 },
    { x: 62, y: 64 },
    { x: 86, y: 38 },
  ],
  5: [
    { x: 13, y: 64 },
    { x: 35, y: 36 },
    { x: 51, y: 68 },
    { x: 71, y: 34 },
    { x: 88, y: 60 },
  ],
};

function patternFor(count: number) {
  return PATTERNS[Math.min(Math.max(count, 1), 5)];
}

function ChapterNode({
  chapter,
  pos,
  onOpen,
}: {
  chapter: MapChapter;
  pos: { x: number; y: number };
  onOpen: (chapter: MapChapter) => void;
}) {
  const done = chapter.status === "done";
  return (
    <button
      type="button"
      onClick={() => onOpen(chapter)}
      aria-label={`${chapter.title}, ${done ? "Selesai" : "Bisa dikerjakan"}${done ? `, ${chapter.stars} dari 3 bintang` : ""}`}
      className="group absolute z-10 flex w-28 -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center"
      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
    >
      <span className="relative grid place-items-center transition duration-300 group-hover:-translate-y-1">
        {!done && (
          <span
            className="absolute size-16 rounded-full bg-sky-300/25 blur-md anim-pulse-ring"
            aria-hidden="true"
          />
        )}
        <span
          className={`relative grid size-12 place-items-center rounded-full ring-2 transition duration-300 group-hover:scale-110 group-focus-visible:scale-110 sm:size-14 ${
            done
              ? "bg-gradient-to-br from-gold-soft to-gold text-night-950 ring-gold-deep shadow-[0_0_20px_rgba(255,215,128,0.55)]"
              : "bg-night-800/70 text-sky-200 ring-sky-300/55 backdrop-blur-sm group-hover:ring-sky-300 group-hover:shadow-[0_0_18px_rgba(148,195,242,0.5)]"
          }`}
        >
          <FourStar size={done ? 18 : 16} className={done ? "anim-twinkle" : "opacity-80"} />
        </span>
        {done && (
          <span className="absolute -bottom-1.5 flex gap-0.5 rounded-full bg-night-950/85 px-1 py-0.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={`size-1.5 rounded-full ${i < chapter.stars ? "bg-gold" : "bg-white/25"}`}
              />
            ))}
          </span>
        )}
      </span>
      <span className="mt-2 line-clamp-2 text-[12px] font-bold leading-tight text-paper drop-shadow">
        {chapter.title}
      </span>
      <span className={`text-[0.6875rem] font-bold ${done ? "text-gold" : "text-sky-100/70"}`}>
        {done ? "Selesai" : "Bisa dikerjakan"}
      </span>
    </button>
  );
}

function ClusterHeader({ group }: { group: MapSubtestGroup }) {
  return (
    <div className="relative mb-2 flex items-center gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-night-950/70 font-display text-xs text-gold ring-1 ring-gold/40">
        {group.short}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate font-display text-base text-paper">{group.name}</p>
        <p className="text-[11px] font-bold text-sky-100/65">
          {group.implemented ? `${group.done}/${group.total} bab selesai` : "Subtes mendatang"}
        </p>
      </div>
      {group.implemented && group.total > 0 && (
        <span className="text-[11px] font-bold text-gold">
          {Math.round((group.done / group.total) * 100)}%
        </span>
      )}
    </div>
  );
}

function ConstellationCluster({
  group,
  onOpen,
}: {
  group: MapSubtestGroup;
  onOpen: (chapter: MapChapter) => void;
}) {
  if (!group.implemented) {
    return (
      <section
        aria-label={group.name}
        className="relative overflow-hidden rounded-3xl border border-white/10 bg-night-900/40 p-5"
      >
        <ClusterHeader group={group} />
        <div className="relative h-44 sm:h-52">
          <svg
            className="absolute inset-0 h-full w-full opacity-40"
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <StarDust width={100} height={100} count={26} seed={group.name.length} />
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div className="opacity-70">
              <span className="mx-auto grid size-12 place-items-center rounded-full border border-dashed border-paper/30 text-paper/40">
                <IconLock className="size-5" />
              </span>
              <p className="mt-3 font-display text-sm text-paper/55">Segera hadir</p>
              <p className="text-[11px] text-sky-100/45">Subtes ini belum tersedia</p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const pts = patternFor(group.chapters.length);
  const dones = group.chapters.map((c) => c.status === "done");

  return (
    <section
      aria-label={group.name}
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-night-900/60 to-night-800/30 p-5"
    >
      <ClusterHeader group={group} />
      <div className="relative h-56 sm:h-64">
        <svg
          className="absolute inset-0 h-full w-full opacity-50"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <StarDust width={100} height={100} count={30} seed={group.name.length} />
        </svg>
        {/* Jalur antar node */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {pts.slice(0, -1).map((a, i) => {
            const b = pts[i + 1];
            const both = dones[i] && dones[i + 1];
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={both ? "var(--color-gold)" : "var(--color-paper)"}
                strokeOpacity={both ? 0.9 : 0.35}
                strokeWidth={both ? 2 : 1.5}
                strokeDasharray={both ? undefined : "2 6"}
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </svg>
        {group.chapters.map((c, i) => (
          <ChapterNode key={c.id} chapter={c} pos={pts[i]} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

export function ConstellationMap({
  groups,
  onOpen,
}: {
  groups: MapSubtestGroup[];
  onOpen: (chapter: MapChapter) => void;
}) {
  return (
    <div className="space-y-5">
      {groups.map((g) => (
        <ConstellationCluster key={g.id} group={g} onOpen={onOpen} />
      ))}
    </div>
  );
}
