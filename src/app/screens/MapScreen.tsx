import { useState } from "react";
import { useNavigate } from "react-router";
import { Badge, Button, Dialog, FourStar, Notice, ProgressBar, SkyScene, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { ConstellationMap } from "../components/Constellation";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { MapChapter } from "../types";

/** Pita langit di puncak peta: kampus impian di kejauhan. */
function MapHero({ campusName, majorName }: { campusName: string; majorName: string }) {
  return (
    <div className="relative h-56 overflow-hidden sm:h-64">
      <SkyScene
        className="absolute inset-0 h-full w-full"
        castle
        star={{ x: 800, y: 300, size: 110 }}
      />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-night-900" />
      <div className="absolute inset-x-0 top-6 text-center">
        <p className="text-[11px] font-bold tracking-[0.3em] text-gold uppercase">Tujuan akhir</p>
        <p className="glow-text mt-1 font-display text-2xl text-paper">
          {campusName || "Kampus belum dipilih"}
        </p>
        <p className="text-sm text-sky-100/85">{majorName || "Pilih kampus dulu untuk menentukan tujuan"}</p>
      </div>
    </div>
  );
}

/** Header menempel: progres bab dan bar XP kampus. */
function StickyMapHeader({
  done,
  total,
  campusXp,
  campusXpTarget,
}: {
  done: number;
  total: number;
  campusXp: number;
  campusXpTarget: number;
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/75 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold tracking-[0.2em] text-gold uppercase">
            Peta perjalanan · {done}/{total} bab
          </p>
          <h1 className="truncate text-xl leading-tight text-paper">Rute bintang</h1>
        </div>
      </div>
      <ProgressBar
        className="mt-3"
        label="Bar kampus (XP)"
        value={campusXp}
        max={campusXpTarget}
        tone="gold"
        dark
      />
    </header>
  );
}

/** Ringkasan bab saat node diklik, sebelum user masuk ke layar detail. */
function ChapterDialog({
  chapter,
  onClose,
  onOpen,
}: {
  chapter: MapChapter | null;
  onClose: () => void;
  onOpen: () => void;
}) {
  const done = chapter?.status === "done";
  return (
    <Dialog
      open={chapter !== null}
      onClose={onClose}
      title={chapter?.title ?? "Bab"}
      confirmLabel="Buka bab"
      onConfirm={onOpen}
    >
      {chapter && (
        <div className="space-y-4 text-left">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
            {chapter.subtestName}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {chapter.submateri.map((s) => (
              <Badge key={s} tone="gold">
                {s}
              </Badge>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-xl bg-paper-2/70 px-3 py-2.5 ring-1 ring-paper-line">
            <span className="text-sm font-bold text-slate">Bintang Latsol</span>
            <StarRating value={chapter.stars} size="sm" />
          </div>
          <ProgressBar
            label="XP bab ini"
            value={chapter.xp}
            max={chapter.xpMax}
            tone="gold"
            dark
          />
          <p className={`text-xs font-bold ${done ? "text-teal-600" : "text-gold-deep"}`}>
            {done ? "Bab selesai — bebas dikerjakan ulang." : "Bisa dikerjakan sekarang."}
          </p>
        </div>
      )}
    </Dialog>
  );
}

/** S5 Peta perjalanan (beranda) versi konstelasi. */
export function MapScreen() {
  const { data, error, loading, reload } = useApi(() => api.getMap());
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<MapChapter | null>(null);

  return (
    <div className="min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper">
      {data ? (
        <>
          <MapHero campusName={data.campusName} majorName={data.majorName} />
          <StickyMapHeader
            done={data.chaptersDone}
            total={data.chaptersTotal}
            campusXp={data.campusXp}
            campusXpTarget={data.campusXpTarget}
          />
        </>
      ) : (
        <div className="h-[60px]" />
      )}

      {loading && <ScreenLoading label="Membuka peta" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}

      {data && (
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          {data.allDone ? (
            <div className="mb-6">
              <Notice title="Bar kampus penuh!" className="rounded-2xl">
                <Button size="sm" className="mt-2" onClick={() => navigate("/ending")}>
                  Lihat layar akhir
                </Button>
              </Notice>
            </div>
          ) : (
            <p className="mb-5 flex items-center gap-2 text-sm text-sky-100/75">
              <FourStar size={11} className="text-gold" />
              Pilih bab mana pun untuk dimulai. Selesaikan semua bab untuk membuka layar akhir.
              {user?.name ? ` Tetap semangat, ${user.name}!` : ""}
            </p>
          )}

          <ConstellationMap groups={data.groups} onOpen={(c) => setSelected(c)} />

          <p className="mt-8 text-center text-xs text-sky-100/55">
            <FourStar size={10} className="mr-1 inline text-gold" /> Tujuh subtes SNBT · bab boleh
            dikerjakan dalam urutan bebas
          </p>
        </div>
      )}

      <ChapterDialog
        chapter={selected}
        onClose={() => setSelected(null)}
        onOpen={() => {
          if (selected) navigate(`/bab/${selected.id}`);
          setSelected(null);
        }}
      />
    </div>
  );
}
