import { useMemo } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { FourStar, IconCheck } from "@/lumina-ui";
import { api } from "../api";
import { campusBannerOf } from "../components/PixelSprites";
import { CampusCrestSticker } from "../components/StorybookWidgets";
import {
  TRYOUT_PACKAGES,
  getCampusTargetScore,
  loadTryoutAttempts,
} from "../data/tryouts";
import { useApi } from "../hooks";

const LEVEL_TONE = {
  Pemula: "bg-teal-100 text-teal-800",
  Menengah: "bg-gold-soft text-[#8a5320]",
  Tantangan: "bg-ruby-soft text-ruby",
} as const;

export function TryoutLobbyScreen() {
  const navigate = useNavigate();
  const map = useApi(() => api.getMap());
  const attempts = useMemo(() => loadTryoutAttempts(), []);

  const campusName = map.data?.campusName || "Kampus tujuan";
  const majorName = map.data?.majorName || "";
  const targetScore = getCampusTargetScore(campusName, majorName);

  const completedList = Object.values(attempts);
  const bestScore =
    completedList.length > 0 ? Math.max(...completedList.map((a) => a.utbkScore)) : null;

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      {/* Header Kampus Tujuan */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#111834]">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src={campusBannerOf(campusName)}
            onError={(e) => {
              if (!e.currentTarget.src.endsWith("/images/pixel-banner.jpg")) {
                e.currentTarget.src = "/images/pixel-banner.jpg";
              }
            }}
            alt=""
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111834]/95 via-[#111834]/78 to-[#111834]/35" />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#111834] to-transparent" />
        </div>

        <div className="relative mx-auto flex max-w-[1380px] flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <CampusCrestSticker campusName={campusName} />
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd780]/15 px-3 py-0.5 text-xs font-bold text-[#ffd780] ring-1 ring-[#ffd780]/35">
                <FourStar size={11} className="text-[#f08c4b]" />
                Simulasi CBT UTBK-SNBT
              </p>
              <h1 className="mt-1.5 text-2xl leading-tight text-paper sm:text-3xl">
                Tryout UTBK Lumina
              </h1>
              <p className="mt-0.5 truncate text-sm text-[#e3eefb]/85">
                Target: <strong className="text-paper">{campusName}</strong>
                {majorName ? ` · ${majorName}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl bg-[#141b3d]/85 px-4 py-3 text-center ring-1 ring-white/15 backdrop-blur-sm">
              <p className="text-[11px] text-sky-100/75">Target skor</p>
              <p className="mt-0.5 font-display text-xl text-[#ffd780] tabular-nums">
                {targetScore}
              </p>
            </div>
            <div className="rounded-2xl bg-[#141b3d]/85 px-4 py-3 text-center ring-1 ring-white/15 backdrop-blur-sm">
              <p className="text-[11px] text-sky-100/75">Skor tertinggi</p>
              <p className="mt-0.5 font-display text-xl text-paper tabular-nums">
                {bestScore ?? "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#141b3d]/85 px-4 py-3 text-center ring-1 ring-white/15 backdrop-blur-sm">
              <p className="text-[11px] text-sky-100/75">Selesai</p>
              <p className="mt-0.5 font-display text-xl text-[#5fc9c2] tabular-nums">
                {completedList.length}/{TRYOUT_PACKAGES.length}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Daftar Paket Tryout */}
      <div className="mx-auto max-w-[1380px] space-y-6 px-4 py-7 sm:px-6 lg:py-9">
        <div className="grid gap-5 md:grid-cols-3">
          {TRYOUT_PACKAGES.map((pkg, idx) => {
            const done = attempts[pkg.id];
            const diff = done ? done.utbkScore - targetScore : null;
            return (
              <motion.article
                key={pkg.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -4 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="px-box-paper flex flex-col justify-between p-5 text-slate sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#141b3d] px-3 py-1 font-display text-xs text-[#ffd780]">
                      {pkg.code}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${LEVEL_TONE[pkg.level]}`}
                    >
                      {pkg.level}
                    </span>
                  </div>

                  <h2 className="mt-3.5 font-display text-xl leading-snug text-slate">
                    {pkg.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-soft">{pkg.subtitle}</p>

                  <dl className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-paper-2 p-3 text-xs ring-1 ring-paper-line">
                    <div>
                      <dt className="text-slate-mute">Jumlah soal</dt>
                      <dd className="mt-0.5 font-display text-sm text-slate tabular-nums">
                        {pkg.questions.length} soal
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-mute">Durasi CBT</dt>
                      <dd className="mt-0.5 font-display text-sm text-slate tabular-nums">
                        {pkg.durationMinutes} menit
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {["PU", "PBM", "PK", "PM"].map((s) => (
                      <span
                        key={s}
                        className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-slate-soft ring-1 ring-paper-line"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 border-t border-paper-line pt-4">
                  {done ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between rounded-xl bg-[#faf7f0] px-3.5 py-2.5 ring-1 ring-[#d8c9a3]">
                        <div>
                          <p className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-800">
                            <IconCheck className="size-3.5" /> Selesai dikerjakan
                          </p>
                          <p className="text-xs text-slate-mute tabular-nums">
                            Benar {done.correctCount}/{done.totalCount} soal
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-2xl leading-none text-[#8a5320] tabular-nums">
                            {done.utbkScore}
                          </p>
                          <p
                            className={`mt-0.5 text-[11px] font-bold tabular-nums ${
                              diff !== null && diff >= 0 ? "text-teal-800" : "text-ruby"
                            }`}
                          >
                            {diff !== null && diff >= 0 ? `+${diff} di atas target` : `${diff} dari target`}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => navigate(`/tryout/${pkg.id}?hasil=1`)}
                          className="px-btn-teal inline-flex h-10 items-center justify-center px-3 font-display text-xs"
                        >
                          Lihat hasil
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate(`/tryout/${pkg.id}`)}
                          className="inline-flex h-10 items-center justify-center rounded-full bg-paper-2 px-3 font-display text-xs text-slate ring-1 ring-paper-line transition-colors hover:bg-white"
                        >
                          Kerjakan ulang
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => navigate(`/tryout/${pkg.id}`)}
                      className="px-btn-gold inline-flex h-11 w-full items-center justify-center gap-2 px-4 font-display text-sm"
                    >
                      <span>Mulai {pkg.code}</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Catatan referensi skor */}
        <div className="rounded-2xl bg-white/6 px-4 py-3.5 text-xs leading-relaxed text-sky-100/80 ring-1 ring-white/12">
          <strong className="text-[#ffd780]">Catatan simulasi:</strong> Skor skala 250–960 dan
          target skor kampus ({targetScore} untuk {campusName}) adalah estimasi latihan untuk
          memetakan perkembangan belajarmu, bukan nilai resmi panitia SNPMB.
        </div>
      </div>
    </div>
  );
}
