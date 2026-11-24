import { useNavigate } from "react-router";
import { IconCheck, IconScroll, ProgressBar, StarRating } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { SubtestSticker } from "../components/StorybookWidgets";
import { useApi } from "../hooks";
import type { LogbookEntry } from "../types";

function StagePill({ label, done }: { label: string; done: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
        done
          ? "bg-teal-100 text-teal-800 ring-1 ring-teal-600/30"
          : "bg-paper-2 text-slate-mute ring-1 ring-paper-line"
      }`}
    >
      {done && <IconCheck className="size-3.5 text-teal-600" />}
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
    <article className="px-box-paper p-5 text-slate">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <SubtestSticker short={entry.subtestShort} size="sm" />
            <h2 className="font-display text-lg leading-tight text-slate">{entry.title}</h2>
            <span className="text-xs text-slate-mute">· {entry.subtestName}</span>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StagePill label="1. Belajar" done={entry.belajar} />
            <StagePill label="2. Latsol" done={entry.latsolPassed} />
            <StagePill label="3. Review" done={entry.review} />
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {entry.submateri.map((s) => (
              <span
                key={s}
                className="border border-[#c9a45a] bg-gold-soft px-2 py-0.5 text-xs font-bold text-[#8a5320]"
              >
                {s}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-[#d8c9a3] pt-3 lg:flex-col lg:items-end lg:border-t-0 lg:pt-0">
          <div className="flex items-center gap-3">
            <StarRating value={entry.stars} size="sm" />
            <span className="border-2 border-[#141b3d] bg-[#ffd780] px-2.5 py-1 text-xs font-bold text-[#141b3d] tabular-nums">
              {entry.xp}/{entry.xpMax} XP
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!entry.done && (
              <button
                type="button"
                className="px-btn-sky inline-flex h-10 items-center px-3.5 font-display text-xs"
                onClick={() => navigate(`/bab/${entry.chapterId}`)}
              >
                Detail
              </button>
            )}
            <button
              type="button"
              className={`${
                entry.done ? "px-btn-teal" : "px-btn-gold"
              } inline-flex h-10 items-center px-4 font-display text-xs`}
              onClick={() => navigate(nextAction.to)}
            >
              {nextAction.label} →
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Logbook bergaya 16-bit JRPG Pixel Art. */
export function LogbookScreen() {
  const { data, error, loading, reload } = useApi(() => api.getLogbook());
  const navigate = useNavigate();

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b-2 border-[#f5b841]/40 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl leading-tight text-[#ffd780] sm:text-3xl">
              Logbook perjalanan
            </h1>
            <p className="mt-1 text-sm text-sky-100/80">
              Riwayat bab yang sedang atau sudah kamu kerjakan.
            </p>
          </div>
          {data && (
            <div className="px-box-dark w-full bg-[#141b3d] p-3 sm:w-72">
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
            <div className="px-box-dark mx-auto max-w-lg bg-[#141b3d] p-8 text-center">
              <span className="mx-auto grid size-12 place-items-center border-2 border-[#f5b841] bg-[#111834] text-[#ffd780]">
                <IconScroll className="size-5" />
              </span>
              <p className="mt-3 font-display text-lg text-paper">Belum ada catatan perjalanan</p>
              <p className="mt-1 text-sm text-sky-100/75">
                Mulai bab pertamamu di peta wilayah, dan progres tiap tahapnya akan tercatat di
                sini.
              </p>
              <button
                type="button"
                className="px-btn-gold mt-5 inline-flex h-11 items-center px-5 font-display text-sm"
                onClick={() => navigate("/peta")}
              >
                Buka peta perjalanan →
              </button>
            </div>
          ) : (
            <div className="space-y-5">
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
