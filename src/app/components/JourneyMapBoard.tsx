import { useEffect, useRef } from "react";
import { stagger, waapi } from "animejs";
import { FourStar, IconCheck, IconLock } from "@/lumina-ui";
import {
  TRYOUT_PACKAGES,
  getCampusTargetScore,
  loadTryoutAttempts,
} from "../data/tryouts";
import type { MapSubtestGroup } from "../types";
import {
  PixelBossSprite,
  PixelCampusSprite,
  PixelLandmarkSprite,
} from "./PixelSprites";
import { campusInitials } from "./StorybookWidgets";

// Peta Wilayah Bebas (Modern Indie Hybrid):
// 7 Wilayah Subtes -> bertemu di Gerbang Boss (Tryout UTBK) -> menuju Garis Finish (Gedung Kampus).
const CAMPUS_POS = { x: 50, y: 13 };
const BOSS_POS = { x: 50, y: 40 };
const REGION_POS = [
  { x: 11, y: 46 }, // 1. PU
  { x: 30, y: 52 }, // 2. PBM
  { x: 70, y: 52 }, // 3. PK
  { x: 89, y: 46 }, // 4. PM
  { x: 24, y: 78 }, // 5. PPU
  { x: 50, y: 80 }, // 6. LBI
  { x: 76, y: 78 }, // 7. LBE
];

function displayShort(g: MapSubtestGroup) {
  if (g.name.toLowerCase().includes("inggris")) return "LBE";
  return g.short;
}

export type SubtestDiagnosticMeta = {
  weakCount: number;
  avgPercent: number;
};

/** Peta Wilayah Bebas (Modern Indie Hybrid): sprite bangunan pixel art + bingkai kertas membulat lembut. */
export function JourneyMapBoard({
  groups,
  priorityGroupId,
  diagnosticBySubtest,
  campusName,
  allDone,
  xpPct,
  nextLabel,
  onSelectGroup,
  onStartNext,
  onOpenTryout,
  onOpenEnding,
}: {
  groups: MapSubtestGroup[];
  priorityGroupId: string | null;
  diagnosticBySubtest: Record<string, SubtestDiagnosticMeta>;
  campusName: string;
  allDone: boolean;
  xpPct: number;
  nextLabel: string | null;
  onSelectGroup: (group: MapSubtestGroup) => void;
  onStartNext: () => void;
  onOpenTryout: () => void;
  onOpenEnding: () => void;
}) {
  const W = 1340;
  const H = 760;
  const finishX = (CAMPUS_POS.x / 100) * W;
  const finishY = (CAMPUS_POS.y / 100) * H;
  const bossX = (BOSS_POS.x / 100) * W;
  const bossY = (BOSS_POS.y / 100) * H;

  const tryoutAttempts = Object.values(loadTryoutAttempts());
  const tryoutDoneCount = tryoutAttempts.length;
  const bestTryoutScore =
    tryoutDoneCount > 0 ? Math.max(...tryoutAttempts.map((a) => a.utbkScore)) : null;
  const targetScore = getCampusTargetScore(campusName);
  const bossDefeated = bestTryoutScore !== null && bestTryoutScore >= targetScore;

  // Semua 7 wilayah subtes bertemu di Gerbang Boss (Tryout), lalu dari Boss naik ke Garis Finish Kampus
  const spokes = groups.map((g, i) => {
    const p = REGION_POS[i] ?? { x: 50, y: 50 };
    const sx = (p.x / 100) * W;
    const sy = (p.y / 100) * H;
    const ctrlX = sx + (bossX - sx) * 0.35;
    const ctrlY = sy - (sy - bossY) * 0.55;
    const d = `M ${sx} ${sy} Q ${ctrlX} ${ctrlY}, ${bossX} ${bossY}`;
    const done = g.implemented && g.total > 0 && g.done === g.total;
    const inProgress = g.implemented && g.done > 0 && !done;
    const isPriority = g.id === priorityGroupId;
    return { id: g.id, d, done, inProgress, isPriority, locked: !g.implemented };
  });

  const boardRef = useRef<HTMLDivElement>(null);

  // Anime.js v4 WAAPI-first staggered entrance untuk seluruh node peta (menghormati prefers-reduced-motion)
  useEffect(() => {
    const root = boardRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = root.querySelectorAll<HTMLElement>("[data-map-node]");
    if (nodes.length === 0) return;
    const anim = waapi.animate(nodes, {
      opacity: [0, 1],
      scale: [0.92, 1],
      duration: 520,
      delay: stagger(55),
      ease: "outExpo",
    });
    return () => {
      anim.cancel();
    };
  }, []);

  return (
    <div ref={boardRef} className="px-box-paper relative overflow-hidden">
      {/* Latar peta topografi hangat + jalur independen menuju Kastil Kampus */}
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      >
        <ellipse cx="670" cy="400" rx="560" ry="265" fill="#e8dec9" opacity="0.65" />
        <ellipse cx="670" cy="420" rx="410" ry="185" fill="#dfd2b7" opacity="0.4" />
        <ellipse
          cx="670"
          cy="140"
          rx="220"
          ry="95"
          fill="none"
          stroke="#cbb992"
          strokeWidth="1.5"
          strokeDasharray="6 8"
          opacity="0.7"
        />
        <ellipse
          cx="670"
          cy="390"
          rx="510"
          ry="240"
          fill="none"
          stroke="#cbb992"
          strokeWidth="1.5"
          opacity="0.55"
        />

        {/* Jalur khusus dari Gerbang Boss menuju Garis Finish Kampus */}
        <line
          x1={bossX}
          y1={bossY}
          x2={finishX}
          y2={finishY}
          stroke={bossDefeated ? "#2b8f96" : "#b83b48"}
          strokeWidth="5"
          strokeDasharray={bossDefeated ? "12 8" : "8 8"}
          strokeLinecap="round"
        />

        {spokes.map((s) => (
          <path
            key={s.id}
            d={s.d}
            fill="none"
            stroke={
              s.done
                ? "#2b8f96"
                : s.inProgress || s.isPriority
                  ? "#e09348"
                  : "#cbb992"
            }
            strokeWidth={s.done || s.inProgress || s.isPriority ? "4" : "2.5"}
            strokeDasharray={s.done ? "10 8" : s.locked ? "4 10" : "8 10"}
            strokeOpacity={s.locked ? 0.45 : 0.88}
            strokeLinecap="round"
          />
        ))}
      </svg>

      {/* Mobile (< md): Grid 2 kolom */}
      <div className="relative p-5 md:hidden">
        <p className="inline-flex items-center gap-1.5 rounded-full bg-[#141b3d] px-3.5 py-1 text-xs font-bold text-[#ffd780]">
          <FourStar size={11} className="text-[#f08c4b]" />
          Peta Wilayah UTBK · Bebas Pilih
        </p>
        <p className="mt-2 text-xs text-slate-soft">
          Pilih wilayah subtes mana saja, lalu tantang Boss Tryout untuk menuju kampus impianmu.
        </p>

        {/* Kartu Boss Tryout (Mobile) */}
        <button
          type="button"
          data-tour="boss-tryout"
          onClick={onOpenTryout}
          className="mt-4 flex w-full items-center gap-3.5 rounded-2xl bg-[#1a1430] p-3.5 text-left text-[#fff6e0] ring-2 ring-[#f5b841]/70 shadow-md"
        >
          <PixelBossSprite defeated={bossDefeated} className="h-11 w-14 shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[#9f2b36] px-2 py-0.5 text-[10px] font-bold text-[#ffd780]">
              Boss · Tryout UTBK
            </span>
            <p className="mt-0.5 font-display text-sm text-paper">
              {bestTryoutScore !== null
                ? `Skor terbaik: ${bestTryoutScore}`
                : "Tantang Gerbang Tryout"}
            </p>
            <p className="text-[11px] text-[#fff1c4]/80 tabular-nums">
              {tryoutDoneCount}/{TRYOUT_PACKAGES.length} paket selesai · Buka →
            </p>
          </div>
        </button>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {groups.map((g) => {
            const short = displayShort(g);
            const locked = !g.implemented;
            const done = g.implemented && g.total > 0 && g.done === g.total;
            const isPriority = g.id === priorityGroupId;
            const diag = diagnosticBySubtest[g.name];
            const spriteStatus = locked ? "locked" : done ? "done" : "active";
            return (
              <button
                key={g.id}
                type="button"
                disabled={locked}
                onClick={() => onSelectGroup(g)}
                className={`relative flex flex-col items-center rounded-2xl p-3 text-center ${
                  locked
                    ? "cursor-default border border-dashed border-[#cbb992] bg-[#ece5d8]/85 opacity-80"
                    : isPriority
                      ? "px-card-paper ring-2 ring-[#f5b841]"
                      : "px-card-paper"
                }`}
              >
                {done && (
                  <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-teal-600 text-white ring-2 ring-[#faf7f0]">
                    <IconCheck className="size-3.5" />
                  </span>
                )}
                {locked && (
                  <span className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#9c9484] text-white ring-2 ring-[#faf7f0]">
                    <IconLock className="size-3" />
                  </span>
                )}
                <PixelLandmarkSprite short={short} status={spriteStatus} className="h-12 w-14" />
                <span className="mt-1 font-display text-sm text-slate">{short}</span>
                <span className="line-clamp-2 text-[11px] leading-tight text-slate-mute">
                  {g.name}
                </span>
                {diag && diag.weakCount > 0 && !done && (
                  <span className="mt-1 rounded-md bg-ruby-soft px-1.5 py-0.5 text-[10px] font-bold text-ruby">
                    {diag.weakCount} perlu diperkuat
                  </span>
                )}
                <span
                  className={`mt-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                    locked
                      ? "bg-paper-2 text-slate-mute"
                      : done
                        ? "bg-teal-100 text-teal-800"
                        : "bg-gold-soft text-[#8a5320]"
                  }`}
                >
                  {locked ? "Segera hadir" : `${g.done}/${g.total} bab`}
                </span>
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={allDone ? onOpenEnding : onStartNext}
          className="px-btn-teal mt-4 inline-flex h-12 w-full items-center justify-center gap-2 px-5 font-display text-sm"
        >
          <FourStar size={12} className="text-[#ffd780]" />
          <span>{allDone ? "Buka layar akhir" : nextLabel ?? "Mulai petualangan"}</span>
          <span aria-hidden="true">→</span>
        </button>
      </div>

      {/* Desktop & Tablet (md+): Peta Wilayah Lebar Penuh */}
      <div className="relative hidden h-[680px] w-full md:block lg:h-[760px]">
        <div className="pointer-events-none absolute top-6 left-7 z-10">
          <p className="inline-flex items-center gap-1.5 rounded-full bg-[#141b3d] px-3.5 py-1.5 text-xs font-bold text-[#ffd780] shadow-sm">
            <FourStar size={11} className="text-[#f08c4b]" />
            Peta Wilayah UTBK · Bebas Pilih Subtes
          </p>
          <p className="mt-2 max-w-[260px] text-xs leading-snug text-slate-soft">
            Taklukkan wilayah subtes, kalahkan Boss Tryout di gerbang tengah, dan capai kampus
            impianmu.
          </p>
        </div>

        {/* Garis Finish: Gedung Ikonik Kampus Tujuan di tengah atas */}
        <button
          type="button"
          data-tour="finish-campus"
          data-map-node
          onClick={allDone ? onOpenEnding : onStartNext}
          style={{
            left: `${CAMPUS_POS.x}%`,
            top: `${CAMPUS_POS.y}%`,
          }}
          className="px-box-dark group absolute z-20 flex w-[184px] -translate-x-1/2 -translate-y-1/2 flex-col items-center bg-[#141b3d] px-3 pt-2.5 pb-2.5 text-center text-[#fff6e0] transition-transform duration-150 hover:z-30 hover:-translate-y-[54%] lg:w-[204px]"
        >
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#f5b841] px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap text-[#141b3d] shadow">
            Garis Finish
          </span>
          <PixelCampusSprite campus={campusName} allDone={allDone} className="h-12 w-18" />
          <span className="mt-0.5 font-display text-sm text-[#ffd780]">
            {campusInitials(campusName || "PTN")}
          </span>
          <span className="mt-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-[#fff6e0] tabular-nums">
            Progres · {xpPct}%
          </span>
        </button>

        {/* Gerbang Boss: Tryout UTBK di tengah peta (sebelum Garis Finish) */}
        <button
          type="button"
          data-tour="boss-tryout"
          data-map-node
          onClick={onOpenTryout}
          style={{
            left: `${BOSS_POS.x}%`,
            top: `${BOSS_POS.y}%`,
          }}
          className={`group absolute z-20 flex w-[172px] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl px-3 pt-3 pb-3 text-center text-[#fff6e0] shadow-lg transition-transform duration-150 hover:z-30 hover:-translate-y-[54%] lg:w-[192px] ${
            bossDefeated
              ? "bg-[#12363d] ring-2 ring-[#5fc9c2]"
              : "bg-[#22142b] ring-2 ring-[#e05260]"
          }`}
        >
          <span
            className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-2.5 py-0.5 text-[10px] font-bold whitespace-nowrap shadow ${
              bossDefeated
                ? "bg-teal-600 text-white"
                : "bg-[#b83240] text-[#ffd780]"
            }`}
          >
            {bossDefeated ? "Boss Ditaklukkan" : "Boss · Tryout UTBK"}
          </span>

          <PixelBossSprite defeated={bossDefeated} className="h-11 w-15" />
          <span className="mt-1 font-display text-sm leading-tight text-[#ffd780]">
            Tryout UTBK
          </span>
          <span className="mt-0.5 text-[11px] leading-tight text-[#fff1c4]/80 tabular-nums">
            {bestTryoutScore !== null
              ? `Skor terbaik · ${bestTryoutScore}`
              : `${TRYOUT_PACKAGES.length} paket simulasi CBT`}
          </span>
          <span className="mt-1.5 rounded-full bg-[#ffd780]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#ffd780] ring-1 ring-[#ffd780]/35 tabular-nums">
            {tryoutDoneCount > 0
              ? `${tryoutDoneCount}/${TRYOUT_PACKAGES.length} selesai · Buka →`
              : "Tantang Boss →"}
          </span>
        </button>

        {/* Seluruh 7 Wilayah Subtes (Sprite Pixel Art di atas kartu lembut) */}
        {groups.map((g, i) => {
          const pos = REGION_POS[i] ?? { x: 50, y: 50 };
          const short = displayShort(g);
          const locked = !g.implemented;
          const done = g.implemented && g.total > 0 && g.done === g.total;
          const isPriority = g.id === priorityGroupId;
          const diag = diagnosticBySubtest[g.name];
          const spriteStatus = locked ? "locked" : done ? "done" : "active";

          return (
            <button
              key={g.id}
              type="button"
              data-tour={isPriority || (!priorityGroupId && i === 0) ? "subtest-map" : undefined}
              data-map-node
              disabled={locked}
              onClick={() => onSelectGroup(g)}
              style={{
                left: `${pos.x}%`,
                top: `${pos.y}%`,
              }}
              className={`group absolute z-10 flex w-[152px] -translate-x-1/2 -translate-y-1/2 flex-col items-center px-3 pt-2 pb-2.5 text-center transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] lg:w-[174px] ${
                locked
                  ? "cursor-default rounded-2xl border border-dashed border-[#c5b38c] bg-[#f1eadc]/90 opacity-85"
                  : isPriority
                    ? "px-card-paper z-20 ring-2 ring-[#f5b841] hover:z-30 hover:-translate-y-[54%]"
                    : "px-card-paper hover:z-30 hover:-translate-y-[54%]"
              }`}
            >
              {isPriority && (
                <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded-full bg-[#141b3d] px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-[#ffd780] shadow">
                  {diag && diag.weakCount > 0 ? "Prioritas diagnostik" : "Disarankan"}
                </span>
              )}

              {done && (
                <span
                  className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-teal-600 text-white ring-2 ring-[#faf7f0]"
                  aria-label="Subtes selesai"
                >
                  <IconCheck className="size-3.5" />
                </span>
              )}

              {locked && (
                <span
                  className="absolute -top-2 -right-2 grid size-6 place-items-center rounded-full bg-[#9c9484] text-white ring-2 ring-[#faf7f0]"
                  aria-label="Segera hadir"
                >
                  <IconLock className="size-3" />
                </span>
              )}

              <PixelLandmarkSprite short={short} status={spriteStatus} />

              <span
                className={`mt-1 font-display text-sm leading-tight ${
                  locked ? "text-slate-mute" : "text-slate"
                }`}
              >
                {short}
              </span>
              <span className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-slate-mute">
                {g.name}
              </span>

              {diag && diag.weakCount > 0 && !done && !locked && (
                <span className="mt-1 rounded-md bg-ruby-soft px-2 py-0.5 text-[11px] font-bold text-ruby tabular-nums">
                  {diag.weakCount} perlu diperkuat
                </span>
              )}

              <span
                className={`mt-1.5 rounded-md px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                  locked
                    ? "bg-paper-2 text-slate-mute"
                    : done
                      ? "bg-teal-100 text-teal-800"
                      : isPriority
                        ? "bg-gold-soft text-[#8a5320]"
                        : "bg-paper-2 text-slate-soft"
                }`}
              >
                {locked ? "Segera hadir" : `${g.done}/${g.total} bab · Buka →`}
              </span>
            </button>
          );
        })}

        {/* Bar bawah peta: Tombol Teal lembut + Legenda */}
        <div className="absolute right-7 bottom-5 left-7 z-20 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={allDone ? onOpenEnding : onStartNext}
            className="px-btn-teal inline-flex h-12 items-center gap-2.5 px-6 font-display text-sm"
          >
            <FourStar size={12} className="text-[#ffd780]" />
            <span>{allDone ? "Buka layar akhir" : nextLabel ?? "Mulai petualangan"}</span>
            <span aria-hidden="true">→</span>
          </button>

          <span className="inline-flex items-center gap-2.5 rounded-full bg-[#faf7f0]/95 px-4 py-1.5 text-xs text-slate-soft ring-1 ring-[#d8c9a3]">
            <span className="inline-block size-2.5 rounded-full bg-teal-600" /> Selesai
            <span className="ml-1 inline-block size-2.5 rounded-full bg-[#e09348]" /> Terbuka /
            Prioritas
            <span className="ml-1 inline-block size-2.5 rounded-full bg-[#9c9484]" /> Segera hadir
          </span>
        </div>
      </div>
    </div>
  );
}
