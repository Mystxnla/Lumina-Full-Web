import { useNavigate } from "react-router";
import { Button, FourStar, SkyScene, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { AppScreen } from "../layouts/AppLayout";

// Posisi bintang perayaan (persen), dibuat tetap agar tampilan stabil.
const SPARKS = [
  [12, 18, 16, 0],
  [82, 12, 22, 0.4],
  [28, 34, 12, 0.8],
  [70, 30, 14, 1.2],
  [50, 8, 26, 0.2],
  [90, 42, 12, 1.6],
  [8, 46, 14, 1],
  [60, 50, 10, 1.4],
];

/** S11 Layar ending. */
export function EndingScreen() {
  const { data, error, loading, reload } = useApi(() => api.getEnding());
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppScreen tone="night">
      {loading && <ScreenLoading label="Menuju kampus" dark />}
      {error && (
        <div>
          <ScreenError message={error} onRetry={reload} dark />
          <div className="-mt-16 text-center">
            <Button size="sm" variant="ghost-light" icon="none" onClick={() => navigate("/peta")}>
              Kembali ke peta
            </Button>
          </div>
        </div>
      )}
      {data && (
        <div className="relative isolate min-h-svh overflow-hidden px-5 pt-14 pb-10 text-center">
          <SkyScene
            className="absolute inset-0 -z-10 h-full w-full"
            castle
            star={{ x: 800, y: 560, size: 130 }}
          />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night-950/70 via-transparent to-night-950/85" />
          {SPARKS.map(([x, y, s, d], i) => (
            <span
              key={i}
              className="absolute text-gold anim-twinkle"
              style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${d}s` }}
              aria-hidden="true"
            >
              <FourStar size={s} />
            </span>
          ))}

          <p className="font-display text-sm tracking-[0.35em] text-gold uppercase">Dreamward</p>
          <h1 className="glow-text mt-3 text-4xl leading-tight text-paper sm:text-5xl lg:text-6xl">
            Kamu sampai di kampus impian!
          </h1>
          <p className="glow-text mt-4 font-display text-2xl text-gold lg:text-3xl">
            {data.campusName}
          </p>
          <p className="text-sky-100/90">{data.majorName}</p>

          <div className="mx-auto mt-[38svh] max-w-sm rounded-2xl bg-paper p-5 text-slate shadow-2xl lg:mt-[26svh] lg:max-w-md lg:p-7">
            <dl className="grid grid-cols-3 gap-2">
              <div>
                <dt className="text-[11px] font-bold tracking-wide text-slate-mute uppercase">
                  Total XP
                </dt>
                <dd className="font-display text-2xl text-gold-deep">{data.totalXp}</dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold tracking-wide text-slate-mute uppercase">
                  Bintang
                </dt>
                <dd className="font-display text-2xl text-slate">
                  {data.stars}/{data.maxStars}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-bold tracking-wide text-slate-mute uppercase">
                  Bab
                </dt>
                <dd className="font-display text-2xl text-slate">{data.chaptersDone}</dd>
              </div>
            </dl>
            <div className="mt-3 flex justify-center">
              <StarRating value={Math.round((data.stars / data.maxStars) * 3)} size="md" />
            </div>
            <p className="mt-4 rounded-xl bg-paper-2 p-3 text-xs leading-relaxed text-slate-mute">
              Hasil ini adalah kecocokan berdasarkan data referensi, bukan prediksi diterima.
            </p>
            <div className="mt-4 flex flex-col gap-2.5">
              <Button className="justify-center" onClick={() => navigate("/peta")}>
                Kembali ke peta
              </Button>
              <Button
                className="justify-center"
                icon="cancel"
                variant="ghost-dark"
                onClick={() => {
                  navigate("/");
                  void logout();
                }}
              >
                Keluar
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppScreen>
  );
}

export function NotFoundScreen() {
  const navigate = useNavigate();
  return (
    <AppScreen tone="night">
      <div className="grid min-h-svh place-items-center px-6 text-center">
        <div>
          <FourStar size={40} className="mx-auto text-gold" />
          <h1 className="mt-4 text-3xl text-paper">Pulau tidak ditemukan</h1>
          <p className="mt-2 text-sky-100/80">Halaman yang kamu cari tidak ada di peta.</p>
          <Button className="mt-6" onClick={() => navigate("/")}>
            Ke beranda
          </Button>
        </div>
      </div>
    </AppScreen>
  );
}
