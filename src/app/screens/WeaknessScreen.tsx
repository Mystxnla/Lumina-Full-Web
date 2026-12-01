import { useNavigate } from "react-router";
import { Button, FourStar } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { WEAK_THRESHOLD, WeaknessChart } from "../components/WeaknessChart";
import { useApi } from "../hooks";
import { useAuth } from "../auth/AuthProvider";

/** S4 Peta kelemahan bergaya konstelasi navy & emas. */
export function WeaknessScreen() {
  const { data, error, loading, reload } = useApi(() => api.getWeakness(), [], {
    cacheKey: "weakness",
  });
  const navigate = useNavigate();
  const { user } = useAuth();
  const weak = data?.items.filter((i) => i.percent < WEAK_THRESHOLD).length ?? 0;

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b border-white/10 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-2 px-4 py-5 sm:px-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffd780]">
            <FourStar size={12} />
            Hasil diagnostik
          </p>
          <h1 className="text-2xl leading-tight text-paper sm:text-3xl">Peta kelemahan</h1>
        </div>
      </header>

      {loading && <ScreenLoading label="Membaca hasil" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}

      {data && (
        <div className="mx-auto grid w-full max-w-[1380px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[340px_1fr] lg:gap-8 lg:py-10">
          <aside className="lg:sticky lg:top-20 lg:self-start">
            <div className="rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-6 text-paper shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
              <FourStar size={18} className="text-[#ffd780]" />
              <p className="mt-3 font-display text-2xl leading-tight sm:text-3xl">
                {weak > 0
                  ? `${weak} submateri perlu diperkuat`
                  : "Semua submateri sudah cukup kuat"}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-sky-100/70">
                Diurutkan dari yang paling lemah. Bab terkait di peta akan membantumu memperkuatnya.
              </p>
              {user?.campusId ? (
                <Button
                  size="sm"
                  icon="none"
                  className="mt-5 w-full justify-center"
                  onClick={() => navigate("/peta")}
                >
                  Mulai belajar →
                </Button>
              ) : (
                <div className="mt-5 space-y-2.5">
                  <Button
                    size="sm"
                    icon="none"
                    className="w-full justify-center text-center whitespace-normal"
                    onClick={() => navigate("/rekomendasi")}
                  >
                    Lihat rekomendasi kampus
                  </Button>
                  <Button
                    size="sm"
                    icon="none"
                    variant="ghost-light"
                    className="w-full justify-center"
                    onClick={() => navigate("/kampus")}
                  >
                    Pilih kampus sendiri
                  </Button>
                </div>
              )}

              <ul className="mt-6 space-y-1.5 border-t border-white/[0.08] pt-4 text-xs text-sky-100/65">
                <li>
                  <strong className="text-[#f28b82]">Perlu diperkuat</strong>: di bawah{" "}
                  {WEAK_THRESHOLD}%
                </li>
                <li>
                  <strong className="text-[#ffd780]">Cukup</strong>: {WEAK_THRESHOLD}% sampai 79%
                </li>
                <li>
                  <strong className="text-[#5fc9c2]">Kuat</strong>: 80% ke atas
                </li>
              </ul>
            </div>
          </aside>

          <WeaknessChart items={data.items} dark />
        </div>
      )}
    </div>
  );
}
