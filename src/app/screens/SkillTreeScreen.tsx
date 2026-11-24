import { useNavigate } from "react-router";
import { FourStar, IconCheck, IconLock, ProgressBar } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { SubtestSticker } from "../components/StorybookWidgets";
import { useApi } from "../hooks";
import type { SkillBranch } from "../types";

function BranchSection({ branch }: { branch: SkillBranch }) {
  const navigate = useNavigate();
  const pct = branch.total ? Math.round((branch.mastered / branch.total) * 100) : 0;
  const complete = branch.total > 0 && branch.mastered === branch.total;

  return (
    <section
      aria-labelledby={`branch-${branch.id}`}
      className="px-box-dark bg-[#141b3d] p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          <SubtestSticker short={branch.short} size="sm" />
          <div className="min-w-0">
            <h2 id={`branch-${branch.id}`} className="truncate text-lg leading-tight text-paper">
              {branch.name}
            </h2>
            <p className="text-xs text-sky-100/75">
              {branch.mastered} dari {branch.total} submateri dikuasai
            </p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold tabular-nums ${
            complete ? "bg-teal-600 text-white" : "bg-white/10 text-[#ffd780]"
          }`}
        >
          {pct}%
        </span>
      </div>

      <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
        {branch.leaves.map((leaf) => (
          <li key={leaf.id}>
            <button
              type="button"
              onClick={() => navigate(`/bab/${leaf.chapterId}`)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left ring-1 transition-colors ${
                leaf.mastered
                  ? "bg-[#ffd780]/12 ring-[#ffd780]/35 hover:bg-[#ffd780]/18"
                  : "bg-white/5 ring-white/10 hover:bg-white/10"
              }`}
              aria-label={`${leaf.name} (${leaf.chapterTitle}), ${leaf.mastered ? "dikuasai" : "belum dikuasai"}`}
            >
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-full ${
                  leaf.mastered
                    ? "bg-[#f5b841] text-[#141b3d]"
                    : "bg-[#111834] text-sky-100/60 ring-1 ring-white/15"
                }`}
              >
                {leaf.mastered ? (
                  <IconCheck className="size-4" />
                ) : (
                  <FourStar size={11} className="text-[#ffd780]/70" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-paper">{leaf.name}</span>
                <span className="block truncate text-xs text-sky-100/70">{leaf.chapterTitle}</span>
              </span>
              <span
                className={`shrink-0 text-xs font-bold ${
                  leaf.mastered ? "text-[#ffd780]" : "text-[#7ccbf7] group-hover:text-paper"
                }`}
              >
                {leaf.mastered ? "Dikuasai" : "Pelajari →"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pohon keahlian bergaya 16-bit JRPG Pixel Art. */
export function SkillTreeScreen() {
  const { data, error, loading, reload } = useApi(() => api.getSkillTree());
  const active = data?.branches.filter((b) => b.implemented) ?? [];
  const soon = data?.branches.filter((b) => !b.implemented) ?? [];

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b-2 border-[#f5b841]/40 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl leading-tight text-[#ffd780] sm:text-3xl">Pohon keahlian</h1>
            <p className="mt-1 text-sm text-sky-100/80">
              Submateri menyala otomatis saat kamu lulus Latsol di bab terkait.
            </p>
          </div>
          {data && (
            <div className="px-box-dark w-full bg-[#141b3d] p-3 sm:w-72">
              <ProgressBar
                label="Submateri dikuasai"
                value={data.totalMastered}
                max={data.totalSkills}
                tone="gold"
                dark
              />
            </div>
          )}
        </div>
      </header>

      {loading && <ScreenLoading label="Memuat pohon keahlian" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}

      {data && (
        <div className="mx-auto w-full max-w-[1380px] space-y-8 px-4 py-6 sm:px-6 lg:py-10">
          <div className="grid gap-6 lg:grid-cols-2">
            {active.map((b) => (
              <BranchSection key={b.id} branch={b} />
            ))}
          </div>

          {soon.length > 0 && (
            <section
              aria-labelledby="soon-branches"
              className="border-2 border-dashed border-[#f5b841]/35 bg-[#141b3d]/60 px-5 py-4"
            >
              <h2 id="soon-branches" className="text-base text-[#ffd780]/90">
                Subtes mendatang
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {soon.map((b) => (
                  <li
                    key={b.id}
                    className="inline-flex items-center gap-2 border border-white/20 bg-[#111834] px-3 py-1.5 text-xs text-sky-100/75"
                  >
                    <IconLock className="size-3.5 text-paper/50" />
                    <span>{b.name}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
