import { IconCheck } from "@/lumina-ui";
import type { WeaknessItem } from "../types";

export const WEAK_THRESHOLD = 60;

function level(percent: number) {
  if (percent < WEAK_THRESHOLD)
    return { label: "Perlu diperkuat", bar: "bg-ruby", text: "text-ruby", icon: "!" };
  if (percent < 80)
    return { label: "Cukup", bar: "bg-gold-deep", text: "text-gold-deep", icon: "~" };
  return { label: "Kuat", bar: "bg-teal-600", text: "text-teal-600", icon: "ok" };
}

/** Bar penguasaan per submateri, diurutkan dari yang terlemah (FR-4.1). */
export function WeaknessChart({ items }: { items: WeaknessItem[] }) {
  const sorted = [...items].sort((a, b) => a.percent - b.percent);
  return (
    <ul className="space-y-2.5">
      {sorted.map((it) => {
        const l = level(it.percent);
        return (
          <li
            key={it.submateri}
            className="rounded-2xl bg-white/70 px-4 py-3 ring-1 ring-paper-line"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-display leading-tight text-slate">{it.submateri}</p>
                <p className="truncate text-xs text-slate-mute">{it.subtest}</p>
              </div>
              <span className={`flex shrink-0 items-center gap-1 text-xs font-bold ${l.text}`}>
                <span
                  className="grid size-5 place-items-center rounded-full bg-current/15"
                  aria-hidden="true"
                >
                  {l.icon === "ok" ? <IconCheck className="size-3" /> : l.icon}
                </span>
                {l.label}
              </span>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <div
                className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper-2 ring-1 ring-paper-line"
                role="progressbar"
                aria-label={`Penguasaan ${it.submateri}`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={it.percent}
              >
                <div
                  className={`h-full rounded-full ${l.bar}`}
                  style={{ width: `${Math.max(it.percent, 4)}%` }}
                />
              </div>
              <span className="w-10 text-right text-sm font-bold text-slate tabular-nums">
                {it.percent}%
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
