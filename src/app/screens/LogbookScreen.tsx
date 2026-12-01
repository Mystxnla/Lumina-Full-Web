import { useNavigate } from "react-router";
import { Button, FourStar, IconCheck, IconScroll, ProgressBar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { LogbookEntry } from "../types";

function StageStep({ label, done }: { label: string; done: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
        done ? "text-[#ffd780]" : "text-sky-100/45"
      }`}
    >
      {done ? (
        <IconCheck className="size-3.5 text-[#ffd780]" />
      ) : (
        <span aria-hidden="true" className="size-1.5 rounded-full bg-white/25" />
      )}
      {label}
    </span>
  );
}

function EntryCard({ entry }: { entry: LogbookEntry }) {
  const navigate = useNavigate();

  const nextAction = !entry.belajar
    ? { label: "Lanjut Belajar", to: `/bab/${entry.chapterId}/belajar` }
    : !entry.latsolPassed
      ? { label: "Lanjut Latsol", to: `/bab/${entry.chapterId}/latsol` }
      : !entry.review
        ? { label: "Lanjut Review", to: `/bab/${entry.chapterId}/review` }
        : { label: "Buka bab", to: `/bab/${entry.chapterId}` };

  return (
    <article className="overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-5 text-paper shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <FourStar
              size={16}
              className={`shrink-0 ${
                entry.done
                  ? "text-[#ffd780] drop-shadow-[0_0_8px_rgba(255,215,128,0.5)]"
                  : "text-sky-200/70"
              }`}
            />
            <h2 className="font-display text-lg leading-tight text-paper">{entry.title}</h2>
            <span className="text-xs text-sky-100/55">· {entry.subtestName}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <StageStep label="1. Belajar" done={entry.belajar} />
            <StageStep label="2. Latsol" done={entry.latsolPassed} />
            <StageStep label="3. Review" done={entry.review} />
          </div>

          {entry.submateri.length > 0 && (
            <p className="mt-2.5 text-xs text-sky-100/60">
              {entry.submateri.join(" · ")}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-3.5 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex items-center gap-3">
            <StarRating value={entry.stars} size="sm" />
            <span className="text-xs font-semibold text-[#ffd780] tabular-nums">
              {entry.xp}/{entry.xpMax} XP
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!entry.done && (
              <Button
                size="sm"
                icon="none"
                variant="ghost-light"
                onClick={() => navigate(`/bab/${entry.chapterId}`)}
              >
                Detail
              </Button>
            )}
            <Button size="sm" icon="none" onClick={() => navigate(nextAction.to)}>
              {nextAction.label} →
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Logbook perjalanan bergaya konstelasi navy & emas. */
export function LogbookScreen() {
  const { data, error, loading, reload } = useApi(() => api.getLogbook(), [], {
    cacheKey: "logbook",
  });
  const navigate = useNavigate();

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b border-white/10 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl leading-tight text-[#ffd780] sm:text-3xl">
              Logbook perjalanan
            </h1>
            <p className="mt-1 text-sm text-sky-100/75">
              Riwayat bab yang sedang atau sudah kamu kerjakan.
            </p>
          </div>
          {data && (
            <div className="w-full rounded-2xl bg-[#141b3d] px-4 py-3 shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14)] sm:w-72">
              <ProgressBar
                label="Bab tuntas"
                value={data.totalDone}
                max={data.totalChapters}
                tone="gold"
                dark
              />
            </div>
          )}
        </div>
      </header>

      {loading && <ScreenLoading label="Memuat logbook" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}

      {data && (
        <div className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-6 lg:py-10">
          {data.entries.length === 0 ? (
            <div className="mx-auto max-w-lg rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] p-8 text-center shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1)]">
              <IconScroll className="mx-auto size-7 text-[#ffd780]" />
              <p className="mt-3 font-display text-lg text-paper">Belum ada catatan perjalanan</p>
              <p className="mt-1 text-sm text-sky-100/70">
                Mulai bab pertamamu di peta wilayah, dan progres tiap tahapnya akan tercatat di
                sini.
              </p>
              <Button className="mt-5" size="sm" icon="none" onClick={() => navigate("/peta")}>
                Buka peta perjalanan →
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
