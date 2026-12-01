import { useNavigate } from "react-router";
import { Button } from "@/lumina-ui";
import { api } from "../api";
import { AppHeader } from "../components/AppHeader";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { WEAK_THRESHOLD, WeaknessChart } from "../components/WeaknessChart";
import { useApi } from "../hooks";
import { useAuth } from "../auth/AuthProvider";
import { AppScreen, Container } from "../layouts/AppLayout";

/** S4 Peta kelemahan. Desktop: ringkasan menempel di kiri, grafik di kanan. */
export function WeaknessScreen() {
  const { data, error, loading, reload } = useApi(() => api.getWeakness());
  const navigate = useNavigate();
  const { user } = useAuth();
  const weak = data?.items.filter((i) => i.percent < WEAK_THRESHOLD).length ?? 0;

  return (
    <AppScreen>
      <AppHeader subtitle="Hasil diagnostik" title="Peta kelemahan" />
      {loading && <ScreenLoading label="Membaca hasil" />}
      {error && <ScreenError message={error} onRetry={reload} />}
      {data && (
        <Container size="lg" className="grid gap-6 py-6 lg:grid-cols-[340px_1fr] lg:gap-8 lg:py-10">
          <aside className="lg:sticky lg:top-8 lg:self-start">
            <div className="rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-6 text-paper shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
              <p className="font-display text-2xl leading-tight sm:text-3xl">
                {weak > 0
                  ? `${weak} submateri perlu diperkuat`
                  : "Semua submateri sudah cukup kuat"}
              </p>
              <p className="mt-2 text-sm text-sky-100/80">
                Diurutkan dari yang paling lemah. Bab terkait di peta akan membantumu memperkuatnya.
              </p>
              {user?.campusId ? (
                <Button className="mt-5 w-full justify-center" onClick={() => navigate("/peta")}>
                  Mulai belajar
                </Button>
              ) : (
                // Jalur B: kampus belum dipilih, lanjut ke rekomendasi AI.
                <div className="mt-5 space-y-2">
                  <Button
                    className="w-full justify-center text-center whitespace-normal"
                    onClick={() => navigate("/rekomendasi")}
                  >
                    Lihat rekomendasi kampus
                  </Button>
                  <Button
                    className="w-full justify-center"
                    icon="none"
                    variant="ghost-light"
                    onClick={() => navigate("/kampus")}
                  >
                    Pilih kampus sendiri
                  </Button>
                </div>
              )}
            </div>
            <ul className="mt-4 space-y-1.5 text-xs text-slate-mute">
              <li>
                <strong className="text-ruby">Perlu diperkuat</strong>: di bawah {WEAK_THRESHOLD}%
              </li>
              <li>
                <strong className="text-gold-deep">Cukup</strong>: {WEAK_THRESHOLD}% sampai 79%
              </li>
              <li>
                <strong className="text-teal-600">Kuat</strong>: 80% ke atas
              </li>
            </ul>
          </aside>
          <WeaknessChart items={data.items} />
        </Container>
      )}
    </AppScreen>
  );
}
