import { IconCheck } from "@/lumina-ui";
import type { Campus } from "../types";
import { campusLogoOf } from "./PixelSprites";

/** Kartu kampus yang bisa dipilih (FR-2.1), menampilkan logo asli tiap PTN (tanpa pixelate). */
export function CampusCard({
  campus,
  selected,
  onSelect,
}: {
  campus: Campus;
  index?: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const logoSrc = campus.logoUrl || campusLogoOf(campus.id);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`flex w-full items-center gap-3.5 rounded-2xl px-3.5 py-3 text-left transition ${selected ? "bg-gold-soft/70 ring-2 ring-gold-deep" : "bg-white/70 ring-1 ring-paper-line hover:ring-slate/40"}`}
    >
      <span
        className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-paper-line"
        aria-hidden="true"
      >
        {logoSrc ? (
          <img
            src={logoSrc}
            alt=""
            className="h-full w-full object-contain"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="font-display text-xs text-slate">{campus.short}</span>
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display leading-tight text-slate">{campus.name}</span>
        <span className="mt-0.5 block text-xs text-slate-mute">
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
