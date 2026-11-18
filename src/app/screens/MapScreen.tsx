import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Button,
  Dialog,
  FourStar,
  IconLock,
  IslandArt,
  Notice,
  ProgressBar,
  SkyScene,
  StarDust,
  StarRating,
} from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ISLAND_ROW, IslandNode, MapPath, POSITION_X, StickyHeader } from "../components/map";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { StageStepper } from "../components/StageStepper";
import { useApi } from "../hooks";
import type { MapIsland } from "../types";

const BOTTOM_PAD = 160;
const TOP_PAD = 330;

function useWidth<T extends HTMLElement>() {
  const [el, setEl] = useState<T | null>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [el]);
  return { ref: setEl, width };
}

const isDesktop = () => window.matchMedia("(min-width: 1024px)").matches;

/** Panel samping di desktop: ringkasan bab yang dipilih tanpa pindah layar. */
function ChapterPanel({ chapterId }: { chapterId: string }) {
  const navigate = useNavigate();
  const { data, error, loading, reload } = useApi(() => api.getChapter(chapterId), [chapterId]);
  if (loading) return <ScreenLoading label="Membuka bab" dark />;
  if (error || !data)
    return <ScreenError message={error ?? "Bab tidak ditemukan."} onRetry={reload} dark />;
  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">{data.subtest}</p>
        <h2 className="mt-1 text-3xl leading-tight text-paper">{data.title}</h2>
        <div className="mt-3 flex items-center gap-3">
          <StarRating value={data.latsolStars} />
          <span className="text-xs text-sky-100/70">Bintang Latsol</span>
        </div>
        <ProgressBar
          className="mt-4"
          label="XP bab ini"
          value={data.xpEarned}
          max={data.xpMax}
          tone="gold"
          dark
        />
      </div>
      <div className="rounded-2xl bg-paper p-3">
        <StageStepper
          stages={data.stages}
          onOpen={(stage) => navigate(`/bab/${chapterId}/${stage}`)}
        />
      </div>
      <Button
        variant="ghost-light"
        icon="none"
        className="w-full justify-center"
        onClick={() => navigate(`/bab/${chapterId}`)}
      >
        Lihat detail bab
      </Button>
    </div>
  );
}

function Legend() {
  const items = [
    { tone: "done" as const, label: "Selesai, dengan 1 sampai 3 bintang" },
    { tone: "active" as const, label: "Aktif, sedang dikerjakan" },
    { tone: "locked" as const, label: "Terkunci" },
    { tone: "boss" as const, label: "Boss Subtes" },
    { tone: "soon" as const, label: "Segera hadir" },
  ];
  return (
    <section aria-labelledby="legenda" className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
      <h2 id="legenda" className="text-xs font-bold tracking-[0.2em] text-gold uppercase">
        Status pulau
      </h2>
      <ul className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it.tone} className="flex items-center gap-3 text-sm text-sky-100/85">
            <IslandArt tone={it.tone} className="w-10 shrink-0" />
            {it.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** S5 Peta perjalanan (beranda). Desktop: peta di tengah, panel bab di kanan. */
export function MapScreen() {
  const { data, error, loading, reload } = useApi(() => api.getMap());
  const { user } = useAuth();
  const navigate = useNavigate();
  const { ref: mapRef, width } = useWidth<HTMLDivElement>();
  const activeRef = useRef<HTMLButtonElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const [boss, setBoss] = useState<MapIsland | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  // FR-5.3: gulung otomatis ke pulau aktif.
  useEffect(() => {
    if (!data || !width) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = activeRef.current ?? (data.allDone ? topRef.current : null);
    target?.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" });
  }, [data, width]);

  const islands = data?.islands ?? [];
  const activeChapter = islands.find((i) => i.status === "active")?.chapterId ?? null;
  const panelChapter = selected ?? activeChapter;

  const open = (island: MapIsland) => {
    if (island.status === "boss") setBoss(island);
    else if (island.chapterId) {
      // Desktop: tampilkan di panel samping. HP: buka layar detail bab.
      if (isDesktop()) setSelected(island.chapterId);
      else navigate(`/bab/${island.chapterId}`);
    }
  };

  const height = BOTTOM_PAD + TOP_PAD + Math.max(islands.length - 1, 0) * ISLAND_ROW;

  return (
    <div className="min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper lg:grid lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="min-w-0">
        {data ? (
          <StickyHeader
            subtestName={data.subtestName}
            islandsDone={data.islandsDone}
            islandsTotal={data.islandsTotal}
            campusXp={data.campusXp}
            campusXpTarget={data.campusXpTarget}
          />
        ) : (
          <div className="h-[100px]" />
        )}

        {loading && <ScreenLoading label="Membuka peta" dark />}
        {error && <ScreenError message={error} onRetry={reload} dark />}

        {data && (
          <>
            {data.allDone && (
              <div className="sticky top-[calc(var(--shell-top,0px)+104px)] z-20 px-4 pt-3 lg:hidden">
                <Notice title="Bar kampus penuh!" className="rounded-2xl">
                  <Button size="sm" className="mt-2" onClick={() => navigate("/ending")}>
                    Lihat layar akhir
                  </Button>
                </Notice>
              </div>
            )}

            <div
              ref={mapRef}
              className="relative mx-auto max-w-[640px] overflow-hidden"
              style={{ height }}
            >
              {/* Puncak: kampus impian */}
              <div ref={topRef} className="absolute inset-x-0 top-0 h-[360px]">
                <SkyScene
                  className="absolute inset-0 h-full w-full"
                  castle
                  star={{ x: 800, y: 300, size: 120 }}
                />
                <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-night-900" />
                <div className="absolute inset-x-0 top-6 text-center">
                  <p className="text-[11px] font-bold tracking-[0.3em] text-gold uppercase">
                    Tujuan akhir
                  </p>
                  <p className="glow-text mt-1 font-display text-2xl text-paper">
                    {data.campusName}
                  </p>
                  <p className="text-sm text-sky-100/85">{data.majorName}</p>
                </div>
              </div>

              <svg
                className="pointer-events-none absolute inset-x-0 top-[340px] bottom-0 h-[calc(100%-340px)] w-full"
                preserveAspectRatio="none"
                viewBox="0 0 430 1600"
                aria-hidden="true"
              >
                <StarDust width={430} height={1600} count={120} seed={7} />
              </svg>

              {width > 0 && (
                <MapPath islands={islands} width={width} height={height} bottomPad={BOTTOM_PAD} />
              )}

              <ol>
                {islands.map((isl, i) => (
                  <li
                    key={isl.id}
                    className="absolute -translate-x-1/2 -translate-y-[38%]"
                    style={{
                      left: `${POSITION_X[isl.position]}%`,
                      top: height - BOTTOM_PAD - i * ISLAND_ROW,
                    }}
                  >
                    <IslandNode
                      island={isl}
                      onOpen={open}
                      ref={isl.status === "active" ? activeRef : undefined}
                    />
                  </li>
                ))}
              </ol>

              <p className="absolute inset-x-0 bottom-3 text-center text-xs text-sky-100/60">
                <FourStar size={10} className="mr-1 inline text-gold" /> Awal perjalanan{" "}
                {user?.name ? `· ${user.name}` : ""}
              </p>
            </div>
          </>
        )}
      </div>

      {/* Panel samping desktop */}
      <aside className="hidden border-l border-white/10 bg-night-950/50 lg:block">
        <div className="sticky top-0 flex max-h-svh flex-col gap-5 overflow-y-auto p-6">
          {data?.allDone && (
            <div className="rounded-2xl bg-gradient-to-br from-gold-deep to-gold p-5 text-night-950">
              <p className="font-display text-xl">Bar kampus penuh!</p>
              <p className="mt-1 text-sm">Semua bab selesai. Saatnya melihat layar akhir.</p>
              <Button size="sm" className="mt-3" onClick={() => navigate("/ending")}>
                Lihat layar akhir
              </Button>
            </div>
          )}
          {panelChapter ? (
            <>
              <p className="flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-sky-100/70 uppercase">
                <FourStar size={10} className="text-gold" />{" "}
                {selected && selected !== activeChapter ? "Bab dipilih" : "Bab aktif"}
              </p>
              <ChapterPanel chapterId={panelChapter} />
            </>
          ) : (
            data && (
              <p className="flex items-center gap-2 text-sky-100/80">
                <IconLock className="size-4" /> Pilih pulau yang sudah terbuka untuk melihat
                detailnya.
              </p>
            )
          )}
          <Legend />
        </div>
      </aside>

      <Dialog
        open={boss !== null}
        onClose={() => setBoss(null)}
        title={boss?.title ?? "Boss"}
        confirmLabel="Mengerti"
        cancelLabel={null}
      >
        Boss Subtes berisi 10 soal campuran dengan timer. Fitur ini hadir di versi berikutnya.
      </Dialog>
    </div>
  );
}
