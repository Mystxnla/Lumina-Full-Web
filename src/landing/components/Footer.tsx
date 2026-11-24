import { StartButton } from "./CtaButton";
import { IconArrowUp, Button, RoundIconButton } from "@/lumina-ui";
import { APP_NAME, ROUTES } from "@/config";
import { Logo, NAV_LINKS } from "./Navbar";
import { loginHref, registerHref, useSession } from "@/landing/session";

export function ClosingCta() {
  return (
    <section
      aria-labelledby="penutup-title"
      className="relative isolate overflow-hidden bg-[#111834]"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <img
          src="/images/pixel-banner.jpg"
          alt=""
          className="pixel-art h-full w-full object-cover object-center opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#111834]/85 via-[#111834]/50 to-[#0e142d]" />
      </div>

      <div className="relative mx-auto max-w-4xl px-5 py-24 text-center sm:py-32">
        <p className="font-display text-sm tracking-[0.35em] text-gold uppercase">Dreamward</p>
        <h2
          id="penutup-title"
          className="glow-text mt-5 text-5xl leading-[1.05] text-paper sm:text-7xl lg:text-[4.6rem]"
        >
          Sampai ketemu di <span className="text-gold">kampus impian</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-sky-100/90">
          Pilih kampus tujuanmu, kerjakan tes diagnostik, dan taklukkan wilayah pertamamu bersama{" "}
          {APP_NAME}.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-4">
          <StartButton />
          <Button href={ROUTES.learnMore} variant="ghost-light">
            Pelajari lebih lanjut
          </Button>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  const session = useSession();
  return (
    <footer className="border-t border-white/10 bg-[#0e142d] px-5 pt-16 pb-8 text-sky-100/80">
      <div className="mx-auto max-w-[1200px]">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm leading-relaxed">
              Aplikasi persiapan UTBK yang belajarnya seperti game: naik level bab demi bab menuju
              kampus impian.
            </p>
            <p className="mt-6 max-w-md rounded-2xl border border-gold/30 bg-white/5 p-4 text-sm leading-relaxed">
              <strong className="text-gold">Keterangan data.</strong> Hasil kampus adalah kecocokan
              berdasarkan data referensi, bukan prediksi diterima. Data kampus berasal dari sumber
              referensi yang dicantumkan di dalam aplikasi.
            </p>
          </div>
          <div>
            <p className="font-display text-lg text-gold">Jelajahi</p>
            <ul className="mt-3">
              {NAV_LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="inline-flex min-h-11 items-center hover:text-gold">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={session.loggedIn ? session.continueHref : loginHref()}
                  className="inline-flex min-h-11 items-center hover:text-gold"
                >
                  {session.loggedIn ? "Lanjutkan belajar" : "Masuk"}
                </a>
              </li>
              {!session.loggedIn && (
                <li>
                  <a
                    href={registerHref()}
                    className="inline-flex min-h-11 items-center hover:text-gold"
                  >
                    Daftar
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between gap-4 border-t border-white/10 pt-6 text-sm text-sky-100/60">
          <p>© 2026 {APP_NAME}</p>
          <RoundIconButton href="#" label="Kembali ke atas" tone="dark">
            <IconArrowUp className="size-5" />
          </RoundIconButton>
        </div>
      </div>
    </footer>
  );
}
