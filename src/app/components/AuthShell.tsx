import type { ReactNode } from "react";
import { Link } from "react-router";
import { APP_NAME } from "@/config";
import { FourStar, IconCheck } from "@/lumina-ui";
import { ViewSwitch } from "@/shared/ViewSwitch";

const HIGHLIGHTS = [
  "Tes diagnostik untuk memetakan submateri terlemah sebelum mulai belajar",
  "Peta wilayah bebas 7 subtes: kartu materi, latihan soal, dan review",
  "X-Ray Kesalahan yang membedah miskonsepsi di balik tiap jawaban keliru",
];

/** Kerangka layar Masuk dan Daftar bergaya 16-bit JRPG Pixel Art. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-[1.08fr_1fr]">
      <section className="relative isolate flex min-h-[260px] flex-col overflow-hidden border-b-2 border-[#f5b841] bg-[#111834] text-paper lg:sticky lg:top-0 lg:h-svh lg:border-r-2 lg:border-b-0">
        <img
          src="/images/pixel-library.jpg"
          alt=""
          aria-hidden="true"
          decoding="async"
          className="pixel-art pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#111834]/75 via-[#111834]/15 to-[#111834]/95"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-8">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 font-display text-2xl text-[#ffd780]"
          >
            <FourStar size={20} className="text-[#f08c4b]" /> {APP_NAME}
          </Link>
          <ViewSwitch />
        </div>

        <div className="mt-auto hidden p-10 lg:block xl:p-14">
          <p className="max-w-lg font-display text-4xl leading-[1.15] text-paper xl:text-[2.6rem]">
            Persiapan UTBK bergaya petualangan menuju kampus tujuan
          </p>
          <p className="mt-3 max-w-md text-base leading-relaxed text-[#fff1c4]/85">
            Belajar bab demi bab sesuai target kampusmu, kumpulkan XP, dan pahami letak salah dari
            setiap soal.
          </p>
          <ul className="mt-6 max-w-md space-y-2.5 border-t-2 border-[#f5b841]/35 pt-5">
            {HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-sky-100/90"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center border border-[#f5b841] bg-[#141b3d] text-[#ffd780]">
                  <IconCheck className="size-3" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="flex items-center">
        <div className="mx-auto w-full max-w-md px-5 py-10 sm:px-8">{children}</div>
      </section>
    </div>
  );
}
