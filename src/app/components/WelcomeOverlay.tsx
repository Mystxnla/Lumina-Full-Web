import { useState } from "react";
import { Dialog } from "@/lumina-ui";

const STEPS = [
  "Pilih kampus tujuan sebagai target akhir perjalananmu",
  "Kerjakan tes diagnostik untuk memetakan submateri terlemah",
  "Pelajari bab demi bab: kartu materi, latihan soal, dan review",
  "Kumpulkan XP untuk memenuhi bar kampus",
];

export function WelcomeOverlay() {
  const key = "lumina-welcome-shown";
  const [open, setOpen] = useState(() => {
    try {
      return !localStorage.getItem(key);
    } catch {
      return false;
    }
  });

  const close = () => {
    setOpen(false);
    try {
      localStorage.setItem(key, "1");
    } catch {
      /* noop */
    }
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Alur belajar Lumina"
      confirmLabel="Mulai perjalanan"
      onConfirm={close}
    >
      <ol className="space-y-3 text-left">
        {STEPS.map((text, i) => (
          <li key={text} className="flex items-start gap-3 text-sm leading-relaxed text-slate">
            <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-paper-2 font-display text-xs text-gold-deep ring-1 ring-paper-line tabular-nums">
              {i + 1}
            </span>
            <span>{text}</span>
          </li>
        ))}
      </ol>
    </Dialog>
  );
}
