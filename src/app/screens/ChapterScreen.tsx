import { useNavigate, useParams } from "react-router";
import { Badge, Button, DreamScene, ProgressBar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { AppHeader } from "../components/AppHeader";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { StageStepper } from "../components/StageStepper";
import { useApi } from "../hooks";
import { AppScreen, Container } from "../layouts/AppLayout";

/** S6 Detail bab: tiga tahap, bintang Latsol, dan XP bab. */
export function ChapterScreen() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data, error, loading, reload } = useApi(() => api.getChapter(id), [id]);

  return (
    <AppScreen>
      <AppHeader
        subtitle={data?.subtest ?? "Bab"}
        title={data?.title ?? "Memuat bab"}
        onBack={() => navigate("/peta")}
        backLabel="Kembali ke peta"
      />
      {loading && <ScreenLoading label="Membuka bab" />}
      {error && (
        <div>
          <ScreenError message={error} onRetry={reload} />
          <div className="-mt-16 text-center">
            <Button size="sm" icon="none" variant="ghost-dark" onClick={() => navigate("/peta")}>
              Kembali ke peta
            </Button>
          </div>
        </div>
      )}
      {data && (
        <Container
          size="lg"
          className="grid gap-6 py-6 lg:grid-cols-[1fr_1.15fr] lg:gap-10 lg:py-10"
        >
          <div className="space-y-4">
            <div className="stamp-sm">
              <div className="relative isolate overflow-hidden px-6 py-8 lg:py-12">
                <DreamScene className="absolute inset-0 -z-10 h-full w-full" grain={false} />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-800/85 to-teal-800/20" />
                <p className="text-[11px] font-bold tracking-[0.2em] text-gold-soft uppercase">
                  Bintang Latsol
                </p>
                <StarRating value={data.latsolStars} size="lg" className="mt-1" />
                <ProgressBar
                  className="mt-5 max-w-[280px]"
                  label="XP bab ini"
                  value={data.xpEarned}
                  max={data.xpMax}
                  tone="gold"
                  dark
                />
              </div>
            </div>
            <div>
              <h2 className="mb-2 text-xs font-bold tracking-[0.2em] text-gold-deep uppercase">
                Submateri
              </h2>
              <div className="flex flex-wrap gap-2">
                {data.submateri.map((s) => (
                  <Badge key={s} tone="gold">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          <section aria-labelledby="tahap-title">
            <h2 id="tahap-title" className="mb-3 font-display text-xl text-slate">
              Tahap bab
            </h2>
            <StageStepper
              stages={data.stages}
              onOpen={(stage) => navigate(`/bab/${id}/${stage}`)}
            />
            <p className="mt-3 text-xs text-slate-mute">
              Latsol terbuka setelah Belajar selesai. Review terbuka setelah Latsol lulus.
            </p>
          </section>
        </Container>
      )}
    </AppScreen>
  );
}
