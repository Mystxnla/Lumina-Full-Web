import { motion } from "motion/react";

type BorderBeamProps = {
  className?: string;
  duration?: number;
};

export function BorderBeam({ className = "", duration = 7 }: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] ${className}`}
      style={{
        padding: "1.5px",
        WebkitMask: "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
        className="absolute -inset-[100%] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_255deg,#ffd780_315deg,#f08c4b_345deg,transparent_360deg)]"
      />
    </div>
  );
}
