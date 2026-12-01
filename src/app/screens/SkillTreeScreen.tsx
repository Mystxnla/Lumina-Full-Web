import { useNavigate } from "react-router";
import { FourStar, IconLock, ProgressBar } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { SkillBranch } from "../types";

function BranchSection({ branch }: { branch: SkillBranch }) {
  const navigate = useNavigate();
  const pct = branch.total ? Math.round((branch.mastered / branch.total) * 100) : 0;
  const complete = branch.total > 0 && branch.mastered === branch.total;

  return (
    <section
      aria-labelledby={`branch-${branch.id}`}
      className="overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#162048_0%,#0f1633_100%)] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.1),0_18px_38px_-24px_rgba(0,0,0,0.8)]"
    >
      {/* Header cabang dengan emblem bintang & progres tipis */}
      <div className="px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span
              aria-hidden="true"
              className={`grid size-9 shrink-0 place-items-center rounded-xl transition-colors ${
                complete
                  ? "bg-[#ffd780]/15 text-[#ffd780] shadow-[inset_0_0_0_1px_rgba(255,215,128,0.3)]"
                  : "bg-white/6 text-sky-200/75 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
              }`}
            >
              <FourStar size={16} />
            </span>
            <div className="min-w-0">
              <h2 id={`branch-${branch.id}`} className="truncate text-lg leading-tight text-paper">
                {branch.name}
              </h2>
              <p className="mt-0.5 text-xs text-sky-100/65">
                {branch.mastered} dari {branch.total} submateri dikuasai
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 pt-0.5 text-xs font-semibold tabular-nums ${
              complete ? "text-[#ffd780]" : "text-sky-100/75"
            }`}
          >
            {pct}%
          </span>
        </div>

        {/* Garis progres konstelasi tipis */}
        <div
          aria-hidden="true"
          className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#c9a45a] to-[#ffd780] transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Daftar submateri bersih tanpa kotak-dalam-kotak */}
      <ul className="divide-y divide-white/[0.07] border-t border-white/[0.07]">
        {branch.leaves.map((leaf) => (
          <li key={leaf.id}>
            <button
              type="button"
              onClick={() => navigate(`/bab/${leaf.chapterId}`)}
              className="group flex w-full items-center gap-3.5 px-5 py-3.5 text-left transition-colors duration-200 hover:bg-white/[0.04]"
              aria-label={`${leaf.name} (${leaf.chapterTitle}), ${leaf.mastered ? "dikuasai" : "belum dikuasai"}`}
            >
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center"
              >
                {leaf.mastered ? (
                  <FourStar
                    size={14}
                    className="text-[#ffd780] drop-shadow-[0_0_6px_rgba(255,215,128,0.55)]"
                  />
                ) : (
                  <span className="size-2 rounded-full bg-white/25 ring-2 ring-white/10 transition-colors group-hover:bg-[#ffd780]/70" />
                )}
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-sm font-semibold transition-colors ${
                    leaf.mastered
                      ? "text-paper group-hover:text-[#ffd780]"
                      : "text-paper/80 group-hover:text-paper"
                  }`}
                >
                  {leaf.name}
                </span>
                <span className="block truncate text-xs text-sky-100/55">{leaf.chapterTitle}</span>
              </span>

              <span
                aria-hidden="true"
                className={`shrink-0 text-xs font-semibold transition-all duration-200 ${
                  leaf.mastered
                    ? "text-[#ffd780]/60 opacity-0 group-hover:translate-x-0.5 group-hover:opacity-100"
                    : "text-sky-200/75 group-hover:translate-x-0.5 group-hover:text-[#ffd780]"
                }`}
              >
                {leaf.mastered ? "Ulangi →" : "Pelajari →"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pohon keahlian bergaya konstelasi navy & emas. */
export function SkillTreeScreen() {
  const { data, error, loading, reload } = useApi(() => api.getSkillTree());
  const active = data?.branches.filter((b) => b.implemented) ?? [];
  const soon = data?.branches.filter((b) => !b.implemented) ?? [];

  return (
    <div className="pixel-sky-bg min-h-[calc(100svh-var(--shell-top,0px))] text-paper">
      <header className="border-b border-white/10 bg-[#0e142d]">
        <div className="mx-auto flex max-w-[1380px] flex-col gap-4 px-4 py-5 sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div>
            <h1 className="text-2xl leading-tight text-[#ffd780] sm:text-3xl">Pohon keahlian</h1>
            <p className="mt-1 text-sm text-sky-100/75">
              Submateri menyala otomatis saat kamu lulus Latsol di bab terkait.
            </p>
          </div>
          {data && (
            <div className="w-full rounded-2xl bg-[#141b3d] px-4 py-3 shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14)] sm:w-72">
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
              className="rounded-2xl bg-[#121a3b]/70 px-5 py-4 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]"
            >
              <h2 id="soon-branches" className="text-sm font-semibold text-sky-100/70">
                Subtes mendatang
              </h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {soon.map((b) => (
                  <li
                    key={b.id}
                    className="inline-flex items-center gap-2 rounded-full bg-white/[0.04] px-3 py-1.5 text-xs text-sky-100/70 ring-1 ring-white/10"
                  >
                    <IconLock className="size-3.5 text-paper/45" />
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
