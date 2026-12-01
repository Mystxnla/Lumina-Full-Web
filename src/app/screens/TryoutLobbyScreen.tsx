import { useMemo } from "react";
import { motion } from "motion/react";
import { useNavigate } from "react-router";
import { Button, FourStar, IconCheck } from "@/lumina-ui";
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
  Pemula: "text-[#5fc9c2]",
  Menengah: "text-[#ffd780]",
  Tantangan: "text-[#f28b82]",
} as const;

export function TryoutLobbyScreen() {
  const navigate = useNavigate();
  const map = useApi(() => api.getMap(), [], { cacheKey: "map" });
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
            decoding="async"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#111834]/95 via-[#111834]/78 to-[#111834]/35" />
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#111834] to-transparent" />
        </div>

        <div className="relative mx-auto flex max-w-[1380px] flex-col gap-5 px-4 py-7 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <CampusCrestSticker campusName={campusName} />
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffd780]">
                <FourStar size={12} className="text-[#ffd780]" />
                Simulasi CBT UTBK-SNBT
              </p>
              <h1 className="mt-1 text-2xl leading-tight text-paper sm:text-3xl">
                Tryout UTBK Nala
              </h1>
              <p className="mt-0.5 truncate text-sm text-[#e3eefb]/85">
                Target: <strong className="text-paper">{campusName}</strong>
                {majorName ? ` · ${majorName}` : ""}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            <div className="rounded-2xl bg-[#141b3d] px-4 py-3 text-center shadow-[inset_0_0_0_1px_rgba(148,195,242,0.16)]">
              <p className="text-[11px] text-sky-100/70">Target skor</p>
              <p className="mt-0.5 font-display text-xl text-[#ffd780] tabular-nums">
                {targetScore}
              </p>
            </div>
            <div className="rounded-2xl bg-[#141b3d] px-4 py-3 text-center shadow-[inset_0_0_0_1px_rgba(148,195,242,0.16)]">
              <p className="text-[11px] text-sky-100/70">Skor tertinggi</p>
              <p className="mt-0.5 font-display text-xl text-paper tabular-nums">
                {bestScore ?? "—"}
              </p>
            </div>
            <div className="rounded-2xl bg-[#141b3d] px-4 py-3 text-center shadow-[inset_0_0_0_1px_rgba(148,195,242,0.16)]">
              <p className="text-[11px] text-sky-100/70">Selesai</p>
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
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex flex-col justify-between overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-5 text-paper shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)] sm:p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 font-display text-xs tracking-wide text-[#ffd780]">
                      <FourStar size={13} className="text-[#ffd780]" />
                      {pkg.code}
                    </span>
                    <span className={`text-xs font-semibold ${LEVEL_TONE[pkg.level]}`}>
                      {pkg.level}
                    </span>
                  </div>

                  <h2 className="mt-3 font-display text-xl leading-snug text-paper">
                    {pkg.title}
                  </h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-sky-100/70">{pkg.subtitle}</p>

                  <dl className="mt-5 grid grid-cols-2 gap-4 border-y border-white/[0.08] py-3 text-xs">
                    <div>
                      <dt className="text-sky-100/55">Jumlah soal</dt>
                      <dd className="mt-0.5 font-display text-sm text-paper tabular-nums">
                        {pkg.questions.length} soal
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sky-100/55">Durasi CBT</dt>
                      <dd className="mt-0.5 font-display text-sm text-paper tabular-nums">
                        {pkg.durationMinutes} menit
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-3 text-xs text-sky-100/55">
                    PU · PBM · PK · PM
                  </p>
                </div>

                <div className="mt-5 pt-2">
                  {done ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                        <div>
                          <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#5fc9c2]">
                            <IconCheck className="size-3.5" /> Selesai dikerjakan
                          </p>
                          <p className="mt-0.5 text-xs text-sky-100/60 tabular-nums">
                            Benar {done.correctCount}/{done.totalCount} soal
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-2xl leading-none text-[#ffd780] tabular-nums">
                            {done.utbkScore}
                          </p>
                          <p
                            className={`mt-1 text-[11px] font-semibold tabular-nums ${
                              diff !== null && diff >= 0 ? "text-[#5fc9c2]" : "text-[#f28b82]"
                            }`}
                          >
                            {diff !== null && diff >= 0
                              ? `+${diff} di atas target`
                              : `${diff} dari target`}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          size="sm"
                          icon="none"
                          onClick={() => navigate(`/tryout/${pkg.id}?hasil=1`)}
                        >
                          Lihat hasil
                        </Button>
                        <Button
                          size="sm"
                          icon="none"
                          variant="ghost-light"
                          onClick={() => navigate(`/tryout/${pkg.id}`)}
                        >
                          Ulangi
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button
                      size="sm"
                      icon="none"
                      className="w-full"
                      onClick={() => navigate(`/tryout/${pkg.id}`)}
                    >
                      Mulai {pkg.code} →
                    </Button>
                  )}
                </div>
              </motion.article>
            );
          })}
        </div>

        {/* Catatan referensi skor */}
        <div className="rounded-2xl bg-[#121a3b]/70 px-4 py-3.5 text-xs leading-relaxed text-sky-100/75 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
          <strong className="text-[#ffd780]">Catatan simulasi:</strong> Skor skala 250–960 dan
          target skor kampus ({targetScore} untuk {campusName}) adalah estimasi latihan untuk
          memetakan perkembangan belajarmu, bukan nilai resmi panitia SNPMB.
        </div>
      </div>
    </div>
  );
}
