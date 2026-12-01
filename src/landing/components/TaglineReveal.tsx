import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

const TAGLINE =
  "Bukan sekadar tumpukan soal tanpa arah. Setiap jawaban salah jadi peta tepat sasaran menuju kampus impianmu.";

function RevealWord({
  word,
  progress,
  range,
  highlight,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  highlight?: boolean;
}) {
  const opacity = useTransform(progress, range, [0.25, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={`inline-block transition-colors duration-300 ${highlight ? "text-gold-deep" : "text-slate"}`}
    >
      {word}
    </motion.span>
  );
}

export function TaglineReveal() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 80%", "end 45%"],
  });

  const words = TAGLINE.split(" ");
  const highlightSet = new Set(["peta", "tepat", "sasaran", "kampus", "impianmu."]);

  return (
    <section
      ref={sectionRef}
      aria-label="Prinsip belajar Lumina"
      className="bg-paper px-5 py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[680px] text-center">
        <p className="font-display text-3xl leading-snug font-semibold text-balance sm:text-4xl lg:text-5xl">
          {prefersReducedMotion
            ? words.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className={highlightSet.has(word) ? "text-gold-deep" : "text-slate"}
                >
                  {word}{" "}
                </span>
              ))
            : words.map((word, idx) => {
                const start = idx / words.length;
                const end = Math.min(1, start + 1 / words.length);
                return (
                  <span key={`${word}-${idx}`}>
                    <RevealWord
                      word={word}
                      progress={scrollYProgress}
                      range={[start, end]}
                      highlight={highlightSet.has(word)}
                    />{" "}
                  </span>
                );
              })}
        </p>
      </div>
    </section>
  );
}
