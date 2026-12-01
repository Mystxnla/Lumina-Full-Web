import { FourStar, IconCheck } from "@/lumina-ui";
import type { WeaknessItem } from "../types";

export const WEAK_THRESHOLD = 60;

function level(percent: number, dark?: boolean) {
  if (percent < WEAK_THRESHOLD)
    return {
      label: "Perlu diperkuat",
      bar: dark ? "bg-[#f28b82]" : "bg-ruby",
      text: dark ? "text-[#f28b82]" : "text-ruby",
      icon: "!",
    };
  if (percent < 80)
    return {
      label: "Cukup",
      bar: dark ? "bg-[#ffd780]" : "bg-gold-deep",
      text: dark ? "text-[#ffd780]" : "text-gold-deep",
      icon: "~",
    };
  return {
    label: "Kuat",
    bar: dark ? "bg-[#5fc9c2]" : "bg-teal-600",
    text: dark ? "text-[#5fc9c2]" : "text-teal-600",
    icon: "ok",
  };
}

/** Bar penguasaan per submateri, diurutkan dari yang terlemah (FR-4.1). */
export function WeaknessChart({ items, dark }: { items: WeaknessItem[]; dark?: boolean }) {
  const sorted = [...items].sort((a, b) => a.percent - b.percent);

  if (dark) {
    return (
      <div className="overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
        <ul className="divide-y divide-white/[0.07]">
          {sorted.map((it) => {
            const l = level(it.percent, true);
            return (
              <li key={it.submateri} className="px-5 py-4 transition-colors hover:bg-white/[0.03]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <FourStar
                      size={13}
                      className={`shrink-0 ${
                        it.percent >= 80
                          ? "text-[#5fc9c2]"
                          : it.percent >= WEAK_THRESHOLD
                            ? "text-[#ffd780]"
                            : "text-[#f28b82]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm leading-tight text-paper sm:text-base">
                        {it.submateri}
                      </p>
                      <p className="truncate text-xs text-sky-100/55">{it.subtest}</p>
                    </div>
                  </div>
                  <span className={`shrink-0 text-xs font-semibold ${l.text}`}>{l.label}</span>
                </div>
                <div className="mt-3 flex items-center gap-3 pl-6">
                  <div
                    className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
                    role="progressbar"
                    aria-label={`Penguasaan ${it.submateri}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={it.percent}
                  >
                    <div
                      className={`h-full rounded-full transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${l.bar}`}
                      style={{ width: `${Math.max(it.percent, 4)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-xs font-semibold text-paper tabular-nums">
                    {it.percent}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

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
