import { useEffect, useRef, useState, type ReactNode } from "react";
import { FourStar, ProgressBar, StarRating } from "@/lumina-ui";
import type { StageSubmitResult } from "../types";

/** Angka yang naik pelan dari 0 ke nilai akhir (animasi XP bertambah). */
function useCountUp(target: number, run: boolean) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || target === 0) {
      setValue(target);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, run]);
  return value;
}

/** Hasil tahap: skor, bintang, XP yang bertambah, dan bar kampus. Angka dari respons backend. */
export function ResultModal({
  open,
  result,
  title,
  message,
  actions,
}: {
  open: boolean;
  result: StageSubmitResult | null;
  title: string;
  message?: string;
  actions: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [barValue, setBarValue] = useState(0);
  const xp = useCountUp(result?.xpGained ?? 0, open);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  // Bar kampus bergerak dari nilai sebelum ke sesudah tahap ini.
  useEffect(() => {
    if (!open || !result) return;
    setBarValue(result.campusXp - result.xpGained);
    const t = setTimeout(() => setBarValue(result.campusXp), 250);
    return () => clearTimeout(t);
  }, [open, result]);

  return (
    <dialog
      ref={ref}
      onCancel={(e) => e.preventDefault()}
      aria-labelledby="hasil-title"
      className="m-auto w-[min(92vw,400px)] rounded-[28px] bg-transparent p-0 backdrop:bg-night-950/75 backdrop:backdrop-blur-sm"
    >
      {result && (
        <div className="relative overflow-hidden rounded-[28px] bg-paper px-6 pt-8 pb-6 text-center">
          <span
            className="pointer-events-none absolute inset-[6px] rounded-[22px] border border-paper-line"
            aria-hidden="true"
          />
          <div className="relative">
            <FourStar size={24} className="mx-auto text-gold-deep" />
            <h2 id="hasil-title" className="mt-3 text-2xl text-slate">
              {title}
            </h2>
            {message && <p className="mt-1.5 text-slate-mute">{message}</p>}

            {result.stage !== "belajar" && (
              <p className="mt-4 text-sm font-bold text-slate tabular-nums">
                {result.correct} dari {result.total} benar · {result.percent}%
              </p>
            )}
            {result.stage === "latsol" && (
              <div className="mt-3 flex justify-center">
                <StarRating value={result.stars} size="lg" />
              </div>
            )}

            <p
              className="mt-5 font-display text-4xl text-gold-deep tabular-nums"
              aria-label={`Bertambah ${result.xpGained} XP`}
            >
              +{xp} XP
            </p>
            {result.xpGained === 0 && (
              <p className="mt-1 text-xs text-slate-mute">XP tahap ini sudah pernah didapat.</p>
            )}

            <ProgressBar
              className="mt-5 text-left"
              label="Bar kampus"
              value={barValue}
              max={result.campusXpTarget}
              tone="gold"
            />
            <div className="mt-6 flex flex-col gap-2.5">{actions}</div>
          </div>
        </div>
      )}
    </dialog>
  );
}
