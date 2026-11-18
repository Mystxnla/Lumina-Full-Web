import { Button, FourStar } from "@/lumina-ui";

export function ScreenLoading({ label = "Memuat", dark }: { label?: string; dark?: boolean }) {
  return (
    <div role="status" className="grid min-h-[60svh] place-items-center px-6 text-center">
      <div>
        <FourStar
          size={34}
          className={`mx-auto anim-twinkle ${dark ? "text-gold" : "text-gold-deep"}`}
        />
        <p className={`mt-3 font-display ${dark ? "text-paper/85" : "text-slate-mute"}`}>
          {label}...
        </p>
      </div>
    </div>
  );
}

export function ScreenError({
  message,
  onRetry,
  dark,
}: {
  message: string;
  onRetry?: () => void;
  dark?: boolean;
}) {
  return (
    <div role="alert" className="grid min-h-[60svh] place-items-center px-6 text-center">
      <div className="max-w-xs">
        <p className={`font-display text-xl ${dark ? "text-paper" : "text-slate"}`}>
          Ada yang tidak beres
        </p>
        <p className={`mt-2 leading-relaxed ${dark ? "text-sky-100/80" : "text-slate-mute"}`}>
          {message}
        </p>
        {onRetry && (
          <Button
            size="sm"
            className="mt-5"
            onClick={onRetry}
            variant={dark ? "primary" : "ghost-dark"}
          >
            Coba lagi
          </Button>
        )}
      </div>
    </div>
  );
}

/** Kotak abu-abu berdenyut sebagai pengganti isi yang sedang dimuat. */
export function Skeleton({ className = "" }: { className?: string }) {
  return (
    <span
      className={`block animate-pulse rounded-lg bg-paper-line/60 ${className}`}
      aria-hidden="true"
    />
  );
}
