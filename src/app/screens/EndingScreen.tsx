import { useNavigate } from "react-router";
import { FourStar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import {
  PixelCampusSprite,
  campusBannerOf,
} from "../components/PixelSprites";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { AppScreen } from "../layouts/AppLayout";

/** S11 Layar ending bergaya 16-bit JRPG Pixel Sunset Castle. */
export function EndingScreen() {
  const { data, error, loading, reload } = useApi(() => api.getEnding(), [], {
    cacheKey: "ending",
  });
  const { logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppScreen tone="night">
      {loading && <ScreenLoading label="Menyiapkan ringkasan akhir" dark />}
      {error && (
        <div>
          <ScreenError message={error} onRetry={reload} dark />
          <div className="-mt-16 text-center">
            <button
              type="button"
              className="px-btn-sky inline-flex h-11 items-center px-5 font-display text-sm"
              onClick={() => navigate("/peta")}
            >
              Kembali ke peta
            </button>
          </div>
        </div>
      )}
      {data && (
        <div className="relative isolate grid min-h-svh place-items-center overflow-hidden bg-[#111834] px-5 py-12 text-center">
          <div
            className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            aria-hidden="true"
          >
            <img
              src={campusBannerOf(data.campusName)}
              onError={(e) => {
                if (!e.currentTarget.src.endsWith("/images/pixel-banner.jpg")) {
                  e.currentTarget.src = "/images/pixel-banner.jpg";
                }
              }}
              alt=""
              className="h-full w-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#111834]/75 via-[#111834]/40 to-[#111834]/95" />
          </div>

          <div className="w-full max-w-md">
            <div className="flex justify-center">
              <div className="inline-flex flex-col items-center rounded-2xl bg-[#141b3d]/85 px-5 py-3 ring-1 ring-[#ffd780]/40 backdrop-blur-sm">
                <PixelCampusSprite
                  campus={data.campusName}
                  allDone
                  className="h-16 w-24"
                />
              </div>
            </div>
            <h1 className="mt-5 text-3xl leading-tight text-paper sm:text-4xl">
              Target kampus tercapai
            </h1>
            <p className="mt-2 font-display text-2xl text-[#ffd780]">{data.campusName}</p>
            <p className="mt-1 text-sm text-[#fff1c4]/85">{data.majorName}</p>

            <div className="px-box-paper mt-7 p-6 text-slate sm:p-7">
              <dl className="grid grid-cols-3 gap-3">
                <div className="rounded-xl border border-[#d8c9a3] bg-[#faf7f0] p-2.5">
                  <dt className="text-xs font-bold text-slate-mute">Total XP</dt>
                  <dd className="mt-1 font-display text-2xl text-[#8a5320] tabular-nums">
                    {data.totalXp}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#d8c9a3] bg-[#faf7f0] p-2.5">
                  <dt className="text-xs font-bold text-slate-mute">Bintang</dt>
                  <dd className="mt-1 font-display text-2xl text-slate tabular-nums">
                    {data.stars}/{data.maxStars}
                  </dd>
                </div>
                <div className="rounded-xl border border-[#d8c9a3] bg-[#faf7f0] p-2.5">
                  <dt className="text-xs font-bold text-slate-mute">Bab</dt>
                  <dd className="mt-1 font-display text-2xl text-slate tabular-nums">
                    {data.chaptersDone}
                  </dd>
                </div>
              </dl>
              <div className="mt-4 flex justify-center">
                <StarRating value={Math.round((data.stars / data.maxStars) * 3)} size="md" />
              </div>
              <p className="mt-5 rounded-xl border border-[#d8c9a3] bg-paper-2 p-3 text-xs leading-relaxed text-slate-mute">
                Hasil ini adalah kecocokan berdasarkan data referensi, bukan prediksi diterima.
              </p>
              <div className="mt-5 flex flex-col gap-3">
                <button
                  type="button"
                  className="px-btn-gold inline-flex h-12 w-full items-center justify-center font-display text-sm"
                  onClick={() => navigate("/peta")}
                >
                  Kembali ke peta
                </button>
                <button
                  type="button"
                  className="px-btn-sky inline-flex h-11 w-full items-center justify-center font-display text-sm"
                  onClick={() => {
                    navigate("/");
                    void logout();
                  }}
                >
                  Keluar
                </button>
              </div>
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
      <div className="pixel-sky-bg grid min-h-svh place-items-center px-6 text-center">
        <div>
          <FourStar size={32} className="mx-auto text-[#ffd780]" />
          <h1 className="mt-4 text-3xl text-paper">Halaman tidak ditemukan</h1>
          <p className="mt-2 text-sky-100/80">Halaman yang kamu cari tidak tersedia di Nala.</p>
          <button
            type="button"
            className="px-btn-gold mt-6 inline-flex h-12 items-center px-6 font-display text-sm"
            onClick={() => navigate("/")}
          >
            Ke beranda
          </button>
        </div>
      </div>
    </AppScreen>
  );
}
