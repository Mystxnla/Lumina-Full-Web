import type { ReactNode } from "react";
import { RoundIconButton } from "@/lumina-ui";

function IconBack({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}

/** Header layar kertas: tombol kembali, judul, dan slot di kanan. Menempel di atas. */
export function AppHeader({
  title,
  subtitle,
  onBack,
  backLabel = "Kembali",
  right,
  children,
  width = "lg",
}: {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  right?: ReactNode;
  children?: ReactNode;
  /** Samakan dengan lebar isi layar: md untuk kuis, lg untuk layar biasa. */
  width?: "md" | "lg";
}) {
  return (
    <header className="sticky top-[var(--shell-top,0px)] z-30 border-b border-paper-line/80 bg-paper/90 backdrop-blur-md">
      <div
        className={`mx-auto w-full px-4 py-3 sm:px-6 ${width === "md" ? "max-w-3xl" : "max-w-6xl"}`}
      >
        <div className="flex items-center gap-3">
          {onBack && (
            <RoundIconButton label={backLabel} onClick={onBack}>
              <IconBack className="size-5" />
            </RoundIconButton>
          )}
          <div className="min-w-0 flex-1">
            {subtitle && (
              <p className="truncate text-[11px] font-bold tracking-[0.2em] text-gold-deep uppercase">
                {subtitle}
              </p>
            )}
            <h1 className="truncate text-xl leading-tight text-slate sm:text-2xl">{title}</h1>
          </div>
          {right}
        </div>
        {children && <div className="mt-3">{children}</div>}
      </div>
    </header>
  );
}
