import { IconCheck } from "@/lumina-ui";
import { campusLogoOf } from "./PixelSprites";

export function campusInitials(name: string) {
  const words = name
    .split(/\s+/)
    .filter((w) => w.length > 0 && !["dan", "di", "ke", "dari"].includes(w.toLowerCase()));
  if (words.length === 0) return "PTN";
  return words
    .slice(0, 3)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function journeyRank(pct: number): { label: string; nextHint: string } {
  if (pct >= 100) return { label: "Siap UTBK", nextHint: "Semua target XP tercapai" };
  if (pct >= 60) return { label: "Cendekia", nextHint: `${100 - pct}% lagi menuju Siap UTBK` };
  if (pct >= 25) return { label: "Penjelajah", nextHint: `${60 - pct}% lagi menuju Cendekia` };
  return { label: "Perintis", nextHint: `${25 - pct}% lagi menuju Penjelajah` };
}

const SUBTEST_INK: Record<string, string> = {
  PU: "bg-[#17565f] text-[#fff6e0]",
  PBM: "bg-[#1f346b] text-[#ffd780]",
  PK: "bg-[#8a5320] text-[#fff6e0]",
  PM: "bg-[#2b2d4a] text-[#ffd780]",
};

/** Lencana subtes membulat halus dengan bingkai tipis (Modern Indie Hybrid). */
export function SubtestSticker({
  short,
  size = "md",
  className = "",
}: {
  short: string;
  size?: "sm" | "md";
  className?: string;
}) {
  const tone = SUBTEST_INK[short] ?? "bg-[#141b3d] text-[#fff6e0]";
  const dims = size === "sm" ? "h-8 min-w-10 px-2.5 text-xs" : "h-10 min-w-12 px-3 text-xs";
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-xl font-display ring-1 ring-white/20 ${tone} ${dims} ${className}`}
      aria-hidden="true"
    >
      {short}
    </span>
  );
}

/** Emblem kampus membulat halus dengan logo asli PTN (tanpa pixelate) atau inisial fallback. */
export function CampusCrestSticker({
  campusName,
  className = "",
}: {
  campusName: string;
  className?: string;
}) {
  const logoSrc = campusLogoOf(campusName);
  return (
    <span
      className={`grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl shadow-md ring-1 ${
        logoSrc
          ? "bg-white/95 p-1.5 ring-[#ffd780]/50"
          : "bg-[#141b3d] font-display text-base text-[#ffd780] ring-[#ffd780]/40"
      } ${className}`}
      aria-hidden="true"
    >
      {logoSrc ? (
        <img src={logoSrc} alt="" loading="lazy" decoding="async" className="h-full w-full object-contain" />
      ) : (
        campusInitials(campusName)
      )}
    </span>
  );
}

/** Simpul status bab membulat halus. */
export function ConstellationVertex({
  status,
  index,
}: {
  status: "done" | "next" | "upcoming";
  index: number;
}) {
  const num = String(index + 1).padStart(2, "0");
  if (status === "done") {
    return (
      <span
        className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-[#1f7a82] text-white ring-2 ring-[#5fc9c2]/50"
        aria-hidden="true"
      >
        <IconCheck className="size-4" />
      </span>
    );
  }
  if (status === "next") {
    return (
      <span
        className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-[#f5b841] font-display text-xs text-[#141b3d] ring-2 ring-[#fff1c4] tabular-nums"
        aria-hidden="true"
      >
        {num}
      </span>
    );
  }
  return (
    <span
      className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-[#ece5d8] font-display text-xs text-[#4a5366] ring-1 ring-[#d8c9a3] tabular-nums"
      aria-hidden="true"
    >
      {num}
    </span>
  );
}
