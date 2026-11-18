import { useState } from "react";
import { useNavigate } from "react-router";
import { API } from "@/config";
import { Badge, Button, Dialog, FourStar, IconCheck } from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { AppHeader } from "../components/AppHeader";
import { Skeleton } from "../components/ScreenState";
import { INTERESTS } from "../data/campuses";
import { withTimeout } from "../hooks";
import { AppScreen, Container } from "../layouts/AppLayout";
import type { Recommendation, RecommendResponse } from "../types";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; data: RecommendResponse }
  | { kind: "error"; message: string };

const EMBLEM = ["from-night-700 to-sky-500", "from-teal-800 to-teal-400", "from-gold-deep to-gold"];

/** S13 Rekomendasi kampus (Jalur B): AI mencocokkan hasil diagnostik dan minat dengan kampus. */
export function RecommendScreen() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [interests, setInterests] = useState<string[]>([]);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [chosen, setChosen] = useState<Recommendation | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const toggle = (id: string) =>
    setInterests((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const generate = async () => {
    setState({ kind: "loading" });
    try {
      const data = await withTimeout(
        api.recommendCampus(interests),
        API.recommendTimeoutMs,
        "Rekomendasi AI terlalu lama dimuat.",
      );
      setState({ kind: "done", data });
    } catch (e) {
      setState({
        kind: "error",
        message: e instanceof Error ? e.message : "Rekomendasi gagal dimuat.",
      });
    }
  };

  const save = async () => {
    if (!chosen) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await api.saveCampus(chosen.campusId, chosen.majorId);
      setUser(res.user, res.nextRoute);
      navigate("/peta", { replace: true });
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Gagal menyimpan pilihan.");
      setSaving(false);
    }
  };

  return (
    <AppScreen>
      <AppHeader subtitle="Jalur B · Setelah diagnostik" title="Rekomendasi kampus" />
      <Container size="lg" className="grid gap-6 py-6 lg:grid-cols-[340px_1fr] lg:gap-8 lg:py-10">
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <section
            aria-labelledby="minat-title"
            className="rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line"
          >
            <h2 id="minat-title" className="font-display text-lg text-slate">
              Minat bidang
            </h2>
            <p className="mt-1 text-sm text-slate-mute">
              Opsional. AI juga memakai hasil tes diagnostikmu.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {INTERESTS.map((it) => {
                const on = interests.includes(it.id);
                return (
                  <button
                    key={it.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(it.id)}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold transition ${on ? "bg-slate text-paper" : "bg-paper text-slate ring-1 ring-paper-line hover:ring-slate/40"}`}
                  >
                    {on && <IconCheck className="size-3.5 text-gold" />}
                    {it.label}
                  </button>
                );
              })}
            </div>
            <Button
              className="mt-5 w-full justify-center"
              disabled={state.kind === "loading"}
              onClick={() => void generate()}
            >
              {state.kind === "done" ? "Buat ulang rekomendasi" : "Buat rekomendasi"}
            </Button>
          </section>

          <div className="mt-4 rounded-2xl bg-paper-2 p-4 text-sm text-slate-mute">
            <p>Sudah punya pilihan sendiri?</p>
            <Button
              size="sm"
              icon="none"
              variant="ghost-dark"
              className="mt-2"
              onClick={() => navigate("/kampus")}
            >
              Pilih kampus sendiri
            </Button>
          </div>
          {user?.campusId && (
            <p className="mt-3 text-xs text-slate-mute">
              Kamu sudah punya kampus tujuan. Memilih rekomendasi akan menggantinya.
            </p>
          )}
        </aside>

        <section aria-labelledby="hasil-title" aria-live="polite">
          <h2 id="hasil-title" className="sr-only">
            Hasil rekomendasi
          </h2>

          {state.kind === "idle" && (
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-night-900 to-night-700 p-8 text-paper">
              <FourStar size={90} className="absolute -top-4 -right-4 text-gold/20" />
              <Badge>Didukung AI</Badge>
              <p className="mt-4 max-w-lg font-display text-3xl leading-tight">
                Belum tahu mau ke kampus mana? Biar AI membantu mencarikan yang cocok.
              </p>
              <p className="mt-3 max-w-lg text-sky-100/85">
                Rekomendasi disusun dari kekuatanmu di tes diagnostik dan minat bidang yang kamu
                pilih. Pilih minat di samping, lalu tekan "Buat rekomendasi".
              </p>
            </div>
          )}

          {state.kind === "loading" && (
            <div role="status" className="space-y-3">
              <p className="flex items-center gap-2 font-display text-slate">
                <FourStar size={14} className="anim-twinkle text-gold-deep" /> AI sedang mencocokkan
                hasil diagnostikmu...
              </p>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex gap-4 rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line"
                >
                  <Skeleton className="size-14 shrink-0 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.kind === "error" && (
            <div role="alert" className="rounded-2xl bg-ruby-soft p-6">
              <p className="font-display text-lg text-ruby">Rekomendasi belum bisa dimuat</p>
              <p className="mt-1 text-slate">{state.message}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button size="sm" onClick={() => void generate()}>
                  Coba lagi
                </Button>
                <Button
                  size="sm"
                  icon="none"
                  variant="ghost-dark"
                  onClick={() => navigate("/kampus")}
                >
                  Pilih kampus sendiri
                </Button>
              </div>
            </div>
          )}

          {state.kind === "done" && (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                {state.data.source === "ai" ? (
                  <Badge>Didukung AI</Badge>
                ) : (
                  <span className="inline-flex items-center gap-2 text-sm text-slate-mute">
                    <Badge tone="gold">Rekomendasi cadangan</Badge>
                    AI sedang tidak tersedia, jadi ini disusun dari aturan dasar.
                    <button
                      type="button"
                      onClick={() => void generate()}
                      className="min-h-11 font-bold text-slate underline underline-offset-4"
                    >
                      Coba AI lagi
                    </button>
                  </span>
                )}
              </div>
              <ol className="space-y-3">
                {state.data.recommendations.map((r, i) => (
                  <li
                    key={r.majorId}
                    className="rounded-2xl bg-white/70 p-5 ring-1 ring-paper-line"
                  >
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <span
                        className={`grid size-14 shrink-0 place-items-center rounded-xl bg-gradient-to-br font-display text-paper shadow ${EMBLEM[i % EMBLEM.length]}`}
                        aria-hidden="true"
                      >
                        {i + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-display text-xl leading-tight text-slate">
                            {r.majorName}
                          </p>
                          <Badge tone={r.fit === "sangat_cocok" ? "teal" : "gold"}>
                            {r.fit === "sangat_cocok" ? "Sangat cocok" : "Cocok"}
                          </Badge>
                        </div>
                        <p className="text-sm text-slate-mute">
                          {r.campusName} · {r.city}
                        </p>
                        <p className="mt-2 leading-relaxed text-slate">{r.reason}</p>
                      </div>
                      <Button size="sm" className="self-start" onClick={() => setChosen(r)}>
                        Jadikan tujuanku
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}

          <p className="mt-6 rounded-xl bg-paper-2 p-3.5 text-xs leading-relaxed text-slate-mute">
            <strong className="text-slate">Keterangan.</strong> Rekomendasi adalah kecocokan
            berdasarkan hasil diagnostik dan data referensi, bukan prediksi diterima. Data kampus
            masih isi sementara.
          </p>
          {saveError && (
            <p role="alert" className="mt-3 text-sm font-bold text-ruby">
              {saveError}
            </p>
          )}
        </section>
      </Container>

      <Dialog
        open={chosen !== null}
        onClose={() => !saving && setChosen(null)}
        title="Jadikan tujuanmu?"
        confirmLabel={saving ? "Menyimpan..." : "Ya, ini tujuanku"}
        onConfirm={() => void save()}
      >
        <span className="block font-display text-slate">{chosen?.campusName}</span>
        <span className="block">{chosen?.majorName}</span>
      </Dialog>
    </AppScreen>
  );
}
