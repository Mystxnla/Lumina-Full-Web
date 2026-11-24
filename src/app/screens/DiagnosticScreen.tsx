import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { Dialog, FourStar } from "@/lumina-ui";
import { api, type Answers } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";

const LETTERS = ["A", "B", "C", "D", "E"];

function formatTimer(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

/** S3 Tes Diagnostik bergaya CBT Tryout UTBK (briefing, timer hitung mundur, ragu-ragu, navigasi nomor soal). */
export function DiagnosticScreen() {
  const { data, error, loading, reload } = useApi(() => api.getDiagnostic());
  const { refresh } = useAuth();
  const navigate = useNavigate();

  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const questions = data?.questions ?? [];
  const durationMinutes = Math.max(10, Math.ceil(questions.length * 1.25));

  const submit = useCallback(async () => {
    if (sending) return;
    setSending(true);
    setSendError(null);
    setConfirmSubmit(false);
    try {
      await api.submitDiagnostic(answers);
      await refresh();
      navigate("/kelemahan", { replace: true });
    } catch (e) {
      setSendError(
        e instanceof Error
          ? e.message
          : "Koneksi bermasalah — jawaban belum terkirim, coba lagi.",
      );
      setSending(false);
    }
  }, [sending, answers, refresh, navigate]);

  const startExam = () => {
    setSecondsLeft(durationMinutes * 60);
    setStarted(true);
  };

  // Countdown timer CBT aktif saat tes sudah dimulai
  useEffect(() => {
    if (!started || secondsLeft === null || sending) return;
    if (secondsLeft <= 0) {
      void submit();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [started, secondsLeft, sending, submit]);

  if (loading) {
    return (
      <div className="pixel-sky-bg min-h-svh text-paper">
        <ScreenLoading label="Menyiapkan paket tes diagnostik" dark />
      </div>
    );
  }

  if (error) {
    return (
      <div className="pixel-sky-bg grid min-h-svh place-items-center px-5 text-paper">
        <ScreenError message={error} onRetry={reload} dark />
      </div>
    );
  }

  // ─── LAYAR BRIEFING SEBELUM MULAI CBT ───────────────────────────────────────
  if (!started) {
    return (
      <div className="pixel-sky-bg grid min-h-svh place-items-center px-4 py-10 text-paper">
        <div className="px-box-paper w-full max-w-xl p-6 text-slate sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141b3d] px-3 py-1 text-xs font-bold text-[#ffd780]">
              <FourStar size={11} className="text-[#f08c4b]" />
              Langkah 2 dari 2 · Mode CBT
            </span>
            <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-[#8a5320]">
              Pemetaan Awal UTBK
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl leading-tight text-slate sm:text-3xl">
            Tes Diagnostik UTBK
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-soft">
            Kerjakan dengan sungguh-sungguh seperti tryout sungguhan. Hasil tes ini menentukan{" "}
            <strong className="text-slate">Peta Kelemahan</strong> dan{" "}
            <strong className="text-slate">Pin Prioritas Diagnostik</strong> di Peta Wilayahmu.
          </p>

          <dl className="mt-5 grid grid-cols-3 gap-2.5">
            <div className="rounded-xl bg-[#faf7f0] p-3 text-center ring-1 ring-[#d8c9a3]">
              <dt className="text-[11px] font-bold text-slate-mute">Jumlah soal</dt>
              <dd className="mt-1 font-display text-xl text-slate tabular-nums">
                {questions.length}
              </dd>
            </div>
            <div className="rounded-xl bg-[#faf7f0] p-3 text-center ring-1 ring-[#d8c9a3]">
              <dt className="text-[11px] font-bold text-slate-mute">Batas waktu</dt>
              <dd className="mt-1 font-display text-xl text-[#8a5320] tabular-nums">
                {durationMinutes} mnt
              </dd>
            </div>
            <div className="rounded-xl bg-[#faf7f0] p-3 text-center ring-1 ring-[#d8c9a3]">
              <dt className="text-[11px] font-bold text-slate-mute">Format</dt>
              <dd className="mt-1 font-display text-xl text-teal-800">CBT</dd>
            </div>
          </dl>

          <ul className="mt-5 space-y-2 rounded-2xl bg-paper-2 p-4 text-xs leading-relaxed text-slate-soft ring-1 ring-paper-line">
            <li>• Timer mulai berjalan begitu kamu menekan tombol mulai dan otomatis mengumpulkan saat waktu habis.</li>
            <li>• Kamu bebas melompat antar nomor soal dan menandai soal yang <strong>Ragu-ragu</strong>.</li>
            <li>• Tidak ada pembahasan di tengah ujian agar kemampuan aslimu benar-benar teruji.</li>
          </ul>

          <button
            type="button"
            disabled={questions.length === 0}
            onClick={startExam}
            className="px-btn-gold mt-6 inline-flex h-12 w-full items-center justify-center gap-2 font-display text-sm disabled:opacity-50"
          >
            <span>Mulai Tes Diagnostik</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    );
  }

  // ─── LAYAR UJIAN CBT AKTIF ──────────────────────────────────────────────────
  const current = questions[index];
  if (!current) return null;

  const answeredCount = Object.keys(answers).length;
  const blankCount = questions.length - answeredCount;
  const isFlagged = flagged.includes(current.id);
  const isLowTime = (secondsLeft ?? 0) < 120;

  const toggleFlag = () => {
    setFlagged((prev) =>
      prev.includes(current.id) ? prev.filter((id) => id !== current.id) : [...prev, current.id],
    );
  };

  return (
    <div className="pixel-sky-bg min-h-svh text-paper">
      {/* Top Bar CBT */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0e142d]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6">
          <div className="min-w-0">
            <p className="truncate font-display text-sm text-paper sm:text-base">
              Tes Diagnostik UTBK · Mode CBT
            </p>
            <p className="text-[11px] text-sky-100/75 tabular-nums">
              {answeredCount}/{questions.length} terjawab · {flagged.length} ragu-ragu
            </p>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`rounded-full px-3.5 py-1.5 font-display text-sm tabular-nums ring-1 ${
                isLowTime
                  ? "bg-ruby text-white ring-ruby"
                  : "bg-[#141b3d] text-[#ffd780] ring-[#ffd780]/35"
              }`}
              aria-label="Sisa waktu tes diagnostik"
            >
              ⏱ {formatTimer(secondsLeft ?? 0)}
            </div>
            <button
              type="button"
              disabled={sending}
              onClick={() => setConfirmSubmit(true)}
              className="px-btn-teal inline-flex h-9 items-center px-4 font-display text-xs disabled:opacity-50"
            >
              {sending ? "Mengirim..." : "Kumpulkan"}
            </button>
          </div>
        </div>
      </header>

      {/* Body CBT 2 Kolom */}
      <div className="mx-auto grid max-w-[1320px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* Kartu Soal */}
        <section className="px-box-paper p-5 text-slate sm:p-7">
          {sendError && (
            <p
              className="mb-4 rounded-xl bg-ruby-soft px-4 py-3 text-sm font-bold text-ruby ring-1 ring-ruby/30"
              role="alert"
            >
              {sendError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#141b3d] px-3 py-1 font-display text-xs text-[#ffd780] tabular-nums">
                Soal {index + 1} / {questions.length}
              </span>
              <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-[#8a5320]">
                {current.submateri}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-mute">Tanpa pembahasan</span>
          </div>

          <p className="mt-5 text-base leading-relaxed font-medium text-slate sm:text-lg">
            {current.prompt}
          </p>

          <div className="mt-6 space-y-2.5" role="radiogroup" aria-label="Pilihan jawaban">
            {current.options.map((opt, oi) => {
              const selected = answers[current.id] === oi;
              return (
                <button
                  key={oi}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={sending}
                  onClick={() => setAnswers((prev) => ({ ...prev, [current.id]: oi }))}
                  className={`flex w-full items-center gap-3.5 rounded-2xl px-4 py-3.5 text-left text-sm transition-all sm:text-base ${
                    selected
                      ? "bg-[#141b3d] text-paper ring-2 ring-[#f5b841] shadow-sm"
                      : "bg-white text-slate ring-1 ring-paper-line hover:bg-[#faf7f0] hover:ring-slate/40"
                  }`}
                >
                  <span
                    className={`grid size-8 shrink-0 place-items-center rounded-full font-display text-xs ${
                      selected
                        ? "bg-[#ffd780] text-[#141b3d]"
                        : "bg-paper-2 text-slate ring-1 ring-paper-line"
                    }`}
                  >
                    {LETTERS[oi]}
                  </span>
                  <span className="flex-1 leading-snug">{opt}</span>
                </button>
              );
            })}
          </div>

          {/* Kontrol Navigasi Bawah */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-paper-line pt-5">
            <button
              type="button"
              disabled={index === 0 || sending}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex h-11 items-center rounded-full bg-paper-2 px-4 font-display text-xs text-slate ring-1 ring-paper-line transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              ← Sebelumnya
            </button>

            <button
              type="button"
              disabled={sending}
              onClick={toggleFlag}
              className={`inline-flex h-11 items-center rounded-full px-4 font-display text-xs transition-colors ${
                isFlagged
                  ? "bg-[#f5b841] text-[#141b3d] ring-2 ring-[#8a5320]/40"
                  : "bg-gold-soft text-[#8a5320] ring-1 ring-[#d8c9a3] hover:bg-[#f5b841]/40"
              }`}
            >
              {isFlagged ? "★ Ditandai Ragu-ragu" : "☆ Tandai Ragu-ragu"}
            </button>

            {index < questions.length - 1 ? (
              <button
                type="button"
                disabled={sending}
                onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="px-btn-teal inline-flex h-11 items-center px-5 font-display text-xs"
              >
                Berikutnya →
              </button>
            ) : (
              <button
                type="button"
                disabled={sending}
                onClick={() => setConfirmSubmit(true)}
                className="px-btn-gold inline-flex h-11 items-center px-5 font-display text-xs"
              >
                Selesai & Kumpulkan →
              </button>
            )}
          </div>
        </section>

        {/* Panel Navigasi Nomor Soal */}
        <aside className="px-box-paper p-5 text-slate">
          <h2 className="font-display text-sm text-slate">Navigasi Nomor Soal</h2>
          <div className="mt-3.5 grid grid-cols-5 gap-2">
            {questions.map((qItem, i) => {
              const isCurrent = i === index;
              const isAnswered = answers[qItem.id] !== undefined;
              const isQFlagged = flagged.includes(qItem.id);
              return (
                <button
                  key={qItem.id}
                  type="button"
                  disabled={sending}
                  onClick={() => setIndex(i)}
                  className={`grid h-10 place-items-center rounded-xl font-display text-xs tabular-nums transition-all ${
                    isCurrent
                      ? "bg-[#141b3d] text-[#ffd780] ring-2 ring-[#f5b841]"
                      : isQFlagged
                        ? "bg-[#f5b841] text-[#141b3d]"
                        : isAnswered
                          ? "bg-teal-600 text-white"
                          : "bg-white text-slate ring-1 ring-paper-line hover:bg-paper-2"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>

          <div className="mt-4 space-y-1.5 border-t border-paper-line pt-3.5 text-xs text-slate-soft">
            <p className="flex items-center gap-2">
              <span className="inline-block size-3 rounded bg-teal-600" /> Sudah dijawab ({answeredCount})
            </p>
            <p className="flex items-center gap-2">
              <span className="inline-block size-3 rounded bg-[#f5b841]" /> Ragu-ragu ({flagged.length})
            </p>
            <p className="flex items-center gap-2">
              <span className="inline-block size-3 rounded bg-white ring-1 ring-paper-line" /> Belum
              dijawab ({blankCount})
            </p>
          </div>

          <button
            type="button"
            disabled={sending}
            onClick={() => setConfirmSubmit(true)}
            className="px-btn-gold mt-5 inline-flex h-11 w-full items-center justify-center font-display text-xs disabled:opacity-50"
          >
            {sending ? "Mengirim jawaban..." : "Selesai & Kumpulkan"}
          </button>
        </aside>
      </div>

      <Dialog
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title="Kumpulkan Tes Diagnostik?"
        confirmLabel="Ya, kumpulkan"
        onConfirm={() => void submit()}
      >
        {blankCount > 0 || flagged.length > 0 ? (
          <span>
            Kamu sudah menjawab <strong>{answeredCount}</strong> dari{" "}
            <strong>{questions.length}</strong> soal
            {blankCount > 0 ? ` (${blankCount} masih kosong)` : ""}
            {flagged.length > 0 ? ` dan menandai ${flagged.length} soal ragu-ragu` : ""}. Yakin
            ingin mengakhiri tes dan melihat Peta Kelemahanmu?
          </span>
        ) : (
          <span>
            Semua <strong>{questions.length}</strong> soal sudah terjawab! Klik kumpulkan untuk
            memetakan kekuatan dan kelemahan belajarmu.
          </span>
        )}
      </Dialog>
    </div>
  );
}
