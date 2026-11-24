import { BrowserMockup, Button, Eyebrow, FourStar, ScaledFrame } from "@/lumina-ui";
import { useReveal } from "@/shared/useReveal";
import { MapShot, SHOT_H, SHOT_W } from "./AppShots";

export function Preview() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section
      aria-labelledby="pratinjau-title"
      className="bg-gradient-to-b from-teal-100 to-paper px-5 pt-8 pb-24 sm:pb-32"
    >
      <div className="mx-auto grid max-w-[1200px] items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <Eyebrow>Pratinjau aplikasi</Eyebrow>
          <h2
            id="pratinjau-title"
            className="mt-5 text-4xl leading-[1.12] text-slate sm:text-5xl lg:text-[3.5rem]"
          >
            Belajar di atas <span className="text-teal-600">peta wilayah</span> 7 subtes
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-mute">
            Semua subtes terbuka bebas menuju kastil kampus impianmu. Klik wilayah mana saja untuk
            membuka daftar bab dan submateri di dalamnya.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Bebas memilih subtes mana yang ingin dikerjakan lebih dulu",
              "Pin Prioritas diagnostik menandai materi terlemahmu secara otomatis",
              "Setiap subtes tuntas menyalakan jalur menuju kastil kampus tujuan",
            ].map((p) => (
              <li key={p} className="flex gap-3 font-bold text-slate">
                <FourStar size={13} className="mt-1.5 shrink-0 text-gold-deep" />
                {p}
              </li>
            ))}
          </ul>
          <Button href="#fitur" variant="ghost-dark" className="mt-9">
            Lihat semua fitur
          </Button>
        </div>

        <div ref={ref} className="reveal">
          <div className="stamp drop-shadow-[0_24px_40px_rgba(20,27,61,0.35)]">
            <div className="relative isolate overflow-hidden px-4 py-8 sm:px-8 sm:py-10">
              <img
                src="/images/pixel-banner.jpg"
                alt=""
                aria-hidden="true"
                className="pixel-art absolute inset-0 -z-10 h-full w-full object-cover object-center opacity-90"
              />
              <div className="absolute inset-0 -z-10 bg-[#111834]/35" aria-hidden="true" />
              <BrowserMockup url="lumina.app/peta">
                <ScaledFrame width={SHOT_W} height={SHOT_H}>
                  <MapShot />
                </ScaledFrame>
              </BrowserMockup>
            </div>
          </div>
          <p className="mt-4 text-center text-xs font-bold text-slate-mute">
            Contoh tampilan desktop dengan data tetap
          </p>
        </div>
      </div>
    </section>
  );
}
