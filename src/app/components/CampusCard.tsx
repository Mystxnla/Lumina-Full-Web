import { IconCheck } from "@/lumina-ui";
import type { Campus } from "../types";

const EMBLEM = [
  "from-night-700 to-sky-500",
  "from-teal-800 to-teal-400",
  "from-gold-deep to-gold",
  "from-night-800 to-teal-600",
];

/** Kartu kampus yang bisa dipilih (FR-2.1). */
export function CampusCard({
  campus,
  index,
  selected,
  onSelect,
}: {
  campus: Campus;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition ${selected ? "bg-gold-soft/70 ring-2 ring-gold-deep" : "bg-white/70 ring-1 ring-paper-line hover:ring-slate/40"}`}
    >
      <span
        className={`grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br font-display text-[13px] text-paper shadow ${EMBLEM[index % EMBLEM.length]}`}
        aria-hidden="true"
      >
        {campus.short}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display leading-tight text-slate">{campus.name}</span>
        <span className="block text-xs text-slate-mute">
          {campus.city} · {campus.majors.length} jurusan
        </span>
      </span>
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-full ${selected ? "bg-slate text-gold" : "ring-1 ring-paper-line"}`}
        aria-hidden="true"
      >
        {selected && <IconCheck className="size-4" />}
      </span>
    </button>
  );
}
