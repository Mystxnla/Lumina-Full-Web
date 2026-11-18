import {
  AnswerOption,
  Castle,
  FourStar,
  GoldStar,
  IconChart,
  IconIsland,
  IslandArt,
  ProgressBar,
  StageRow,
  StarDust,
  StarRating,
  XRayCard,
  type IslandTone,
} from "@/lumina-ui";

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

const islands: {
  title: string;
  tone: IslandTone;
  x: number;
  y: number;
  stars?: number;
  label: string;
}[] = [
  { title: "Penalaran Deduktif", tone: "done", x: 50, y: 640, stars: 3, label: "" },
  { title: "Penalaran Induktif", tone: "done", x: 26, y: 500, stars: 2, label: "" },
  { title: "Penalaran Kuantitatif", tone: "active", x: 72, y: 360, label: "Kamu di sini" },
  { title: "Boss PU", tone: "boss", x: 46, y: 225, label: "Boss" },
];

function MiniMapArea() {
  return (
    <div className="relative h-full flex-1 overflow-hidden bg-gradient-to-b from-night-950 via-night-900 to-night-700">
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 700 800" aria-hidden="true">
        <StarDust width={700} height={800} count={90} seed={3} />
        <GoldStar x={570} y={190} size={55} />
        <Castle x={150} y={250} scale={0.55} color="#3f63c4" />
        <path
          d="M350 640 C 350 580, 182 560, 182 500 C 182 440, 504 420, 504 360 C 504 300, 322 285, 322 225"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="3.5"
          strokeDasharray="10 10"
        />
      </svg>
      <header className="absolute inset-x-0 top-0 border-b border-white/10 bg-night-950/75 px-6 py-3 text-paper">
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
          Peta perjalanan · 2/5 pulau
        </p>
        <p className="font-display text-xl">Penalaran Umum</p>
        <ProgressBar
          className="mt-2"
          label="Bar kampus (XP)"
          value={170}
          max={450}
          tone="gold"
          dark
        />
      </header>
      {islands.map((isl) => (
        <div
          key={isl.title}
          className="absolute w-[132px] -translate-x-1/2 -translate-y-[38%] text-center"
          style={{ left: `${isl.x}%`, top: isl.y }}
        >
          {isl.tone === "active" && (
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 rounded-full bg-paper px-3 py-1 text-xs font-bold whitespace-nowrap text-slate shadow-lg">
              Kamu di sini
            </span>
          )}
          <IslandArt
            tone={isl.tone}
            className="mx-auto w-28 drop-shadow-[0_14px_16px_rgba(8,17,58,0.45)]"
          />
          <p className="text-[13px] leading-tight font-bold text-paper">{isl.title}</p>
          {isl.stars ? (
            <StarRating value={isl.stars} size="sm" />
          ) : (
            <p className="text-[11px] font-bold text-gold">{isl.label}</p>
          )}
        </div>
      ))}
    </div>
  );
}

/** Peta perjalanan desktop: sidebar, peta, dan panel bab aktif. */
export function MapShot() {
  return (
    <div className="flex h-full w-full">
      <MiniSidebar active="peta" />
      <MiniMapArea />
      <aside className="flex h-full w-[330px] shrink-0 flex-col gap-4 border-l border-white/10 bg-night-950 p-6 text-paper">
        <p className="text-xs font-bold tracking-[0.2em] text-sky-100/70 uppercase">Bab aktif</p>
        <div>
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            Penalaran Umum
          </p>
          <p className="mt-1 font-display text-3xl leading-tight">Penalaran Kuantitatif</p>
          <StarRating value={0} className="mt-2" />
          <ProgressBar className="mt-3" label="XP bab ini" value={20} max={90} tone="gold" dark />
        </div>
        <div className="space-y-2 rounded-2xl bg-paper p-3">
          <StageRow name="Belajar" detail="Kartu materi dan pemanasan" xp="+20 XP" done />
          <StageRow name="Latsol" detail="Kuis, skor, dan bintang" xp="+40 XP" current />
          <StageRow name="Review" detail="Ulang soal salah" xp="+30 XP" />
        </div>
      </aside>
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
