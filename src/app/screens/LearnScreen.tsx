import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { ArrowButton, Button, PlaceholderTag } from "@/lumina-ui";
import { api, type Answers } from "../api";
import { AppHeader } from "../components/AppHeader";
import { QuizRunner } from "../components/QuizRunner";
import { ResultModal } from "../components/ResultModal";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { ActionBar, AppScreen } from "../layouts/AppLayout";
import type { StageSubmitResult } from "../types";

/** S7 Belajar: kartu materi per submateri, lalu soal pemanasan. */
export function LearnScreen() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const chapter = useApi(() => api.getChapter(id), [id], {
    cacheKey: id ? `chapter:${id}` : null,
  });
  const questions = useApi(() => api.getQuestions(id, "belajar"), [id], {
    cacheKey: id ? `questions:${id}:belajar` : null,
  });
  const [phase, setPhase] = useState<"cards" | "warmup">("cards");
  const [card, setCard] = useState(0);
  const [result, setResult] = useState<StageSubmitResult | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);
  const track = useRef<HTMLDivElement>(null);

  const loading = chapter.loading || questions.loading;
  const error = chapter.error || questions.error;
  const materials = chapter.data?.materials ?? [];

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  const finish = async (answers: Answers) => {
    setSendError(null);
    try {
      setResult(await api.submitStage(id, "belajar", answers));
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Koneksi bermasalah — hasil belum tersimpan, coba lagi.");
    }
  };

  return (
    <AppScreen>
      <AppHeader
        width="md"
        subtitle={`${chapter.data?.title ?? "Bab"} · Tahap 1`}
        title={phase === "cards" ? "Belajar" : "Soal pemanasan"}
        onBack={() => navigate(`/bab/${id}`)}
        backLabel="Kembali ke bab"
      />
      {loading && <ScreenLoading label="Menyiapkan materi" />}
      {!loading && error && (
        <ScreenError
          message={error}
          onRetry={() => {
            void chapter.reload();
            void questions.reload();
          }}
        />
      )}

      {!loading && !error && phase === "cards" && (
        <div className="flex flex-1 flex-col">
          <div className="mx-auto w-full max-w-6xl py-6 lg:px-6 lg:py-10">
            <p className="flex flex-wrap items-center gap-2 px-4 text-sm text-slate-mute lg:px-0">
              <span className="lg:hidden">Geser kartu untuk membaca materi.</span>
              <span className="hidden lg:inline">
                Baca semua kartu materi, lalu kerjakan soal pemanasan.
              </span>
              <PlaceholderTag />
            </p>
            <div
              ref={track}
              onScroll={(e) =>
                setCard(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
              }
              className="mt-3 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] lg:grid lg:snap-none lg:grid-cols-2 lg:gap-6 lg:overflow-visible [&::-webkit-scrollbar]:hidden"
              aria-label="Kartu materi"
            >
              {materials.map((m, i) => (
                <section
                  key={m.submateri}
                  className="w-full shrink-0 snap-center px-4 lg:px-0"
                  aria-label={`Kartu ${i + 1} dari ${materials.length}: ${m.submateri}`}
                >
                  <div className="overflow-hidden rounded-2xl bg-white/80 ring-1 ring-paper-line">
                    <header className="flex items-baseline justify-between gap-3 bg-gradient-to-r from-night-900 to-night-700 px-5 py-4">
                      <h2 className="text-xl text-paper sm:text-2xl">{m.submateri}</h2>
                      <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-bold text-gold">
                        {i + 1}/{materials.length}
                      </span>
                    </header>
                    <dl className="space-y-4 p-5">
                      {[
                        ["Aturan", m.rule, "text-slate"],
                        ["Contoh", m.example, "text-teal-800"],
                        ["Jebakan umum", m.trap, "text-ruby"],
                      ].map(([label, text, tone]) => (
                        <div key={label}>
                          <dt className={`text-xs font-bold ${tone}`}>{label}</dt>
                          <dd className="mt-1 leading-relaxed text-slate">{text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </section>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 lg:hidden">
              <ArrowButton
                direction="left"
                label="Kartu sebelumnya"
                onClick={() => goTo(card - 1)}
                disabled={card === 0}
              />
              <div className="flex gap-1.5" aria-hidden="true">
                {materials.map((_, i) => (
                  <span
                    key={i}
                    className={`h-2 rounded-full transition-[background-color,opacity] duration-150 ${i === card ? "w-6 bg-slate" : "w-2 bg-paper-line"}`}
                  />
                ))}
              </div>
              <ArrowButton
                direction="right"
                label="Kartu berikutnya"
                onClick={() => goTo(card + 1)}
                disabled={card >= materials.length - 1}
              />
            </div>
          </div>
          <ActionBar>
            <Button onClick={() => setPhase("warmup")}>
              <span className="lg:hidden">
                {card >= materials.length - 1
                  ? "Lanjut ke soal pemanasan"
                  : "Lewati ke soal pemanasan"}
              </span>
              <span className="hidden lg:inline">Lanjut ke soal pemanasan</span>
            </Button>
          </ActionBar>
        </div>
      )}

      {!loading && !error && phase === "warmup" && questions.data && (
        <>
          {sendError && (
            <p
              className="mx-auto mt-4 w-[calc(100%-2rem)] max-w-3xl rounded-xl bg-ruby-soft px-4 py-3 text-sm font-bold text-ruby"
              role="alert"
            >
              {sendError}
            </p>
          )}
          <QuizRunner
            questions={questions.data.questions}
            mode="warmup"
            onFinish={(a) => void finish(a)}
          />
        </>
      )}

      <ResultModal
        open={result !== null}
        result={result}
        title="Tahap Belajar selesai"
        message="Latsol sekarang terbuka."
        actions={
          <>
            <Button
              className="justify-center"
              onClick={() => navigate(`/bab/${id}/latsol`, { replace: true })}
            >
              Lanjut ke Latsol
            </Button>
            <Button
              className="justify-center"
              icon="none"
              variant="ghost-dark"
              onClick={() => navigate(`/bab/${id}`, { replace: true })}
            >
              Kembali ke bab
            </Button>
          </>
        }
      />
    </AppScreen>
  );
}
