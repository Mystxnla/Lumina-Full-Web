import { BrowserMockup, Button, DreamScene, Eyebrow, FourStar, ScaledFrame } from "@/lumina-ui";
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
            Belajar di atas <span className="text-teal-600">peta pulau awan</span>
          </h2>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-slate-mute">
            Setiap bab adalah pulau. Selesaikan pulau untuk mengumpulkan bintang dan membuka jalan
            ke pulau berikutnya.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              "Pulau selesai menampilkan bintang yang kamu kumpulkan",
              "Penanda “Kamu di sini” menunjukkan bab aktif",
              "Pulau terkunci terbuka setelah bab sebelumnya selesai",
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
          <div className="stamp drop-shadow-[0_24px_40px_rgba(23,86,95,0.35)]">
            <div className="relative isolate overflow-hidden px-4 py-8 sm:px-8 sm:py-10">
              <DreamScene className="absolute inset-0 -z-10 h-full w-full" />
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
