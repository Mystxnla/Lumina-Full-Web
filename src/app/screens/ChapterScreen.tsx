import { useNavigate, useParams } from "react-router";
import { IconCheck, ProgressBar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { AppHeader } from "../components/AppHeader";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { StageStepper } from "../components/StageStepper";
import { useApi } from "../hooks";
import { AppScreen, Container } from "../layouts/AppLayout";
import type { StageKey } from "../types";

const STAGE_LABEL: Record<StageKey, string> = {
  belajar: "Mulai tahap Belajar",
  latsol: "Lanjut ke Latsol",
  review: "Lanjut ke Review",
};

/** S6 Detail bab bergaya 16-bit JRPG Pixel Art dengan kertas krem nyaman untuk membaca. */
export function ChapterScreen() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useApi(() => api.getChapter(id), [id], {
    cacheKey: id ? `chapter:${id}` : null,
  });

  const nextStage =
    data?.stages.find((s) => s.status === "available")?.key ??
    data?.stages.find((s) => s.status !== "locked")?.key ??
    "belajar";
  const allDone = data?.stages.every((s) => s.status === "done") ?? false;

  return (
    <AppScreen>
      <AppHeader
        title={data?.title ?? "Memuat bab"}
        subtitle={data?.subtest}
        onBack={() => navigate("/peta")}
        backLabel="Kembali ke peta"
      />
      {loading && <ScreenLoading label="Membuka bab" />}
      {error && (
        <div>
          <ScreenError message={error} onRetry={reload} />
          <div className="-mt-16 text-center">
            <button
              type="button"
              className="px-btn-sky inline-flex h-10 items-center px-4 font-display text-xs"
              onClick={() => navigate("/peta")}
            >
              Kembali ke peta
            </button>
          </div>
        </div>
      )}
      {data && (
        <Container
          size="lg"
          className="grid gap-8 py-6 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10 lg:py-10"
        >
          <aside className="lg:sticky lg:top-[calc(var(--shell-top,0px)+5rem)] lg:self-start">
            <div className="px-box-paper p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-slate-mute">Bintang Latsol</p>
                  <StarRating value={data.latsolStars} size="md" className="mt-1" />
                </div>
                <span
                  className={`inline-flex items-center gap-1 border-2 px-2.5 py-1 text-xs font-bold ${
                    allDone
                      ? "border-[#17565f] bg-teal-100 text-teal-800"
                      : "border-[#c9a45a] bg-gold-soft text-[#8a5320]"
                  }`}
                >
                  {allDone && <IconCheck className="size-3.5 text-teal-600" />}
                  {allDone ? "Selesai" : "Berjalan"}
                </span>
              </div>

              <ProgressBar
                className="mt-5"
                label="XP bab ini"
                value={data.xpEarned}
                max={data.xpMax}
                tone="gold"
              />

              <div className="mt-5 border-t-2 border-[#d8c9a3] pt-4">
                <h2 className="text-sm font-bold text-slate">Submateri yang diuji</h2>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {data.submateri.map((s) => (
                    <span
                      key={s}
                      className="border border-[#c9a45a] bg-gold-soft px-2.5 py-1 text-xs font-bold text-[#8a5320]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="px-btn-gold mt-5 inline-flex h-12 w-full items-center justify-center font-display text-sm"
                onClick={() => navigate(`/bab/${id}/${nextStage}`)}
              >
                {allDone ? "Kerjakan ulang Latsol" : STAGE_LABEL[nextStage]} →
              </button>
            </div>
          </aside>

          <div className="space-y-8">
            <section aria-labelledby="tahap-title">
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                <h2 id="tahap-title" className="font-display text-xl text-slate">
                  Tahap belajar
                </h2>
                <p className="text-xs text-slate-mute">
                  Selesaikan berurutan dari Belajar hingga Review
                </p>
              </div>
              <StageStepper
                stages={data.stages}
                onOpen={(stage) => navigate(`/bab/${id}/${stage}`)}
              />
            </section>

            {data.materials.length > 0 && (
              <section aria-labelledby="materi-title">
                <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                  <h2 id="materi-title" className="font-display text-xl text-slate">
                    Kilasan materi
                  </h2>
                  <p className="text-xs text-slate-mute">
                    {data.materials.length} kartu konsep di bab ini
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {data.materials.map((m) => (
                    <article key={m.submateri} className="px-card-paper p-4">
                      <h3 className="font-display text-base text-slate">{m.submateri}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate">{m.rule}</p>
                      <p className="mt-2.5 border-l-2 border-[#c4574f] bg-ruby-soft/70 px-3 py-2 text-xs leading-relaxed text-ruby">
                        <strong>Jebakan:</strong> {m.trap}
                      </p>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </div>
        </Container>
      )}
    </AppScreen>
  );
}
