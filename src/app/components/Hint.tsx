import { useState } from "react";
import { FourStar } from "@/lumina-ui";

export function Hint({
  hintKey,
  children,
  icon = true,
  className = "",
}: {
  hintKey: string;
  children: React.ReactNode;
  icon?: boolean;
  className?: string;
}) {
  const storageKey = "lumina-hints-dismissed";
  const [dismissed, setDismissed] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      return raw ? JSON.parse(raw).includes(hintKey) : false;
    } catch {
      return false;
    }
  });

  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      const raw = localStorage.getItem(storageKey);
      const list: string[] = raw ? JSON.parse(raw) : [];
      if (!list.includes(hintKey)) list.push(hintKey);
      localStorage.setItem(storageKey, JSON.stringify(list));
    } catch { /* noop */ }
  };

  return (
    <div className={`flex items-start gap-3 rounded-xl bg-gold-soft/60 px-4 py-3 ring-1 ring-gold-deep/20 ${className}`}>
      {icon && <FourStar size={16} className="mt-0.5 shrink-0 text-gold-deep" />}
      <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate">{children}</p>
      <button
        type="button"
        onClick={dismiss}
        className="shrink-0 rounded-full px-2.5 py-1 text-xs font-bold text-gold-deep transition hover:bg-gold-soft"
        aria-label="Tutup petunjuk"
      >
        Mengerti
      </button>
    </div>
  );
}
