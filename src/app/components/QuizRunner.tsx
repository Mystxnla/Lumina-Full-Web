import { useState } from "react";
import { AnswerOption, Button, FourStar, ProgressBar, type AnswerState } from "@/lumina-ui";
import type { Answers } from "../api";
import type { Question } from "../types";
import { ActionBar, Container } from "../layouts/AppLayout";
import { XRayPanel } from "./XRayPanel";

/**
 * Kuis satu soal per layar dengan umpan balik langsung (FR-8.1, FR-8.2).
 * mode "xray": jawaban salah membuka panel X-Ray. mode "warmup": pembahasan tampil di bawah soal.
 */
export function QuizRunner({
  questions,
  mode,
  onFinish,
  onProgress,
}: {
  questions: Question[];
  mode: "xray" | "warmup";
  onFinish: (answers: Answers) => void;
  onProgress?: (answered: number) => void;
}) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Answers>({});
  const [xrayOpen, setXrayOpen] = useState(false);

  const q = questions[index];
  const last = index === questions.length - 1;
  const isCorrect = checked && picked === q.answer;

  const stateOf = (i: number): AnswerState => {
    if (!checked) return picked === i ? "selected" : "idle";
    if (i === q.answer) return "correct";
    return picked === i ? "wrong" : "idle";
  };

  const check = () => {
    if (picked === null) return;
    const next = { ...answers, [q.id]: picked };
    setAnswers(next);
    setChecked(true);
    onProgress?.(Object.keys(next).length);
    if (picked !== q.answer && mode === "xray") setXrayOpen(true);
  };

  const advance = () => {
    setXrayOpen(false);
    if (last) {
      onFinish(answers);
      return;
    }
    setIndex(index + 1);
    setPicked(null);
    setChecked(false);
  };

  return (
    <div className="flex flex-1 flex-col">
      <Container className="py-6 lg:py-10">
        <ProgressBar
          label={`Soal ${index + 1} dari ${questions.length}`}
          value={index + (checked ? 1 : 0)}
          max={questions.length}
          showValue={false}
        />

        <article
          className="mt-5 rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line"
          aria-live="polite"
        >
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
              state={stateOf(i)}
              disabled={checked}
              onSelect={() => setPicked(i)}
            >
              {opt}
            </AnswerOption>
          ))}
        </div>

        {checked && (
          <div
            className={`mt-4 rounded-2xl px-4 py-3 ${isCorrect ? "bg-teal-100 text-teal-800" : "bg-ruby-soft text-ruby"}`}
            role="status"
          >
            <p className="flex items-center gap-2 font-display">
              <FourStar size={12} /> {isCorrect ? "Benar!" : "Belum tepat"}
            </p>
            {(mode === "warmup" || isCorrect) && (
              <p className="mt-1 text-sm leading-relaxed text-slate">{q.explanation}</p>
            )}
            {!isCorrect && mode === "xray" && !xrayOpen && (
              <button
                type="button"
                onClick={() => setXrayOpen(true)}
                className="mt-1 min-h-11 text-sm font-bold underline underline-offset-4"
              >
                Buka lagi X-Ray Kesalahan
              </button>
            )}
          </div>
        )}
      </Container>

      <ActionBar>
        {!checked ? (
          <Button disabled={picked === null} onClick={check}>
            Jawab
          </Button>
        ) : (
          <Button onClick={advance}>{last ? "Selesai" : "Soal berikutnya"}</Button>
        )}
      </ActionBar>

      {mode === "xray" && (
        <XRayPanel
          open={xrayOpen}
          question={q}
          chosen={picked}
          onContinue={advance}
          continueLabel={last ? "Selesai" : "Lanjut"}
        />
      )}
    </div>
  );
}
