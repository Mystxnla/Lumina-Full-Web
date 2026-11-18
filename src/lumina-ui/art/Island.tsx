/**
 * Satu aset pulau melayang yang dipakai ulang untuk semua status.
 * Warna diambil dari token CSS supaya ikut berubah jika palet diganti.
 */
export type IslandTone = "done" | "active" | "locked" | "boss" | "soon";

const palette: Record<
  IslandTone,
  { top: string; rim: string; rock: string; rockShade: string; opacity?: number }
> = {
  done: {
    top: "var(--color-teal-400)",
    rim: "var(--color-teal-100)",
    rock: "var(--color-sky-300)",
    rockShade: "var(--color-sky-500)",
  },
  active: {
    top: "var(--color-gold)",
    rim: "var(--color-gold-soft)",
    rock: "var(--color-sky-300)",
    rockShade: "var(--color-sky-500)",
  },
  locked: {
    top: "var(--color-slate-mute)",
    rim: "var(--color-paper-line)",
    rock: "var(--color-night-700)",
    rockShade: "var(--color-night-800)",
  },
  boss: {
    top: "var(--color-night-700)",
    rim: "var(--color-gold)",
    rock: "var(--color-night-800)",
    rockShade: "var(--color-night-950)",
  },
  soon: {
    top: "var(--color-paper)",
    rim: "var(--color-paper)",
    rock: "var(--color-paper)",
    rockShade: "var(--color-paper-line)",
    opacity: 0.35,
  },
};

export function IslandArt({ tone, className = "" }: { tone: IslandTone; className?: string }) {
  const p = palette[tone];
  return (
    <svg
      viewBox="0 0 120 96"
      className={className}
      aria-hidden="true"
      style={{ opacity: p.opacity }}
    >
      {/* Batu bawah pulau */}
      <path d="M14 40 C 30 86, 52 94, 60 94 C 70 94, 92 84, 106 40 Z" fill={p.rock} />
      <path d="M60 94 C 70 94, 92 84, 106 40 L 78 40 C 76 70, 68 88, 60 94 Z" fill={p.rockShade} />
      <path
        d="M34 60 L 42 74 M 82 58 L 76 72"
        stroke={p.rockShade}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      {/* Permukaan rumput */}
      <ellipse cx="60" cy="38" rx="50" ry="15" fill={p.top} />
      <path
        d="M12 36 C 30 26, 90 26, 108 36"
        fill="none"
        stroke={p.rim}
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Awan kecil di kaki pulau */}
      <path
        d="M20 70 a 9 9 0 0 1 16 -4 a 11 11 0 0 1 20 4 a 7 7 0 0 1 2 13 h -36 a 7 7 0 0 1 -2 -13 Z"
        fill="var(--color-paper)"
        opacity={tone === "soon" ? 0.6 : 0.9}
      />
    </svg>
  );
}
