import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { Button, Dialog } from "@/lumina-ui";
import { api, type Answers } from "../api";
import { AppHeader } from "../components/AppHeader";
import { QuizRunner } from "../components/QuizRunner";
import { ResultModal } from "../components/ResultModal";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { AppScreen } from "../layouts/AppLayout";
import type { StageSubmitResult } from "../types";

const NAMES = { latsol: "Latsol", review: "Review" } as const;

/** S8 Latsol dan S9 Review: kuis dengan umpan balik langsung dan X-Ray saat salah. */
export function StageScreen({ stage }: { stage: "latsol" | "review" }) {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const chapter = useApi(() => api.getChapter(id), [id], {
    cacheKey: id ? `chapter:${id}` : null,
  });
  const questions = useApi(() => api.getQuestions(id, stage), [id, stage], {
    cacheKey: id ? `questions:${id}:${stage}` : null,
  });
  const [attempt, setAttempt] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [askLeave, setAskLeave] = useState(false);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<StageSubmitResult | null>(null);
  const [sendError, setSendError] = useState<string | null>(null);

  const loading = chapter.loading || questions.loading;
  const error = chapter.error || questions.error;
  const name = NAMES[stage];

  const finish = async (answers: Answers) => {
    setSending(true);
    setSendError(null);
    try {
      setResult(await api.submitStage(id, stage, answers));
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Koneksi bermasalah — jawaban belum tersimpan, coba lagi.");
    } finally {
      setSending(false);
    }
  };

  const back = () => (answered > 0 && !result ? setAskLeave(true) : navigate(`/bab/${id}`));

  let title = "";
  let message = "";
  if (result?.stage === "latsol") {
    title = result.passed ? "Lulus Latsol" : "Belum lulus";
    message = result.passed
      ? "Review sekarang terbuka."
      : "Butuh minimal 70% untuk lulus. Coba lagi.";
  } else if (result) {
    title = "Bab selesai";
    message = result.allDone
      ? "Semua bab selesai. Bar kampusmu penuh."
      : "Bab berikutnya siap dikerjakan di peta.";
  }

  return (
    <AppScreen>
      <AppHeader
        width="md"
        subtitle={`${chapter.data?.title ?? "Bab"} · Tahap ${stage === "latsol" ? 2 : 3}`}
        title={name}
        onBack={back}
        backLabel="Kembali ke bab"
      />
      {loading && <ScreenLoading label={`Menyiapkan ${name}`} />}
      {!loading && error && (
        <ScreenError
          message={error}
          onRetry={() => {
            void chapter.reload();
            void questions.reload();
          }}
        />
      )}
      {sending && <ScreenLoading label="Menghitung hasil" />}
      {sendError && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-4 sm:px-6">
          <p className="rounded-xl bg-ruby-soft px-4 py-3 text-sm font-bold text-ruby" role="alert">
            {sendError}
          </p>
        </div>
      )}

      {!loading && !error && questions.data && !sending && !result && (
        <>
          {stage === "review" && attempt === 0 && (
            <p className="mx-auto w-full max-w-3xl px-4 pt-4 text-sm text-slate-mute sm:px-6">
              Berisi soal yang salah di Latsol terakhir, ditambah soal serupa.
            </p>
          )}
          <QuizRunner
            key={attempt}
            questions={questions.data.questions}
            mode="xray"
            onProgress={setAnswered}
            onFinish={(a) => void finish(a)}
          />
        </>
      )}

      <ResultModal
        open={result !== null}
        result={result}
        title={title}
        message={message}
        actions={
          result?.stage === "latsol" ? (
            result.passed ? (
              <>
                <Button
                  className="justify-center"
                  onClick={() => navigate(`/bab/${id}/review`, { replace: true })}
                >
                  Lanjut ke Review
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
            ) : (
              <>
                <Button
                  className="justify-center"
                  onClick={() => {
                    setResult(null);
                    setAnswered(0);
                    setAttempt((n) => n + 1);
                  }}
                >
                  Ulangi Latsol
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
            )
          ) : result?.allDone ? (
            <Button
              className="justify-center"
              onClick={() => navigate("/ending", { replace: true })}
            >
              Lihat layar akhir
            </Button>
          ) : (
            <Button className="justify-center" onClick={() => navigate("/peta", { replace: true })}>
              Kembali ke peta
            </Button>
          )
        }
      />

      <Dialog
        open={askLeave}
        onClose={() => setAskLeave(false)}
        title={`Keluar dari ${name}?`}
        confirmLabel="Keluar"
        onConfirm={() => navigate(`/bab/${id}`)}
      >
        Jawaban yang sudah kamu isi di percobaan ini tidak akan disimpan.
      </Dialog>
    </AppScreen>
  );
}
