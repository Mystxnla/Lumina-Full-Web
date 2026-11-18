import { useState } from "react";
import { useNavigate } from "react-router";
import { AnswerOption, Button, PlaceholderTag, ProgressBar } from "@/lumina-ui";
import { api, type Answers } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { AppHeader } from "../components/AppHeader";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { ActionBar, AppScreen, Container } from "../layouts/AppLayout";
import { ViewSwitch } from "@/shared/ViewSwitch";

/** S3 Tes diagnostik: satu soal per layar, tanpa pembahasan di tengah tes. */
export function DiagnosticScreen() {
  const { data, error, loading, reload } = useApi(() => api.getDiagnostic());
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const questions = data?.questions ?? [];
  const q = questions[index];
  const last = index === questions.length - 1;

  const submit = async () => {
    setSending(true);
    setSendError(null);
    try {
      await api.submitDiagnostic(answers);
      await refresh();
      navigate("/kelemahan", { replace: true });
    } catch (e) {
      setSendError(e instanceof Error ? e.message : "Gagal mengirim jawaban.");
      setSending(false);
    }
  };

  return (
    <AppScreen>
      <AppHeader
        subtitle="Langkah 2 dari 2"
        title="Tes diagnostik"
        width="md"
        right={<ViewSwitch tone="light" className="hidden sm:block" />}
      >
        {q && (
          <ProgressBar
            label={`Soal ${index + 1}/${questions.length}`}
            value={Object.keys(answers).length}
            max={questions.length}
            showValue={false}
          />
        )}
      </AppHeader>
      {loading && <ScreenLoading label="Menyiapkan soal" />}
      {error && <ScreenError message={error} onRetry={reload} />}
      {q && (
        <Container className="py-6 lg:py-10">
          {index === 0 && (
            <p className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-mute">
              Jawab sebisamu. Hasilnya jadi peta kelemahan, bukan nilai. <PlaceholderTag />
            </p>
          )}
          <article className="rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line">
            <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
              {q.submateri}
            </p>
            <h2 className="mt-2 font-display text-lg leading-snug text-slate">{q.prompt}</h2>
          </article>
          <div className="mt-4 space-y-2.5" role="group" aria-label="Pilihan jawaban">
            {q.options.map((opt, i) => (
              <AnswerOption
                key={i}
                letter={"ABCDE"[i]}
                state={answers[q.id] === i ? "selected" : "idle"}
                onSelect={() => setAnswers({ ...answers, [q.id]: i })}
              >
                {opt}
              </AnswerOption>
            ))}
          </div>
        </Container>
      )}

      {q && (
        <ActionBar>
          {sendError && (
            <p className="basis-full text-sm font-bold text-ruby" role="alert">
              {sendError}
            </p>
          )}
          <>
            <Button
              icon="none"
              variant="ghost-dark"
              disabled={index === 0 || sending}
              onClick={() => setIndex(index - 1)}
            >
              Sebelumnya
            </Button>
            {last ? (
              <Button
                className="justify-center"
                disabled={answers[q.id] === undefined || sending}
                onClick={() => void submit()}
              >
                {sending ? "Mengirim..." : "Kirim jawaban"}
              </Button>
            ) : (
              <Button
                className="justify-center"
                disabled={answers[q.id] === undefined}
                onClick={() => setIndex(index + 1)}
              >
                Lanjut
              </Button>
            )}
          </>
        </ActionBar>
      )}
    </AppScreen>
  );
}
