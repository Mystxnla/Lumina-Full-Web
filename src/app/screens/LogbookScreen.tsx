import { useNavigate } from "react-router";
import { Badge, Button, IconScroll, ProgressBar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { LogbookEntry } from "../types";

function NightHeader({
  eyebrow,
  title,
  label,
  done,
  total,
}: {
  eyebrow: string;
  title: string;
  label: string;
  done: number;
  total: number;
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-white/10 bg-night-950/75 px-4 py-3 backdrop-blur-md sm:px-6">
      <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">{eyebrow}</p>
      <h1 className="truncate text-xl leading-tight text-paper">{title}</h1>
      <ProgressBar className="mt-3" label={label} value={done} max={total} tone="gold" dark />
    </header>
  );
}

function StatusBadge({ done }: { done: boolean }) {
  return done ? (
    <span className="rounded-full bg-teal-600 px-2.5 py-1 text-[11px] font-bold text-white">
      Selesai
    </span>
  ) : (
    <span className="rounded-full bg-gold px-2.5 py-1 text-[11px] font-bold text-night-950">
      Sedang berjalan
    </span>
  );
}

function EntryCard({ entry }: { entry: LogbookEntry }) {
  const navigate = useNavigate();
  return (
    <article className="overflow-hidden rounded-2xl bg-paper p-5 text-slate shadow-[0_18px_40px_-28px_rgba(8,17,58,0.55)] ring-1 ring-paper-line">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
            {entry.subtestName}
          </p>
          <h3 className="mt-0.5 font-display text-lg leading-tight text-slate">{entry.title}</h3>
        </div>
        <StatusBadge done={entry.done} />
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {entry.submateri.map((s) => (
          <Badge key={s} tone="gold">
            {s}
          </Badge>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-mute">Bintang Latsol</span>
          <StarRating value={entry.stars} size="sm" />
        </div>
        <span className="rounded-md bg-gold-soft px-2 py-1 text-[11px] font-bold text-gold-deep">
          {entry.xp}/{entry.xpMax} XP
        </span>
      </div>

      <ProgressBar className="mt-3" label="XP bab" value={entry.xp} max={entry.xpMax} tone="gold" />

      <Button
        size="sm"
        icon="none"
        variant={entry.done ? "ghost-dark" : "primary"}
        className="mt-4 w-full justify-center"
        onClick={() => navigate(`/bab/${entry.chapterId}`)}
      >
        {entry.done ? "Kerjakan ulang" : "Lanjutkan"}
      </Button>
    </article>
  );
}

/** Logbook: bab yang pernah dikerjakan, bisa dibuka ulang untuk review. */
export function LogbookScreen() {
  const { data, error, loading, reload } = useApi(() => api.getLogbook());
  const navigate = useNavigate();
  return (
    <div className="min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper">
      {data ? (
        <NightHeader
          eyebrow="Logbook"
          title="Bab yang pernah dikerjakan"
          label="Bab selesai"
          done={data.totalDone}
          total={data.totalChapters}
        />
      ) : (
        <div className="h-[60px]" />
      )}
      {loading && <ScreenLoading label="Memuat logbook" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}
      {data && (
        <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6">
          {data.entries.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-white/15 bg-white/5 p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-night-950/60 text-gold">
                <IconScroll className="size-5" />
              </span>
              <p className="mt-3 font-display text-lg text-paper">Belum ada catatan</p>
              <p className="mt-1 text-sm text-sky-100/70">
                Bab yang kamu kerjakan akan tercatat di sini untuk diulang kapan saja.
              </p>
              <Button size="sm" className="mt-4" onClick={() => navigate("/peta")}>
                Buka peta perjalanan
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data.entries.map((e) => (
                <EntryCard key={e.chapterId} entry={e} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
