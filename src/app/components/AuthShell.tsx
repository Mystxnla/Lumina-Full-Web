import type { ReactNode } from "react";
import { Link } from "react-router";
import { APP_NAME } from "@/config";
import { FourStar, SkyScene } from "@/lumina-ui";
import { ViewSwitch } from "@/shared/ViewSwitch";

/** Kerangka layar Masuk dan Daftar: ilustrasi di kiri (desktop) atau atas (HP), form di kanan. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-[1.15fr_1fr]">
      <section className="relative isolate flex min-h-[300px] flex-col overflow-hidden bg-night-900 lg:sticky lg:top-0 lg:h-svh">
        <SkyScene
          className="absolute inset-0 -z-10 h-full w-full"
          castle
          star={{ x: 1050, y: 420, size: 140 }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-night-950/50 via-transparent to-night-950/80" />
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-8">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 font-display text-2xl text-paper"
          >
            <FourStar size={20} className="text-gold" /> {APP_NAME}
          </Link>
          <ViewSwitch />
        </div>
        <div className="mt-auto hidden p-10 lg:block xl:p-14">
          <p className="font-display text-sm tracking-[0.35em] text-gold uppercase">Dreamward</p>
          <p className="glow-text mt-3 max-w-lg font-display text-5xl leading-[1.1] text-paper">
            Perjalanan menuju kampus impian dimulai di sini
          </p>
          <p className="mt-4 max-w-md text-lg text-sky-100/85">
            Naik level bab demi bab, kumpulkan bintang, dan biarkan AI menunjukkan letak salahmu.
          </p>
        </div>
      </section>

      <section className="flex items-center">
        <div className="mx-auto w-full max-w-md px-5 py-10 sm:px-8">{children}</div>
      </section>
    </div>
  );
}
