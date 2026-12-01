import { useState } from "react";
import { useNavigate } from "react-router";
import { API } from "@/config";
import { Button, Dialog, FourStar, IconCheck } from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { Skeleton } from "../components/ScreenState";
import { INTERESTS } from "../data/campuses";
import { withTimeout } from "../hooks";
import type { Recommendation, RecommendResponse } from "../types";

type State =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "done"; data: RecommendResponse }
  | { kind: "error"; message: string };

/** S13 Rekomendasi kampus (Jalur B) bergaya konstelasi navy & emas. */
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
        message:
          e instanceof Error ? e.message : "Koneksi bermasalah — rekomendasi tidak bisa dimuat.",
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
      setSaveError(
        e instanceof Error ? e.message : "Koneksi bermasalah — coba lagi dalam beberapa saat.",
      );
      setSaving(false);
    }
  };

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b border-white/10 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-2 px-4 py-5 sm:px-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffd780]">
            <FourStar size={12} />
            Jalur B · Setelah diagnostik
          </p>
          <h1 className="text-2xl leading-tight text-paper sm:text-3xl">Rekomendasi kampus</h1>
        </div>
      </header>

      <div className="mx-auto grid w-full max-w-[1380px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[340px_1fr] lg:gap-8 lg:py-10">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <section
            aria-labelledby="minat-title"
            className="rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-5 shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]"
          >
            <h2 id="minat-title" className="font-display text-lg text-paper">
              Minat bidang
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-sky-100/65">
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
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-semibold transition ${
                      on
                        ? "bg-[#ffd780] text-[#111834]"
                        : "bg-white/[0.05] text-paper/85 ring-1 ring-white/12 hover:bg-white/10 hover:text-paper"
                    }`}
                  >
                    {on && <IconCheck className="size-3.5 text-[#111834]" />}
                    {it.label}
                  </button>
                );
              })}
            </div>
            <Button
              size="sm"
              icon="none"
              className="mt-5 w-full justify-center"
              disabled={state.kind === "loading"}
              onClick={() => void generate()}
            >
              {state.kind === "done" ? "Buat ulang rekomendasi" : "Buat rekomendasi →"}
            </Button>

            <div className="mt-5 border-t border-white/[0.08] pt-4 text-xs text-sky-100/65">
              <p>Sudah punya pilihan sendiri?</p>
              <Button
                size="sm"
                icon="none"
                variant="ghost-light"
                className="mt-2.5 w-full"
                onClick={() => navigate("/kampus")}
              >
                Pilih kampus sendiri
              </Button>
            </div>

            {user?.campusId && (
              <p className="mt-3 text-xs text-sky-100/50">
                Kamu sudah punya kampus tujuan. Memilih rekomendasi akan menggantinya.
              </p>
            )}
          </section>
        </aside>

        <section aria-labelledby="hasil-title" aria-live="polite">
          <h2 id="hasil-title" className="sr-only">
            Hasil rekomendasi
          </h2>

          {state.kind === "idle" && (
            <div className="rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-8 text-paper shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ffd780]">
                <FourStar size={12} />
                Analisis AI
              </p>
              <p className="mt-3 max-w-lg font-display text-2xl leading-tight sm:text-3xl">
                Belum tahu mau ke kampus mana? Biar AI membantu mencarikan yang cocok.
              </p>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-sky-100/75">
                Rekomendasi disusun dari kekuatanmu di tes diagnostik dan minat bidang yang kamu
                pilih. Pilih minat di samping, lalu tekan &ldquo;Buat rekomendasi&rdquo;.
              </p>
            </div>
          )}

          {state.kind === "loading" && (
            <div role="status" className="space-y-3">
              <p className="font-display text-sm text-[#ffd780]">
                Mencocokkan hasil diagnostikmu dengan kampus...
              </p>
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="flex gap-4 rounded-2xl bg-[#141b3d] p-5 shadow-[inset_0_0_0_1px_rgba(148,195,242,0.12)]"
                >
                  <Skeleton className="size-10 shrink-0 rounded-full opacity-20" />
                  <div className="flex-1 space-y-2.5">
                    <Skeleton className="h-5 w-1/2 opacity-20" />
                    <Skeleton className="h-4 w-1/3 opacity-15" />
                    <Skeleton className="h-4 opacity-15" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {state.kind === "error" && (
            <div
              role="alert"
              className="rounded-2xl bg-[#2a1524] p-6 shadow-[inset_0_0_0_1px_rgba(242,139,130,0.3)]"
            >
              <p className="font-display text-lg text-[#f28b82]">Rekomendasi belum bisa dimuat</p>
              <p className="mt-1 text-sm text-sky-100/80">{state.message}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Button size="sm" icon="none" onClick={() => void generate()}>
                  Coba lagi
                </Button>
                <Button
                  size="sm"
                  icon="none"
                  variant="ghost-light"
                  onClick={() => navigate("/kampus")}
                >
                  Pilih kampus sendiri
                </Button>
              </div>
            </div>
          )}

          {state.kind === "done" && (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-3 text-xs">
                {state.data.source === "ai" ? (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#ffd780]">
                    <FourStar size={12} />
                    Didukung AI
                  </span>
                ) : (
                  <span className="inline-flex flex-wrap items-center gap-2 text-sky-100/70">
                    <strong className="text-[#ffd780]">Rekomendasi cadangan</strong>
                    <span>AI sedang tidak tersedia, jadi ini disusun dari aturan dasar.</span>
                    <button
                      type="button"
                      onClick={() => void generate()}
                      className="font-semibold text-paper underline underline-offset-4 hover:text-[#ffd780]"
                    >
                      Coba AI lagi
                    </button>
                  </span>
                )}
              </div>
              <ol className="divide-y divide-white/[0.08] overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
                {state.data.recommendations.map((r, i) => (
                  <li key={r.majorId} className="p-5 transition-colors hover:bg-white/[0.03]">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <span
                        className="inline-flex items-center gap-1.5 pt-1 font-display text-sm text-[#ffd780] tabular-nums"
                        aria-hidden="true"
                      >
                        <FourStar size={14} />
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <p className="font-display text-lg leading-tight text-paper sm:text-xl">
                            {r.majorName}
                          </p>
                          <span
                            className={`text-xs font-semibold ${
                              r.fit === "sangat_cocok" ? "text-[#5fc9c2]" : "text-[#ffd780]"
                            }`}
                          >
                            · {r.fit === "sangat_cocok" ? "Sangat cocok" : "Cocok"}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-sky-100/60">
                          {r.campusName} · {r.city}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-sky-100/80">{r.reason}</p>
                      </div>
                      <Button
                        size="sm"
                        icon="none"
                        className="self-start"
                        onClick={() => setChosen(r)}
                      >
                        Jadikan tujuanku
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            </>
          )}

          <p className="mt-6 rounded-2xl bg-[#121a3b]/70 p-4 text-xs leading-relaxed text-sky-100/65 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]">
            <strong className="text-[#ffd780]">Keterangan:</strong> Rekomendasi adalah kecocokan
            berdasarkan hasil diagnostik dan data referensi, bukan prediksi diterima. Data kampus
            masih isi sementara.
          </p>
          {saveError && (
            <p role="alert" className="mt-3 text-sm font-semibold text-[#f28b82]">
              {saveError}
            </p>
          )}
        </section>
      </div>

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
    </div>
  );
}
