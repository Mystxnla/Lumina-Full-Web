import { useLayoutEffect, useState, type ReactNode } from "react";
import { FourStar } from "../art/shapes";

/** Bingkai jendela browser desktop untuk menampilkan cuplikan aplikasi. */
export function BrowserMockup({
  url = "lumina.app",
  children,
  className = "",
}: {
  url?: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`overflow-hidden rounded-2xl bg-night-950 shadow-[0_40px_80px_-30px_rgba(8,17,58,0.85)] ring-1 ring-gold/40 ${className}`}
    >
      <div
        className="flex items-center gap-3 border-b border-white/10 bg-gradient-to-b from-night-800 to-night-900 px-4 py-2.5"
        aria-hidden="true"
      >
        <span className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-ruby/80" />
          <span className="size-2.5 rounded-full bg-gold/80" />
          <span className="size-2.5 rounded-full bg-teal-400/80" />
        </span>
        <span className="mx-auto flex h-6 w-full max-w-xs items-center justify-center gap-1.5 rounded-md bg-white/10 px-3 text-[11px] text-sky-100/70">
          <FourStar size={8} className="text-gold" /> {url}
        </span>
        <span className="w-10" />
      </div>
      <div className="relative bg-paper">
        {children ?? (
          <div className="grid aspect-[16/10] place-items-center text-center text-slate-mute">
            <div>
              <FourStar size={22} className="mx-auto text-gold-deep" />
              <p className="mt-2 text-sm font-bold">Tangkapan layar aplikasi menyusul</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Merender isi berukuran tetap (misalnya 1280 x 800) lalu mengecilkannya agar pas dengan lebar wadah.
 * Cocok untuk cuplikan layar desktop di dalam BrowserMockup.
 */
export function ScaledFrame({
  width,
  height,
  children,
}: {
  width: number;
  height: number;
  children: ReactNode;
}) {
  const [el, setEl] = useState<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [el, width]);
  return (
    <div
      ref={setEl}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: `${width} / ${height}` }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width, height, transform: `scale(${scale})` }}
        inert
      >
        {children}
      </div>
    </div>
  );
}
