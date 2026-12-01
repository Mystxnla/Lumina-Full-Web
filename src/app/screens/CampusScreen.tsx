import { useState } from "react";
import { useNavigate } from "react-router";
import { Button, Dialog, FourStar, PlaceholderTag } from "@/lumina-ui";
import { ViewSwitch } from "@/shared/ViewSwitch";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { AppHeader } from "../components/AppHeader";
import { CampusCard } from "../components/CampusCard";
import { Hint } from "../components/Hint";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import { ActionBar, AppScreen, Container } from "../layouts/AppLayout";

/** S2 Pilih kampus dan jurusan (Jalur A). Desktop: kartu kampus di kiri, pilihan di kanan. */
export function CampusScreen() {
  const { data, error, loading, reload } = useApi(() => api.getCampuses(), [], {
    cacheKey: "campuses",
    staleTimeMs: 5 * 60_000,
  });
  const { setUser, user } = useAuth();
  const navigate = useNavigate();
  const [campusId, setCampusId] = useState<string | null>(user?.campusId ?? null);
  const [majorId, setMajorId] = useState<string | null>(user?.majorId ?? null);
  const [confirm, setConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const campus = data?.campuses.find((c) => c.id === campusId) ?? null;
  const major = campus?.majors.find((m) => m.id === majorId) ?? null;

  const skip = async () => {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await api.skipCampus();
      setUser(res.user, res.nextRoute);
      navigate("/diagnostik", { replace: true });
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Koneksi bermasalah — coba lagi dalam beberapa saat.");
      setSaving(false);
    }
  };

  const save = async () => {
    if (!campusId || !majorId) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await api.saveCampus(campusId, majorId);
      setUser(res.user, res.nextRoute);
      navigate(res.user.diagnosticDone ? "/peta" : "/diagnostik", { replace: true });
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Koneksi bermasalah — coba lagi dalam beberapa saat.");
      setSaving(false);
    }
  };

  const confirmButton = (
    <Button
      className="justify-center text-center whitespace-normal"
      disabled={!campus || !major || saving}
      onClick={() => setConfirm(true)}
    >
      {saving
        ? "Menyimpan..."
        : major
          ? `Pilih ${campus?.short} · ${major.name}`
          : "Pilih kampus dan jurusan"}
    </Button>
  );

  return (
    <AppScreen>
      <AppHeader
        subtitle="Langkah 1 dari 2"
        title="Pilih kampus impian"
        right={<ViewSwitch tone="light" className="hidden sm:block" />}
      />
      {loading && <ScreenLoading label="Memuat daftar kampus" />}
      {error && <ScreenError message={error} onRetry={reload} />}
      {data && (
        <Container size="lg" className="grid gap-8 py-6 lg:grid-cols-[1fr_360px] lg:py-10">
          <div>
            {/* Jalur B: user belum tahu kampus, pilihan ditunda sampai rekomendasi AI */}
            {!user?.diagnosticDone && (
              <section
                aria-labelledby="belum-tahu"
                className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-night-900 to-night-700 p-5 text-paper"
              >
                <FourStar size={28} className="shrink-0 text-gold" />
                <div className="min-w-0 flex-1 basis-60">
                  <h2 id="belum-tahu" className="font-display text-lg">
                    Belum tahu kampus tujuan?
                  </h2>
                  <p className="text-sm text-sky-100/85">
                    Kerjakan tes diagnostik dulu. Setelah itu AI merekomendasikan kampus dan jurusan
                    yang cocok dengan hasilmu, dan kamu tetap bebas memilih sendiri.
                  </p>
                </div>
                <Button size="sm" disabled={saving} onClick={() => void skip()}>
                  Bantu aku memilih
                </Button>
              </section>
            )}
            {user?.diagnosticDone && !user.campusId && (
              <p className="mb-4 text-sm text-slate-mute">
                Ingin melihat saran AI?{" "}
                <button
                  type="button"
                  onClick={() => navigate("/rekomendasi")}
                  className="min-h-11 font-bold text-slate underline underline-offset-4"
                >
                  Lihat rekomendasi kampus
                </button>
              </p>
            )}
            <p className="flex flex-wrap items-center gap-2 text-slate-mute">
              Kampus ini jadi puncak peta perjalananmu. <PlaceholderTag />
            </p>
            <Hint hintKey="campus-purpose" className="mt-3">
              Kampus yang kamu pilih menjadi <strong>tujuan akhir</strong> di peta perjalanan. Semua bab yang kamu pelajari mengisi bar kampus menuju tujuan ini.
            </Hint>
            <div
              role="radiogroup"
              aria-label="Daftar kampus"
              className="mt-4 grid gap-3 sm:grid-cols-2"
            >
              {data.campuses.map((c, i) => (
                <CampusCard
                  key={c.id}
                  campus={c}
                  index={i}
                  selected={c.id === campusId}
                  onSelect={() => {
                    setCampusId(c.id);
                    if (c.id !== campusId) setMajorId(null);
                  }}
                />
              ))}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <section
              aria-labelledby="jurusan-title"
              className="rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line"
            >
              <h2
                id="jurusan-title"
                className="flex items-center gap-2 font-display text-lg text-slate"
              >
                <FourStar size={12} className="text-gold-deep" />{" "}
                {campus ? `Jurusan di ${campus.short}` : "Pilih kampus dulu"}
              </h2>
              {campus ? (
                <div role="radiogroup" aria-labelledby="jurusan-title" className="mt-3 grid gap-2">
                  {campus.majors.map((m) => {
                    const on = m.id === majorId;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => setMajorId(m.id)}
                        className={`flex min-h-12 items-center justify-between rounded-xl px-4 text-left font-bold transition ${on ? "bg-slate text-paper" : "bg-paper text-slate ring-1 ring-paper-line hover:ring-slate/40"}`}
                      >
                        {m.name}
                        <span
                          className={`size-4 rounded-full border-2 ${on ? "border-gold bg-gold" : "border-paper-line"}`}
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-2 text-sm text-slate-mute">
                  Jurusan yang tersedia akan muncul di sini.
                </p>
              )}
              <div className="mt-5 hidden lg:block [&>*]:w-full">{confirmButton}</div>
              {saveError && (
                <p className="mt-3 text-sm font-bold text-ruby" role="alert">
                  {saveError}
                </p>
              )}
            </section>
            <p className="mt-4 rounded-xl bg-paper-2 p-3.5 text-xs leading-relaxed text-slate-mute">
              <strong className="text-slate">Keterangan.</strong> Hasil kampus adalah kecocokan
              berdasarkan data referensi, bukan prediksi diterima. {data.source}
            </p>
          </aside>
        </Container>
      )}

      {data && (
        <div className="lg:hidden">
          <ActionBar align="stretch">{confirmButton}</ActionBar>
        </div>
      )}

      <Dialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title="Jadikan tujuanmu?"
        confirmLabel="Ya, ini tujuanku"
        onConfirm={() => void save()}
      >
        <span className="block font-display text-slate">{campus?.name}</span>
        <span className="block">{major?.name}</span>
      </Dialog>
    </AppScreen>
  );
}
