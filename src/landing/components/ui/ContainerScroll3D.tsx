import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";

type ContainerScroll3DProps = {
  children: ReactNode;
  className?: string;
};

export function ContainerScroll3D({ children, className = "" }: ContainerScroll3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "center center"],
  });

  const rotateX = useTransform(scrollYProgress, [0, 1], [16, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.93, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [36, 0]);

  return (
    <div
      ref={containerRef}
      style={{ perspective: 1200 }}
      className={`relative ${className}`}
    >
      <motion.div
        style={{
          rotateX,
          scale,
          y,
          transformOrigin: "center top",
        }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}
