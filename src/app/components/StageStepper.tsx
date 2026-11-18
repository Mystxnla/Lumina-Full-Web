import { Button, IconCheck, IconLock, IconScroll, IconTarget, IconXRay } from "@/lumina-ui";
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

/** Tiga tahap berurutan di detail bab (FR-6.1, FR-6.2). */
export function StageStepper({
  stages,
  onOpen,
}: {
  stages: { key: StageKey; status: StageStatus }[];
  onOpen: (stage: StageKey) => void;
}) {
  return (
    <ol className="relative space-y-3">
      <span
        className="absolute top-8 bottom-8 left-[27px] border-l-2 border-dashed border-paper-line"
        aria-hidden="true"
      />
      {stages.map(({ key, status }, i) => {
        const { name, desc, Icon } = META[key];
        return (
          <li
            key={key}
            className="relative flex items-center gap-3 rounded-2xl bg-white/70 p-3 ring-1 ring-paper-line"
          >
            <span
              className={`relative grid size-14 shrink-0 place-items-center rounded-full ${
                status === "done"
                  ? "bg-teal-600 text-white"
                  : status === "available"
                    ? "bg-slate text-gold ring-2 ring-gold"
                    : "bg-paper-2 text-slate-mute"
              }`}
            >
              {status === "done" ? (
                <IconCheck className="size-6" />
              ) : status === "locked" ? (
                <IconLock className="size-5" />
              ) : (
                <Icon className="size-6" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
                Tahap {i + 1}
              </p>
              <p className="font-display text-lg leading-tight text-slate">{name}</p>
              <p className="text-xs text-slate-mute">{desc}</p>
              <p
                className={`mt-1 text-xs font-bold ${status === "done" ? "text-teal-600" : status === "available" ? "text-gold-deep" : "text-slate-mute"}`}
              >
                {STATUS_TEXT[status]}
              </p>
            </div>
            {status !== "locked" && (
              <Button
                size="sm"
                icon="none"
                variant={status === "available" ? "primary" : "ghost-dark"}
                onClick={() => onOpen(key)}
              >
                {status === "done" ? "Ulangi" : "Mulai"}
              </Button>
            )}
          </li>
        );
      })}
    </ol>
  );
}
