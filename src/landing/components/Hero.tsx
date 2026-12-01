import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { StartButton } from "./CtaButton";
import { BrowserMockup, ScaledFrame, Button } from "@/lumina-ui";
import { LatsolShot, MapShot, SHOT_H, SHOT_W, WeaknessShot } from "./AppShots";
import { ROUTES } from "@/config";
import { ParticlesField } from "./ui/ParticlesField";
import { TiltedCard } from "./ui/TiltedCard";
import { BorderBeam } from "./ui/BorderBeam";
import { ContainerScroll3D } from "./ui/ContainerScroll3D";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as const;

const HERO_CAMPUSES = [
  { id: "ui", short: "UI", name: "Universitas Indonesia", city: "Depok", banner: "/images/campus-ui.jpg", logo: "/images/logos/ui.png", pos: "object-[center_30%]" },
  { id: "itb", short: "ITB", name: "Institut Teknologi Bandung", city: "Bandung", banner: "/images/campus-itb.jpg", logo: "/images/logos/itb.png", pos: "object-center" },
  { id: "ugm", short: "UGM", name: "Universitas Gadjah Mada", city: "Yogyakarta", banner: "/images/campus-ugm.jpg", logo: "/images/logos/ugm.png", pos: "object-center" },
  { id: "its", short: "ITS", name: "Institut Teknologi Sepuluh Nopember", city: "Surabaya", banner: "/images/campus-its.jpg", logo: "/images/logos/its.png", pos: "object-center" },
  { id: "unair", short: "UNAIR", name: "Universitas Airlangga", city: "Surabaya", banner: "/images/campus-unair.jpg", logo: "/images/logos/unair.png", pos: "object-[center_25%]" },
  { id: "unpad", short: "UNPAD", name: "Universitas Padjadjaran", city: "Sumedang", banner: "/images/campus-unpad.jpg", logo: "/images/logos/unpad.png", pos: "object-center" },
  { id: "ipb", short: "IPB", name: "IPB University", city: "Bogor", banner: "/images/campus-ipb.jpg", logo: "/images/logos/ipb.png", pos: "object-center" },
] as const;

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_CAMPUSES.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, []);

  const current = HERO_CAMPUSES[activeIndex]!;

  return (
    <section
      aria-labelledby="hero-title"
      className="pixel-sky-bg relative -mt-[68px] overflow-hidden bg-[#111834]"
    >
      {/* Partikel bintang halus & latar langit senja khas Lumina */}
      <ParticlesField count={54} />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-24 right-0 h-[520px] w-[520px] rounded-full bg-[#f08c4b]/15 blur-3xl" />
        <div className="absolute top-32 -left-24 h-[420px] w-[420px] rounded-full bg-[#2b8f96]/15 blur-3xl" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-[#111834] to-transparent" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-5 pt-32 sm:pt-40">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          {/* Kolom kiri: Judul & CTA asli Lumina */}
          <div className="text-center lg:text-left">
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="font-display text-sm tracking-[0.35em] text-gold uppercase"
            >
              Persiapan UTBK
            </motion.p>
            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
              className="glow-text mt-4 text-[2.5rem] leading-[1.08] text-paper sm:text-5xl lg:text-[4.1rem]"
            >
              Belajar UTBK serasa <span className="text-gold">naik level</span> menuju kampus impian
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16, ease: EASE_OUT_EXPO }}
              className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-sky-100/90 sm:text-lg lg:mx-0"
            >
              Pilih kampusmu, taklukkan bab demi bab di peta wilayah 7 subtes, dan biarkan AI
              menunjukkan di mana letak salahmu.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24, ease: EASE_OUT_EXPO }}
              className="mt-8 flex flex-wrap items-center justify-center gap-4 lg:justify-start"
            >
              <StartButton />
              <Button href={ROUTES.learnMore} variant="ghost-light">
                Pelajari lebih lanjut
              </Button>
            </motion.div>
          </div>

          {/* Kolom kanan: Showcase visual lebih besar & bersih dengan 3D Tilt + BorderBeam */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.18, ease: EASE_OUT_EXPO }}
            className="mx-auto w-full max-w-[520px] lg:ml-auto lg:mr-0"
          >
            <TiltedCard maxTilt={7}>
              <div className="relative overflow-hidden rounded-3xl bg-[#141b3d]/90 p-3 shadow-[0_28px_80px_rgba(0,0,0,0.5)] ring-1 ring-white/15 backdrop-blur-md">
                <BorderBeam duration={8} />
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#0e142d]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={current.id}
                      src={current.banner}
                      alt={current.name}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                      className={`absolute inset-0 h-full w-full object-cover ${current.pos}`}
                    />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0e142d]/90 to-transparent" />
                  <span className="absolute top-3 left-3 rounded-full bg-[#111834]/85 px-3 py-1 text-[11px] font-bold text-[#ffd780] ring-1 ring-[#ffd780]/35 backdrop-blur-sm">
                    Target Kampus · {current.short}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 px-1.5 pb-1">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                      className="flex min-w-0 items-center gap-3"
                    >
                      <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm">
                        <img src={current.logo} alt="" className="h-full w-full object-contain" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm text-[#ffd780]">
                          {current.name}
                        </p>
                        <p className="truncate text-xs text-sky-100/80">{current.city}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Indikator slide interaktif */}
                  <div
                    className="flex shrink-0 items-center gap-1.5"
                    role="tablist"
                    aria-label="Pilih kampus target"
                  >
                    {HERO_CAMPUSES.map((c, idx) => (
                      <button
                        key={c.id}
                        type="button"
                        role="tab"
                        aria-selected={idx === activeIndex}
                        aria-label={`Tampilkan ${c.name}`}
                        onClick={() => setActiveIndex(idx)}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === activeIndex
                            ? "w-5 bg-[#ffd780]"
                            : "w-1.5 bg-white/30 hover:bg-white/60"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </TiltedCard>
          </motion.div>
        </div>
      </div>

      {/* Cuplikan aplikasi desktop dengan 3D Scroll Container */}
      <div className="relative mx-auto mt-14 max-w-[1240px] px-5 pb-16 sm:mt-16 sm:pb-24">
        <ContainerScroll3D>
          <div className="relative">
            <BrowserMockup
              url="lumina.app/bab/pu-1/latsol"
              className="absolute top-14 left-0 hidden w-[44%] -rotate-3 opacity-95 lg:block"
            >
              <ScaledFrame width={SHOT_W} height={SHOT_H}>
                <LatsolShot />
              </ScaledFrame>
            </BrowserMockup>
            <BrowserMockup
              url="lumina.app/kelemahan"
              className="absolute top-14 right-0 hidden w-[44%] rotate-3 opacity-95 lg:block"
            >
              <ScaledFrame width={SHOT_W} height={SHOT_H}>
                <WeaknessShot />
              </ScaledFrame>
            </BrowserMockup>
            <BrowserMockup
              url="lumina.app/peta"
              className="relative z-10 mx-auto max-w-[860px] shadow-[0_24px_80px_rgba(0,0,0,0.45)]"
            >
              <ScaledFrame width={SHOT_W} height={SHOT_H}>
                <MapShot />
              </ScaledFrame>
            </BrowserMockup>
          </div>
        </ContainerScroll3D>
        <p className="sr-only">
          Contoh tampilan aplikasi Lumina di desktop: peta wilayah pixel art, latsol dengan X-Ray
          Kesalahan, dan peta kelemahan.
        </p>
      </div>
    </section>
  );
}
