import { useNavigate } from "react-router";
import { FourStar, IconLock, ProgressBar } from "@/lumina-ui";
import { api } from "../api";
import { ScreenError, ScreenLoading } from "../components/ScreenState";
import { useApi } from "../hooks";
import type { SkillBranch } from "../types";

/** Header malam menempel dengan bar "skill dikuasai". */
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

function BranchCard({ branch }: { branch: SkillBranch }) {
  const navigate = useNavigate();
  if (!branch.implemented) {
    return (
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-night-900/40 p-5">
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-night-950/70 font-display text-xs text-paper/50 ring-1 ring-white/15">
            {branch.short}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base text-paper/70">{branch.name}</p>
            <p className="text-[11px] font-bold text-sky-100/45">Subtes mendatang</p>
          </div>
          <IconLock className="size-4 text-paper/40" />
        </div>
      </section>
    );
  }
  return (
    <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-night-900/60 to-night-800/30 p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-night-950/70 font-display text-xs text-gold ring-1 ring-gold/40">
          {branch.short}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-base text-paper">{branch.name}</p>
          <p className="text-[11px] font-bold text-sky-100/65">
            {branch.mastered}/{branch.total} skill dikuasai
          </p>
        </div>
        <span className="text-[11px] font-bold text-gold">
          {branch.total ? Math.round((branch.mastered / branch.total) * 100) : 0}%
        </span>
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-2.5">
        {branch.leaves.map((leaf) => (
          <li key={leaf.id}>
            <button
              type="button"
              onClick={() => navigate(`/bab/${leaf.chapterId}`)}
              className={`group flex w-full items-center gap-2.5 rounded-2xl px-3 py-2.5 text-left ring-1 transition ${
                leaf.mastered
                  ? "bg-gold/15 ring-gold/40 hover:bg-gold/25"
                  : "bg-white/5 ring-white/10 hover:bg-white/10"
              }`}
              aria-label={`${leaf.name}, ${leaf.mastered ? "dikuasai" : "belum dikuasai"}`}
            >
              <span
                className={`relative grid size-8 shrink-0 place-items-center rounded-full ${
                  leaf.mastered
                    ? "bg-gradient-to-br from-gold-soft to-gold text-night-950 shadow-[0_0_12px_rgba(255,215,128,0.5)]"
                    : "bg-night-950/60 text-sky-100/50 ring-1 ring-white/15"
                }`}
              >
                {leaf.mastered ? (
                  <FourStar size={12} className="anim-twinkle" />
                ) : (
                  <span className="size-2 rounded-full bg-current opacity-50" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-paper">{leaf.name}</span>
                <span
                  className={`block text-[10px] font-bold ${leaf.mastered ? "text-gold" : "text-sky-100/50"}`}
                >
                  {leaf.mastered ? "Dikuasai" : "Belum"}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Pohon keahlian: submateri yang menyala saat Latsol lulus. */
export function SkillTreeScreen() {
  const { data, error, loading, reload } = useApi(() => api.getSkillTree());
  return (
    <div className="min-h-svh bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper">
      {data ? (
        <NightHeader
          eyebrow="Pohon keahlian"
          title="Skill yang dikuasai"
          label="Skill dikuasai"
          done={data.totalMastered}
          total={data.totalSkills}
        />
      ) : (
        <div className="h-[60px]" />
      )}
      {loading && <ScreenLoading label="Memuat pohon keahlian" dark />}
      {error && (
        <div className="px-4 py-10">
          <ScreenError message={error} onRetry={reload} dark />
        </div>
      )}
      {data && (
        <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6">
          <p className="mb-5 flex items-center gap-2 text-sm text-sky-100/75">
            <FourStar size={11} className="text-gold" />
            Tiap submateri menyala saat kamu lulus Latsol. Klik untuk membuka babnya.
          </p>
          <div className="grid gap-5 lg:grid-cols-2">
            {data.branches.map((b) => (
              <BranchCard key={b.id} branch={b} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
