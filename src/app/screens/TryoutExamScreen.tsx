import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router";
import { Dialog, FourStar, IconCheck, IconClose } from "@/lumina-ui";
import { api } from "../api";
import { CampusCrestSticker } from "../components/StorybookWidgets";
import {
  evaluateTryout,
  getCampusTargetScore,
  getTryoutPackage,
  loadTryoutAttempts,
  saveTryoutAttempt,
  type TryoutAttempt,
} from "../data/tryouts";
import { useApi } from "../hooks";

const LETTERS = ["A", "B", "C", "D", "E"];

function formatTimer(seconds: number): string {
  const s = Math.max(0, seconds);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function TryoutExamScreen() {
  const { packageId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const map = useApi(() => api.getMap(), [], { cacheKey: "map" });

  const pkg = getTryoutPackage(packageId);
  const showSavedResult = searchParams.get("hasil") === "1";

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(() => (pkg?.durationMinutes ?? 15) * 60);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<"all" | "wrong" | "correct" | "blank">("all");
  const [result, setResult] = useState<TryoutAttempt | null>(() => {
    if (!pkg || !showSavedResult) return null;
    return loadTryoutAttempts()[pkg.id] ?? null;
  });

  const handleFinish = useCallback(() => {
    if (!pkg || result) return;
    const totalSec = pkg.durationMinutes * 60;
    const usedSec = Math.max(1, totalSec - secondsLeft);
    const evaluated = evaluateTryout(pkg, answers, flagged, usedSec);
    saveTryoutAttempt(evaluated);
    setResult(evaluated);
    setConfirmSubmit(false);
    setSearchParams({ hasil: "1" }, { replace: true });
  }, [pkg, result, secondsLeft, answers, flagged, setSearchParams]);

  // Countdown timer saat ujian aktif
  useEffect(() => {
    if (!pkg || result) return;
    if (secondsLeft <= 0) {
      handleFinish();
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [pkg, result, secondsLeft, handleFinish]);

  const restartExam = () => {
    if (!pkg) return;
    setResult(null);
    setAnswers({});
    setFlagged([]);
    setIndex(0);
    setSecondsLeft(pkg.durationMinutes * 60);
    setReviewFilter("all");
    setSearchParams({}, { replace: true });
  };

  if (!pkg) {
    return (
      <div className="pixel-sky-bg grid min-h-svh place-items-center px-5 text-center text-paper">
        <div>
          <h1 className="font-display text-2xl">Paket Tryout tidak ditemukan</h1>
          <button
            type="button"
            onClick={() => navigate("/tryout")}
            className="px-btn-gold mt-5 inline-flex h-11 items-center px-5 font-display text-sm"
          >
            Kembali ke daftar Tryout
          </button>
        </div>
      </div>
    );
  }

  const campusName = map.data?.campusName || "Kampus tujuan";
  const majorName = map.data?.majorName || "";
  const targetScore = getCampusTargetScore(campusName, majorName);

  // ─── TAMPILAN HASIL & PEMBAHASAN ────────────────────────────────────────────
  if (result) {
    const diff = result.utbkScore - targetScore;
    const statusText =
      diff >= 0
        ? "Di atas target kampus"
        : diff >= -40
          ? "Mendekati target kampus"
          : "Perlu penguatan materi";
    const statusTone =
      diff >= 0
        ? "bg-teal-100 text-teal-800"
        : diff >= -40
          ? "bg-gold-soft text-[#8a5320]"
          : "bg-ruby-soft text-ruby";

    const filteredQuestions = pkg.questions
      .map((q, i) => ({ q, num: i + 1, picked: result.answers[q.id] }))
      .filter(({ q, picked }) => {
        if (reviewFilter === "correct") return picked === q.answer;
        if (reviewFilter === "wrong") return picked !== undefined && picked !== q.answer;
        if (reviewFilter === "blank") return picked === undefined;
        return true;
      });

    return (
      <div className="pixel-sky-bg min-h-svh text-paper">
        <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0e142d]/95 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-3 px-4 sm:px-6">
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#ffd780]">{pkg.code} · Hasil & Pembahasan</p>
              <h1 className="truncate font-display text-base text-paper sm:text-lg">{pkg.title}</h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={restartExam}
                className="inline-flex h-9 items-center rounded-full bg-white/10 px-3.5 text-xs font-bold text-paper ring-1 ring-white/15 hover:bg-white/20"
              >
                Ulangi
              </button>
              <button
                type="button"
                onClick={() => navigate("/tryout")}
                className="px-btn-gold inline-flex h-9 items-center px-4 font-display text-xs"
              >
                Daftar Tryout
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-[1200px] space-y-6 px-4 py-7 sm:px-6">
          {/* Ringkasan Skor vs Target Kampus */}
          <div className="px-box-paper p-5 text-slate sm:p-7">
            <div className="grid gap-6 lg:grid-cols-[1.15fr_1fr] lg:items-center">
              <div>
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${statusTone}`}>
                  {statusText}
                </span>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="font-display text-5xl text-slate tabular-nums sm:text-6xl">
                    {result.utbkScore}
                  </span>
                  <span className="text-sm text-slate-mute">
                    / 1000 · Benar {result.correctCount} dari {result.totalCount} soal
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-soft">
                  Waktu pengerjaan: {formatTimer(result.durationUsedSec)} dari {pkg.durationMinutes}:00
                </p>

                <div className="mt-5 flex items-center gap-3.5 rounded-2xl bg-[#faf7f0] p-4 ring-1 ring-[#d8c9a3]">
                  <CampusCrestSticker campusName={campusName} className="size-12" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm text-slate">{campusName}</p>
                    <p className="truncate text-xs text-slate-mute">
                      {majorName ? `${majorName} · ` : ""}Target referensi {targetScore}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 font-display text-xs tabular-nums ${
                      diff >= 0 ? "bg-teal-100 text-teal-800" : "bg-ruby-soft text-ruby"
                    }`}
                  >
                    {diff >= 0 ? `+${diff} poin` : `${diff} poin`}
                  </span>
                </div>
              </div>

              {/* Skor per Subtes */}
              <div className="rounded-2xl bg-[#faf7f0] p-4 ring-1 ring-[#d8c9a3] sm:p-5">
                <h2 className="font-display text-sm text-slate">Rincian per subtes</h2>
                <ul className="mt-3.5 space-y-3">
                  {result.bySubtest.map((s) => {
                    const pct = Math.round((s.score / 1000) * 100);
                    return (
                      <li key={s.subtestId}>
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate">
                            {s.short} · <span className="font-normal text-slate-mute">{s.name}</span>
                          </span>
                          <span className="font-display text-slate tabular-nums">
                            {s.score}{" "}
                            <span className="font-sans font-normal text-slate-mute">
                              ({s.correct}/{s.total})
                            </span>
                          </span>
                        </div>
                        <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-paper-2 ring-1 ring-paper-line">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#1f7a82] to-[#f5b841]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <button
                  type="button"
                  onClick={() => navigate("/peta")}
                  className="px-btn-teal mt-5 inline-flex h-10 w-full items-center justify-center gap-2 px-4 font-display text-xs"
                >
                  <FourStar size={11} className="text-[#ffd780]" />
                  <span>Perkuat materi lemah di Peta Wilayah →</span>
                </button>
              </div>
            </div>
          </div>

          {/* Pembahasan Soal */}
          <section className="px-box-paper p-5 text-slate sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-paper-line pb-4">
              <div>
                <h2 className="font-display text-xl text-slate">Pembahasan & X-Ray Kesalahan</h2>
                <p className="text-xs text-slate-mute">
                  Pelajari alasan jawaban benar dan pola jebakan pada soal yang meleset.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ["all", "Semua"],
                    ["wrong", "Salah"],
                    ["correct", "Benar"],
                    ["blank", "Kosong"],
                  ] as const
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setReviewFilter(key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                      reviewFilter === key
                        ? "bg-[#141b3d] text-[#ffd780]"
                        : "bg-paper-2 text-slate-soft ring-1 ring-paper-line hover:bg-white"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <ol className="mt-5 space-y-4">
              {filteredQuestions.map(({ q, num, picked }) => {
                const isCorrect = picked === q.answer;
                const isBlank = picked === undefined;
                return (
                  <li
                    key={q.id}
                    className="rounded-2xl bg-[#faf7f0] p-4 ring-1 ring-paper-line sm:p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-md bg-[#141b3d] px-2 py-0.5 font-display text-xs text-[#ffd780] tabular-nums">
                          No. {num}
                        </span>
                        <span className="rounded-md bg-white px-2 py-0.5 text-xs font-bold text-slate ring-1 ring-paper-line">
                          {q.subtestShort} · {q.submateri}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isCorrect
                            ? "bg-teal-100 text-teal-800"
                            : isBlank
                              ? "bg-paper-2 text-slate-mute"
                              : "bg-ruby-soft text-ruby"
                        }`}
                      >
                        {isCorrect ? "Benar" : isBlank ? "Tidak dijawab" : "Salah"}
                      </span>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed font-medium text-slate">{q.prompt}</p>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((opt, oi) => {
                        const isKey = oi === q.answer;
                        const isPicked = oi === picked;
                        return (
                          <div
                            key={oi}
                            className={`flex items-start gap-2.5 rounded-xl px-3 py-2 text-xs ${
                              isKey
                                ? "bg-teal-100/80 font-bold text-teal-900 ring-1 ring-teal-600/40"
                                : isPicked
                                  ? "bg-ruby-soft font-bold text-ruby ring-1 ring-ruby/40"
                                  : "bg-white text-slate-soft ring-1 ring-paper-line"
                            }`}
                          >
                            <span className="font-display">{LETTERS[oi]}.</span>
                            <span className="flex-1">{opt}</span>
                            {isKey && <IconCheck className="mt-0.5 size-3.5 shrink-0" />}
                            {isPicked && !isKey && <IconClose className="mt-0.5 size-3.5 shrink-0" />}
                          </div>
                        );
                      })}
                    </div>

                    <div className="mt-3.5 space-y-2 border-t border-paper-line pt-3 text-xs">
                      <p className="leading-relaxed text-slate-soft">
                        <strong className="text-slate">Pembahasan:</strong> {q.explanation}
                      </p>
                      {!isCorrect && q.misconception && (
                        <p className="rounded-lg bg-ruby-soft/70 px-3 py-2 leading-relaxed text-ruby">
                          <strong>X-Ray Jebakan:</strong> {q.misconception}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}

              {filteredQuestions.length === 0 && (
                <li className="rounded-2xl bg-paper-2 py-8 text-center text-sm text-slate-mute">
                  Tidak ada soal pada kategori ini.
                </li>
              )}
            </ol>
          </section>
        </div>
      </div>
    );
  }

  // ─── TAMPILAN UJIAN CBT AKTIF ───────────────────────────────────────────────
  const current = pkg.questions[index]!;
  const answeredCount = Object.keys(answers).length;
  const blankCount = pkg.questions.length - answeredCount;
  const isFlagged = flagged.includes(current.id);
  const isLowTime = secondsLeft < 120;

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
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/tryout")}
              className="inline-flex h-9 items-center rounded-full bg-white/8 px-3 text-xs font-bold text-paper/85 ring-1 ring-white/15 hover:bg-white/15"
            >
              ← Keluar
            </button>
            <div className="min-w-0">
              <p className="truncate font-display text-sm text-paper sm:text-base">
                {pkg.code} · {pkg.title}
              </p>
              <p className="text-[11px] text-sky-100/75 tabular-nums">
                {answeredCount}/{pkg.questions.length} terjawab · {flagged.length} ragu-ragu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div
              className={`rounded-full px-3.5 py-1.5 font-display text-sm tabular-nums ring-1 ${
                isLowTime
                  ? "bg-ruby text-white ring-ruby"
                  : "bg-[#141b3d] text-[#ffd780] ring-[#ffd780]/35"
              }`}
              aria-label="Sisa waktu ujian"
            >
              ⏱ {formatTimer(secondsLeft)}
            </div>
            <button
              type="button"
              onClick={() => setConfirmSubmit(true)}
              className="px-btn-teal inline-flex h-9 items-center px-4 font-display text-xs"
            >
              Kumpulkan
            </button>
          </div>
        </div>
      </header>

      {/* Body CBT 2 Kolom */}
      <div className="mx-auto grid max-w-[1320px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_300px] lg:items-start">
        {/* Kartu Soal */}
        <section className="px-box-paper p-5 text-slate sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-line pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#141b3d] px-3 py-1 font-display text-xs text-[#ffd780] tabular-nums">
                Soal {index + 1} / {pkg.questions.length}
              </span>
              <span className="rounded-full bg-gold-soft px-3 py-1 text-xs font-bold text-[#8a5320]">
                {current.subtestShort} · {current.subtestName}
              </span>
            </div>
            <span className="text-xs font-bold text-slate-mute">{current.submateri}</span>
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
              disabled={index === 0}
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              className="inline-flex h-11 items-center rounded-full bg-paper-2 px-4 font-display text-xs text-slate ring-1 ring-paper-line transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              ← Sebelumnya
            </button>

            <button
              type="button"
              onClick={toggleFlag}
              className={`inline-flex h-11 items-center rounded-full px-4 font-display text-xs transition-colors ${
                isFlagged
                  ? "bg-[#f5b841] text-[#141b3d] ring-2 ring-[#8a5320]/40"
                  : "bg-gold-soft text-[#8a5320] ring-1 ring-[#d8c9a3] hover:bg-[#f5b841]/40"
              }`}
            >
              {isFlagged ? "★ Ditandai Ragu-ragu" : "☆ Tandai Ragu-ragu"}
            </button>

            {index < pkg.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setIndex((i) => Math.min(pkg.questions.length - 1, i + 1))}
                className="px-btn-teal inline-flex h-11 items-center px-5 font-display text-xs"
              >
                Berikutnya →
              </button>
            ) : (
              <button
                type="button"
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
            {pkg.questions.map((q, i) => {
              const isCurrent = i === index;
              const isAnswered = answers[q.id] !== undefined;
              const isQFlagged = flagged.includes(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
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
            onClick={() => setConfirmSubmit(true)}
            className="px-btn-gold mt-5 inline-flex h-11 w-full items-center justify-center font-display text-xs"
          >
            Selesai & Kumpulkan
          </button>
        </aside>
      </div>

      <Dialog
        open={confirmSubmit}
        onClose={() => setConfirmSubmit(false)}
        title="Kumpulkan Tryout sekarang?"
        confirmLabel="Ya, kumpulkan"
        onConfirm={handleFinish}
      >
        {blankCount > 0 || flagged.length > 0 ? (
          <span>
            Kamu sudah menjawab <strong>{answeredCount}</strong> dari{" "}
            <strong>{pkg.questions.length}</strong> soal
            {blankCount > 0 ? ` (${blankCount} masih kosong)` : ""}
            {flagged.length > 0 ? ` dan menandai ${flagged.length} soal ragu-ragu` : ""}. Yakin
            ingin mengakhiri ujian dan melihat skor UTBK-mu?
          </span>
        ) : (
          <span>
            Semua <strong>{pkg.questions.length}</strong> soal sudah terjawab! Klik kumpulkan untuk
            melihat skor UTBK dan pembahasannya.
          </span>
        )}
      </Dialog>
    </div>
  );
}
