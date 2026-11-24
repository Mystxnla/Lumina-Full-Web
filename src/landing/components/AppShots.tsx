import {
  AnswerOption,
  FourStar,
  IconChart,
  IconCheck,
  IconIsland,
  IconLock,
  ProgressBar,
  XRayCard,
} from "@/lumina-ui";
import { PixelCastleSprite, PixelLandmarkSprite } from "@/app/components/PixelSprites";

/*
  Cuplikan statis tampilan desktop aplikasi untuk landing page.
  Dirancang di ukuran 1280 x 800, lalu dikecilkan oleh ScaledFrame. Datanya contoh, tidak memanggil API.
*/

export const SHOT_W = 1280;
export const SHOT_H = 800;

function MiniSidebar({ active }: { active: "peta" | "kelemahan" }) {
  return (
    <aside className="flex h-full w-[250px] shrink-0 flex-col gap-6 bg-gradient-to-b from-night-950 to-night-800 px-5 pt-6 pb-5 text-paper">
      <p className="flex items-center gap-2 font-display text-2xl">
        <FourStar size={20} className="text-gold" /> Lumina
      </p>
      <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">Tujuan</p>
        <p className="mt-1 font-display leading-tight">Institut Teknologi Bandung</p>
        <p className="text-sm text-sky-100/75">Teknik Informatika</p>
        <ProgressBar className="mt-4" label="Bar kampus" value={170} max={450} tone="gold" dark />
      </div>
      <ul className="space-y-1">
        {[
          ["peta", "Peta perjalanan", IconIsland],
          ["kelemahan", "Peta kelemahan", IconChart],
        ].map(([key, label, Icon]) => {
          const I = Icon as typeof IconIsland;
          return (
            <li
              key={key as string}
              className={`flex h-12 items-center gap-3 rounded-xl px-3 font-display ${active === key ? "bg-paper-2 text-slate" : "text-paper/80"}`}
            >
              <I className="size-5" /> {label as string}
            </li>
          );
        })}
      </ul>
      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-gold-deep to-gold font-display text-night-950">
          A
        </span>
        <div>
          <p className="font-display">Aruna</p>
          <p className="text-xs text-sky-100/65">demo@lumina.id</p>
        </div>
      </div>
    </aside>
  );
}

const SHOT_REGIONS = [
  { short: "PU", name: "Penalaran Umum", progress: "3/3 bab", x: 15, y: 45, status: "done" as const },
  { short: "PBM", name: "Pemahaman Bacaan", progress: "2/2 bab", x: 38, y: 49, status: "done" as const },
  { short: "PK", name: "Pengetahuan Kuantitatif", progress: "2/2 bab", x: 62, y: 49, status: "done" as const },
  { short: "PM", name: "Penalaran Matematika", progress: "1/2 bab", x: 85, y: 45, status: "active" as const, priority: true },
  { short: "PPU", name: "Pemahaman Umum", progress: "Segera hadir", x: 26, y: 78, status: "locked" as const },
  { short: "LBI", name: "Literasi B. Indonesia", progress: "Segera hadir", x: 50, y: 80, status: "locked" as const },
  { short: "LBE", name: "Literasi B. Inggris", progress: "Segera hadir", x: 74, y: 78, status: "locked" as const },
];

/** Peta Wilayah Bebas 7 subtes bergaya Modern Indie Hybrid (16-bit Pixel Art). */
export function MapShot() {
  return (
    <div className="pixel-sky-bg flex h-full w-full flex-col text-paper">
      {/* Top bar aplikasi */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#0e142d] px-6">
        <div className="flex items-center gap-3">
          <FourStar size={16} className="text-[#ffd780]" />
          <span className="font-display text-xl text-paper">Lumina</span>
          <span className="rounded-full bg-white/5 px-3 py-1 text-xs text-sky-100/80 ring-1 ring-white/10">
            Institut Teknologi Bandung · <strong className="text-[#ffd780]">740/810 XP</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-xs font-display">
          <span className="rounded-full bg-paper-2 px-3.5 py-1.5 text-slate">Peta</span>
          <span className="px-3 py-1.5 text-paper/75">Skill</span>
          <span className="px-3 py-1.5 text-paper/75">Logbook</span>
          <span className="px-3 py-1.5 text-paper/75">Kelemahan</span>
        </div>
      </div>

      {/* Strip header ilustrasi pixel art */}
      <div className="relative flex items-center justify-between overflow-hidden border-b border-white/10 px-8 py-4">
        <img
          src="/images/pixel-banner.jpg"
          alt=""
          className="pixel-art absolute inset-0 h-full w-full object-cover object-right opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#111834]/95 via-[#111834]/75 to-[#111834]/20" />
        <div className="relative flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-[#141b3d] font-display text-sm text-[#ffd780] ring-1 ring-[#ffd780]/40">
            ITB
          </span>
          <div>
            <p className="font-display text-lg leading-tight text-paper">
              Institut Teknologi Bandung
            </p>
            <p className="text-xs text-sky-100/80">Teknik Informatika · Cendekia · 8/9 bab</p>
          </div>
        </div>
        <div className="relative w-64 rounded-xl bg-[#141b3d]/85 p-3 ring-1 ring-white/15">
          <ProgressBar label="Bar kampus" value={740} max={810} tone="gold" dark />
        </div>
      </div>

      {/* Papan Peta Wilayah Bebas */}
      <div className="flex-1 p-5">
        <div className="px-box-paper relative h-full w-full overflow-hidden">
          <svg
            viewBox="0 0 1200 540"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <ellipse cx="600" cy="300" rx="500" ry="205" fill="#e8dec9" opacity="0.65" />
            {SHOT_REGIONS.map((r) => {
              const sx = (r.x / 100) * 1200;
              const sy = (r.y / 100) * 540;
              const hx = 600;
              const hy = 95;
              const cx = sx + (hx - sx) * 0.25;
              const cy = sy - (sy - hy) * 0.65;
              return (
                <path
                  key={r.short}
                  d={`M ${sx} ${sy} Q ${cx} ${cy}, ${hx} ${hy}`}
                  fill="none"
                  stroke={
                    r.status === "done"
                      ? "#2b8f96"
                      : r.status === "active"
                        ? "#e09348"
                        : "#cbb992"
                  }
                  strokeWidth={r.status === "locked" ? "2.5" : "4"}
                  strokeDasharray="8 8"
                  strokeOpacity={r.status === "locked" ? 0.5 : 0.9}
                />
              );
            })}
          </svg>

          {/* Kastil Kampus Tujuan di tengah atas */}
          <div
            className="px-box-dark absolute z-20 flex w-36 flex-col items-center bg-[#141b3d] px-3 py-2 text-center"
            style={{ left: "50%", top: "17%", transform: "translate(-50%, -50%)" }}
          >
            <PixelCastleSprite allDone={false} className="h-12 w-16" />
            <span className="font-display text-xs text-[#ffd780]">ITB · 91%</span>
          </div>

          {/* 7 Wilayah Subtes Pixel */}
          {SHOT_REGIONS.map((r) => (
            <div
              key={r.short}
              className={`absolute z-10 flex w-36 flex-col items-center px-2.5 py-2 text-center ${
                r.status === "locked"
                  ? "rounded-2xl border border-dashed border-[#c5b38c] bg-[#f1eadc]/90 opacity-85"
                  : r.priority
                    ? "px-card-paper ring-2 ring-[#f5b841]"
                    : "px-card-paper"
              }`}
              style={{ left: `${r.x}%`, top: `${r.y}%`, transform: "translate(-50%, -50%)" }}
            >
              {r.priority && (
                <span className="absolute -top-5 rounded-full bg-[#141b3d] px-2 py-0.5 text-[10px] font-bold text-[#ffd780]">
                  Prioritas diagnostik
                </span>
              )}
              {r.status === "done" && (
                <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-teal-600 text-white ring-2 ring-[#faf7f0]">
                  <IconCheck className="size-3" />
                </span>
              )}
              {r.status === "locked" && (
                <span className="absolute -top-2 -right-2 grid size-5 place-items-center rounded-full bg-[#9c9484] text-white ring-2 ring-[#faf7f0]">
                  <IconLock className="size-2.5" />
                </span>
              )}
              <PixelLandmarkSprite short={r.short} status={r.status} className="h-11 w-14" />
              <span className="mt-0.5 font-display text-xs text-slate">{r.short}</span>
              <span className="truncate text-[10px] text-slate-mute">{r.name}</span>
              <span
                className={`mt-1 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                  r.status === "done"
                    ? "bg-teal-100 text-teal-800"
                    : r.status === "active"
                      ? "bg-gold-soft text-[#8a5320]"
                      : "bg-paper-2 text-slate-mute"
                }`}
              >
                {r.progress}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Latsol desktop dengan laci X-Ray Kesalahan terbuka. */
export function LatsolShot() {
  return (
    <div className="relative flex h-full w-full flex-col bg-paper">
      <header className="border-b border-paper-line px-10 py-4">
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
          Penalaran Deduktif · Tahap 2
        </p>
        <p className="font-display text-2xl text-slate">Latsol</p>
      </header>
      <div className="mx-auto w-full max-w-3xl px-10 py-8">
        <ProgressBar label="Soal 1 dari 5" value={1} max={5} showValue={false} />
        <div className="mt-5 rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
            Silogisme
          </p>
          <p className="mt-2 font-display text-lg text-slate">
            Semua peserta lomba membawa kartu. Sebagian peserta lomba adalah siswa SMA. Kesimpulan
            yang pasti benar adalah...
          </p>
        </div>
        <div className="mt-4 space-y-2.5">
          <AnswerOption letter="A" state="wrong">
            Semua siswa SMA membawa kartu
          </AnswerOption>
          <AnswerOption letter="B" state="correct">
            Sebagian siswa SMA membawa kartu
          </AnswerOption>
          <AnswerOption letter="C">Semua yang membawa kartu adalah peserta</AnswerOption>
          <AnswerOption letter="D">Tidak ada siswa SMA yang membawa kartu</AnswerOption>
        </div>
      </div>
      <div className="absolute inset-0 bg-night-950/55" />
      <aside className="absolute inset-y-0 right-0 w-[470px] rounded-l-[28px] bg-paper-2 p-7">
        <XRayCard
          yourAnswer="Semua siswa SMA membawa kartu"
          correctAnswer="Sebagian siswa SMA membawa kartu"
          misconception={'Menganggap "sebagian" sama dengan "semua".'}
          explanation="Siswa SMA yang menjadi peserta pasti membawa kartu, tetapi itu hanya sebagian siswa SMA."
          subtopic="Silogisme"
        />
      </aside>
    </div>
  );
}

const weak = [
  {
    name: "Silogisme",
    sub: "Penalaran Umum",
    pct: 0,
    tone: "bg-ruby",
    label: "Perlu diperkuat",
    text: "text-ruby",
  },
  {
    name: "Implikasi",
    sub: "Penalaran Umum",
    pct: 50,
    tone: "bg-ruby",
    label: "Perlu diperkuat",
    text: "text-ruby",
  },
  {
    name: "Kehematan",
    sub: "Pemahaman Bacaan dan Menulis",
    pct: 50,
    tone: "bg-ruby",
    label: "Perlu diperkuat",
    text: "text-ruby",
  },
  {
    name: "Pola bilangan",
    sub: "Penalaran Umum",
    pct: 75,
    tone: "bg-gold-deep",
    label: "Cukup",
    text: "text-gold-deep",
  },
  {
    name: "Persentase",
    sub: "Penalaran Umum",
    pct: 100,
    tone: "bg-teal-600",
    label: "Kuat",
    text: "text-teal-600",
  },
];

/** Peta kelemahan desktop. */
export function WeaknessShot() {
  return (
    <div className="flex h-full w-full">
      <MiniSidebar active="kelemahan" />
      <div className="flex-1 bg-paper">
        <header className="border-b border-paper-line px-8 py-4">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
            Hasil diagnostik
          </p>
          <p className="font-display text-2xl text-slate">Peta kelemahan</p>
        </header>
        <div className="grid grid-cols-[300px_1fr] gap-6 p-8">
          <div className="rounded-2xl bg-gradient-to-br from-night-900 to-night-700 p-6 text-paper">
            <p className="text-xs font-bold tracking-[0.2em] text-gold uppercase">Ringkasan</p>
            <p className="mt-1 font-display text-3xl leading-tight">3 submateri perlu diperkuat</p>
            <p className="mt-2 text-sm text-sky-100/80">Diurutkan dari yang paling lemah.</p>
          </div>
          <ul className="space-y-2.5">
            {weak.map((w) => (
              <li key={w.name} className="rounded-2xl bg-white/70 px-4 py-3 ring-1 ring-paper-line">
                <div className="flex justify-between">
                  <div>
                    <p className="font-display text-slate">{w.name}</p>
                    <p className="text-xs text-slate-mute">{w.sub}</p>
                  </div>
                  <span className={`text-xs font-bold ${w.text}`}>{w.label}</span>
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-paper-2 ring-1 ring-paper-line">
                    <div
                      className={`h-full rounded-full ${w.tone}`}
                      style={{ width: `${Math.max(w.pct, 4)}%` }}
                    />
                  </div>
                  <span className="w-10 text-right text-sm font-bold text-slate">{w.pct}%</span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
