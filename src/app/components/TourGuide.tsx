import { useCallback, useEffect, useState } from "react";
import { motion } from "motion/react";
import { FourStar, IconClose } from "@/lumina-ui";

export type TourStep = {
  id: string;
  selector: string;
  title: string;
  body: string;
};

const TOUR_STEPS: TourStep[] = [
  {
    id: "campus-bar",
    selector: '[data-tour="campus-bar"]',
    title: "Target & Bar Kampus Impian",
    body: "Di sini tampil kampus impian, jurusan, dan bar XP belajarmu. Setiap bab yang kamu selesaikan akan mengisi bar ini sampai Siap UTBK.",
  },
  {
    id: "subtest-map",
    selector: '[data-tour="subtest-map"]',
    title: "Peta Wilayah Bebas & Pin Diagnostik",
    body: "Semua subtes aktif terbuka bebas—kamu boleh mulai dari subtes mana saja. Pin Prioritas Diagnostik menandai materi terlemahmu dari tes diagnostik.",
  },
  {
    id: "boss-tryout",
    selector: '[data-tour="boss-tryout"]',
    title: "Gerbang Boss: Tryout UTBK",
    body: "Semua jalur subtes bertemu di Gerbang Boss ini. Klik untuk menantang simulasi CBT ber-timer dan bandingkan skor UTBK-mu dengan target kampus.",
  },
  {
    id: "finish-campus",
    selector: '[data-tour="finish-campus"]',
    title: "Garis Finish: Gedung Kampus",
    body: "Ini garis finish perjalananmu! Taklukkan bab di peta wilayah dan kalahkan Boss Tryout untuk mencapai gedung kampus impianmu.",
  },
  {
    id: "main-nav",
    selector: '[data-tour="main-nav"]',
    title: "Menu Navigasi Cepat",
    body: "Gunakan menu ini untuk berpindah antara Peta, Tryout, Pohon Skill, Logbook catatan belajar, Peta Kelemahan, dan Rekomendasi Kampus.",
  },
];

export const TOUR_STORAGE_KEY = "lumina-tour-done-v1";

type Rect = { top: number; left: number; width: number; height: number };

function findVisibleTarget(selector: string): HTMLElement | null {
  const nodes = document.querySelectorAll<HTMLElement>(selector);
  for (const el of nodes) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

export function TourGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<Rect | null>(null);

  const step = TOUR_STEPS[stepIndex]!;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const finish = useCallback(() => {
    try {
      window.localStorage.setItem(TOUR_STORAGE_KEY, "1");
    } catch {
      /* noop */
    }
    setStepIndex(0);
    onClose();
  }, [onClose]);

  const measure = useCallback(() => {
    const el = findVisibleTarget(step.selector);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = 8;
    setRect({
      top: Math.max(8, r.top - pad),
      left: Math.max(8, r.left - pad),
      width: Math.min(window.innerWidth - 16, r.width + pad * 2),
      height: r.height + pad * 2,
    });
  }, [step.selector]);

  // Reset ke langkah pertama saat dibuka
  useEffect(() => {
    if (open) setStepIndex(0);
  }, [open]);

  // Scroll elemen target ke tengah layar lalu ukur posisinya
  useEffect(() => {
    if (!open) return;
    const el = findVisibleTarget(step.selector);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    }
    measure();
    const t1 = window.setTimeout(measure, 180);
    const t2 = window.setTimeout(measure, 420);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [open, step.selector, measure]);

  // Shortcut keyboard: Esc, ArrowLeft, ArrowRight
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
      if (e.key === "ArrowRight") {
        if (isLast) finish();
        else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
      }
      if (e.key === "ArrowLeft" && !isFirst) {
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, isFirst, isLast, finish]);

  if (!open) return null;

  // Hitung posisi tooltip agar selalu nyaman & tidak terpotong layar
  const cardW = Math.min(window.innerWidth - 32, 360);
  const estCardH = 220;
  let tooltipStyle: React.CSSProperties;

  if (rect) {
    const spaceBelow = window.innerHeight - (rect.top + rect.height);
    const placeBelow = spaceBelow >= estCardH + 20 || rect.top < estCardH + 20;
    const top = placeBelow
      ? Math.min(window.innerHeight - estCardH - 16, rect.top + rect.height + 14)
      : Math.max(16, rect.top - estCardH - 14);
    const idealLeft = rect.left + rect.width / 2 - cardW / 2;
    const left = Math.max(16, Math.min(window.innerWidth - cardW - 16, idealLeft));
    tooltipStyle = { top, left, width: cardW };
  } else {
    tooltipStyle = {
      top: "50%",
      left: "50%",
      transform: "translate(-50%, -50%)",
      width: cardW,
    };
  }

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-guide-title"
    >
      {/* Latar gelap saat target tidak ditemukan */}
      {!rect && (
        <div
          className="absolute inset-0 bg-[#090e26]/75 backdrop-blur-[1px]"
          onClick={finish}
        />
      )}

      {/* Spotlight cutout di sekitar elemen target */}
      {rect && (
        <>
          <div
            className="pointer-events-none fixed rounded-2xl ring-2 ring-[#ffd780] transition-all duration-300 ease-out"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: "0 0 0 9999px rgba(9, 14, 38, 0.76), 0 0 28px rgba(255, 215, 128, 0.35)",
            }}
            aria-hidden="true"
          />
          {/* Klik di luar tooltip menutup tur */}
          <div className="fixed inset-0" onClick={finish} aria-hidden="true" />
        </>
      )}

      {/* Kartu Tooltip Panduan dengan transisi spring Motion.dev */}
      <motion.div
        key={step.id}
        initial={{ opacity: 0, y: 8, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 340, damping: 26 }}
        style={tooltipStyle}
        className="px-box-paper fixed z-10 p-5 text-slate shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141b3d] px-2.5 py-0.5 text-[11px] font-bold text-[#ffd780] tabular-nums">
            <FourStar size={10} className="text-[#f08c4b]" />
            Panduan · {stepIndex + 1}/{TOUR_STEPS.length}
          </span>
          <button
            type="button"
            onClick={finish}
            aria-label="Tutup panduan"
            className="grid size-7 place-items-center rounded-full bg-paper-2 text-slate-soft ring-1 ring-paper-line hover:bg-white hover:text-slate"
          >
            <IconClose className="size-4" />
          </button>
        </div>

        <h2 id="tour-guide-title" className="mt-3 font-display text-lg leading-snug text-slate">
          {step.title}
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-soft">{step.body}</p>

        {/* Indikator titik langkah */}
        <div className="mt-4 flex items-center gap-1.5" aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <span
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIndex ? "w-5 bg-[#1f7a82]" : "w-1.5 bg-[#d8c9a3]"
              }`}
            />
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-2 border-t border-paper-line pt-3.5">
          <button
            type="button"
            onClick={finish}
            className="text-xs font-bold text-slate-mute hover:text-slate"
          >
            Lewati
          </button>

          <div className="flex items-center gap-2">
            {!isFirst && (
              <button
                type="button"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="inline-flex h-9 items-center rounded-full bg-paper-2 px-3.5 text-xs font-bold text-slate ring-1 ring-paper-line hover:bg-white"
              >
                ← Kembali
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) finish();
                else setStepIndex((i) => Math.min(TOUR_STEPS.length - 1, i + 1));
              }}
              className="px-btn-teal inline-flex h-9 items-center px-4 font-display text-xs"
            >
              {isLast ? "Selesai ✓" : "Lanjut →"}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
