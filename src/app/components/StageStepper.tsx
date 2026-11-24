import { IconCheck, IconLock, IconScroll, IconTarget, IconXRay } from "@/lumina-ui";
import type { StageKey, StageStatus } from "../types";

const META: Record<StageKey, { name: string; desc: string; Icon: typeof IconScroll }> = {
  belajar: { name: "Belajar", desc: "Kartu materi dan soal pemanasan", Icon: IconScroll },
  latsol: { name: "Latsol", desc: "Kuis, skor, dan bintang. Lulus minimal 70%", Icon: IconTarget },
  review: { name: "Review", desc: "Ulang soal salah dan soal serupa", Icon: IconXRay },
};

const STATUS_TEXT: Record<StageStatus, string> = {
  locked: "Terkunci",
  available: "Bisa dikerjakan",
  done: "Selesai",
};

/** Tiga tahap berurutan di detail bab bergaya kotak pixel 16-bit JRPG. */
export function StageStepper({
  stages,
  onOpen,
}: {
  stages: { key: StageKey; status: StageStatus }[];
  onOpen: (stage: StageKey) => void;
}) {
  return (
    <ol className="relative space-y-3.5">
      <span
        className="absolute top-8 bottom-8 left-[27px] border-l-2 border-dashed border-[#141b3d]/35"
        aria-hidden="true"
      />
      {stages.map(({ key, status }, i) => {
        const { name, desc, Icon } = META[key];
        return (
          <li
            key={key}
            className={`relative flex items-center gap-3.5 rounded-2xl p-3.5 ${
              status === "locked"
                ? "border border-dashed border-paper-line bg-paper-2/70 opacity-85"
                : "px-card-paper"
            }`}
          >
            <span
              className={`relative grid size-12 shrink-0 place-items-center rounded-full ${
                status === "done"
                  ? "bg-teal-600 text-white"
                  : status === "available"
                    ? "bg-[#141b3d] text-[#ffd780] ring-2 ring-[#f5b841]"
                    : "bg-paper-2 text-slate-mute ring-1 ring-paper-line"
              }`}
            >
              {status === "done" ? (
                <IconCheck className="size-5" />
              ) : status === "locked" ? (
                <IconLock className="size-5" />
              ) : (
                <Icon className="size-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-tight text-slate">
                <span className="text-slate-mute">{i + 1}.</span> {name}
              </p>
              <p className="text-xs text-slate-mute">{desc}</p>
              <p
                className={`mt-1 text-xs font-bold ${
                  status === "done"
                    ? "text-teal-600"
                    : status === "available"
                      ? "text-[#8a5320]"
                      : "text-slate-mute"
                }`}
              >
                {STATUS_TEXT[status]}
              </p>
            </div>
            {status !== "locked" && (
              <button
                type="button"
                className={`${
                  status === "available" ? "px-btn-gold" : "px-btn-sky"
                } inline-flex h-10 shrink-0 items-center px-4 font-display text-xs`}
                onClick={() => onOpen(key)}
              >
                {status === "done" ? "Ulangi" : "Mulai"}
              </button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
