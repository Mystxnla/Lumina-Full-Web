import { useCallback, useEffect, useRef, useState } from "react";
import { API } from "@/config";
import { Button, FourStar, XRayCard } from "@/lumina-ui";
import { api } from "../api";
import type { Question, XRayResponse } from "../types";
import { Skeleton } from "./ScreenState";

type State =
  | { kind: "loading" }
  | { kind: "ok"; data: XRayResponse }
  | { kind: "fallback"; reason: string };

function withTimeout<T>(p: Promise<T>, ms: number) {
  return Promise.race([
    p,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error("Penjelasan AI terlalu lama dimuat.")), ms),
    ),
  ]);
}

/** Bottom sheet X-Ray Kesalahan (S10). Muncul setelah jawaban salah. */
export function XRayPanel({
  open,
  question,
  chosen,
  onContinue,
  continueLabel = "Lanjut",
}: {
  open: boolean;
  question: Question | null;
  chosen: number | null;
  onContinue: () => void;
  continueLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<State>({ kind: "loading" });

  const load = useCallback(async () => {
    if (!question || chosen === null) return;
    setState({ kind: "loading" });
    try {
      const data = await withTimeout(api.xray(question.id, chosen), API.xrayTimeoutMs);
      setState({ kind: "ok", data });
    } catch (e) {
      // FR-10.3: jika gagal atau lewat batas waktu, tampilkan pembahasan statis.
      setState({
        kind: "fallback",
        reason: e instanceof Error ? e.message : "Penjelasan AI gagal dimuat.",
      });
    }
  }, [question, chosen]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      void load();
    }
    if (!open && el.open) el.close();
  }, [open, load]);

  const yourAnswer = question && chosen !== null ? question.options[chosen] : "";
  const correct = question ? question.options[question.answer] : "";

  return (
    <dialog
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        onContinue();
      }}
      aria-labelledby="xray-title"
      className="mx-auto mt-auto mb-0 max-h-[88svh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] bg-paper-2 p-0 text-slate backdrop:bg-night-950/60 backdrop:backdrop-blur-[2px] lg:mt-0 lg:mr-0 lg:ml-auto lg:h-svh lg:max-h-svh lg:w-[480px] lg:rounded-none lg:rounded-l-[28px]"
    >
      <div className="px-5 pt-3 pb-6 lg:px-7 lg:pt-8">
        <span
          className="mx-auto mb-4 block h-1.5 w-12 rounded-full bg-paper-line"
          aria-hidden="true"
        />
        <h2 id="xray-title" className="sr-only">
          X-Ray Kesalahan
        </h2>

        {state.kind === "loading" && (
          <div className="space-y-4 rounded-2xl bg-paper p-5 ring-1 ring-paper-line" role="status">
            <p className="flex items-center gap-2 font-display text-slate">
              <FourStar size={14} className="anim-twinkle text-gold-deep" /> AI sedang memeriksa
              jawabanmu...
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-14" />
              <Skeleton className="h-14" />
            </div>
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        )}

        {state.kind === "ok" && question && (
          <XRayCard
            yourAnswer={yourAnswer}
            correctAnswer={correct}
            misconception={state.data.misconception}
            explanation={state.data.explanation}
            subtopic={question.submateri}
          />
        )}

        {state.kind === "fallback" && question && (
          <section className="overflow-hidden rounded-2xl bg-paper ring-1 ring-paper-line">
            <header className="bg-slate px-5 py-3">
              <p className="font-display text-paper">Pembahasan</p>
              <p className="text-xs text-sky-100/80">
                {state.reason} Ini pembahasan yang tersimpan.
              </p>
            </header>
            <div className="space-y-3 p-5">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-ruby-soft px-3 py-2.5">
                  <p className="text-[11px] font-bold tracking-wide text-ruby uppercase">
                    Jawabanmu
                  </p>
                  <p className="mt-0.5">{yourAnswer}</p>
                </div>
                <div className="rounded-xl bg-teal-100 px-3 py-2.5">
                  <p className="text-[11px] font-bold tracking-wide text-teal-800 uppercase">
                    Seharusnya
                  </p>
                  <p className="mt-0.5">{correct}</p>
                </div>
              </div>
              <p className="leading-relaxed text-slate-mute">{question.explanation}</p>
              <Button size="sm" icon="none" variant="ghost-dark" onClick={() => void load()}>
                Coba lagi penjelasan AI
              </Button>
            </div>
          </section>
        )}

        <div className="mt-5 flex justify-end">
          <Button onClick={onContinue}>{continueLabel}</Button>
        </div>
      </div>
    </dialog>
  );
}
