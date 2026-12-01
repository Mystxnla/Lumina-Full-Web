import type { ReactNode } from "react";
import { FourStar } from "../art/shapes";
import { IconChevron } from "../icons";

/* Komponen UI mengikuti bahasa visual menu Genshin: pil krem, panel kertas, teks slate. */

/** Label untuk isi yang belum ada di PRD dan masih perlu diganti tim. */
export function PlaceholderTag({ className = "", dark }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${dark ? "border-gold/60 text-gold" : "border-gold-deep/70 text-gold-deep"} ${className}`}
    >
      Isi sementara
    </span>
  );
}

type ButtonProps = {
  children: ReactNode;
  /** Jika diisi, tombol dirender sebagai tautan. */
  href?: string;
  variant?: "primary" | "ghost-light" | "ghost-dark";
  size?: "sm" | "md";
  /** Ikon lingkaran di kiri: cincin kuning (konfirmasi), silang biru (batal), atau tanpa ikon. */
  icon?: "confirm" | "cancel" | "none";
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
  onClick?: () => void;
};

/** Tombol pil dengan lingkaran ikon di kiri, seperti tombol konfirmasi di menu game. */
export function Button({
  children,
  href,
  variant = "primary",
  size = "md",
  icon = "confirm",
  type = "button",
  disabled,
  className = "",
  onClick,
}: ButtonProps) {
  const base =
    "group relative isolate inline-flex items-center justify-center overflow-hidden whitespace-nowrap rounded-full font-display transition-[color,box-shadow,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100";
  const sizing =
    icon === "none"
      ? size === "sm"
        ? "h-11 px-5 text-sm"
        : "h-14 px-8 text-lg"
      : size === "sm"
        ? "h-11 gap-2.5 pl-1.5 pr-5 text-sm"
        : "h-14 gap-3 pl-2 pr-7 text-lg";
  const tone = {
    primary:
      "bg-[linear-gradient(180deg,#1b2859_0%,#111a3e_100%)] text-[#f4efe5] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.18),inset_0_1px_0_rgba(255,255,255,0.14),0_8px_20px_-8px_rgba(8,17,58,0.75)] hover:text-[#111834]",
    "ghost-light":
      "bg-[linear-gradient(180deg,rgba(27,40,89,0.72)_0%,rgba(17,26,62,0.84)_100%)] text-[#f4efe5] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.16),inset_0_1px_0_rgba(255,255,255,0.12),0_6px_16px_-8px_rgba(0,0,0,0.65)] backdrop-blur-md hover:text-[#111834]",
    "ghost-dark":
      "bg-[linear-gradient(180deg,rgba(27,40,89,0.9)_0%,rgba(17,26,62,0.96)_100%)] text-[#f4efe5] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.18),inset_0_1px_0_rgba(255,255,255,0.12),0_6px_16px_-8px_rgba(8,17,58,0.55)] hover:text-[#111834]",
  }[variant];
  const dot = size === "sm" ? "size-8" : "size-10";
  const dotBg =
    "bg-[#0d1530]/80 ring-1 ring-white/15 transition-colors duration-300 group-hover:bg-[#111834] group-hover:ring-[#111834]/30";
  const content = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#ffd780] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-disabled:scale-0"
      />
      {icon !== "none" && (
        <span
          className={`relative z-10 grid ${dot} shrink-0 place-items-center rounded-full ${dotBg}`}
          aria-hidden="true"
        >
          {icon === "confirm" ? (
            <span
              className={`rounded-full border-[2.5px] border-gold ${size === "sm" ? "size-3.5" : "size-4.5"}`}
            />
          ) : (
            <svg viewBox="0 0 12 12" className={size === "sm" ? "size-3" : "size-3.5"}>
              <path
                d="M2 2l8 8M10 2l-8 8"
                stroke="#6fb3ff"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
      )}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </>
  );
  const cls = `${base} ${sizing} ${tone} ${className}`;
  if (href) {
    return (
      <a href={href} onClick={onClick} className={cls}>
        {content}
      </a>
    );
  }
  return (
    <button type={type} onClick={onClick} disabled={disabled} className={cls}>
      {content}
    </button>
  );
}

/** Tombol bulat polos untuk ikon. */
export function RoundIconButton({
  children,
  label,
  onClick,
  href,
  expanded,
  controls,
  disabled,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  label: string;
  onClick?: () => void;
  href?: string;
  expanded?: boolean;
  controls?: string;
  disabled?: boolean;
  tone?: "light" | "dark";
  className?: string;
}) {
  const cls = `group relative isolate grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-[linear-gradient(180deg,#1b2859_0%,#111a3e_100%)] text-[#f4efe5] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.16),inset_0_1px_0_rgba(255,255,255,0.12),0_6px_14px_-6px_rgba(8,17,58,0.65)] transition-[color,transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-[#111834] active:scale-[0.96] disabled:opacity-35 ${
    tone === "dark" ? "backdrop-blur-md" : ""
  } ${className}`;
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-full left-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#ffd780] transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-disabled:scale-0"
      />
      <span className="relative z-10 grid place-items-center">{children}</span>
    </>
  );
  if (href) {
    return (
      <a href={href} aria-label={label} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
      disabled={disabled}
      className={cls}
    >
      {inner}
    </button>
  );
}

export function ArrowButton({
  direction,
  ...rest
}: {
  direction: "left" | "right";
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <RoundIconButton {...rest}>
      <IconChevron className={`size-5 ${direction === "left" ? "rotate-180" : ""}`} />
    </RoundIconButton>
  );
}

/** Eyebrow kecil dengan garis tipis dan bintang. */
export function Eyebrow({
  children,
  dark,
  center,
}: {
  children: ReactNode;
  dark?: boolean;
  center?: boolean;
}) {
  return (
    <p
      className={`flex items-center gap-3 text-xs font-bold tracking-[0.32em] uppercase ${center ? "justify-center" : ""} ${dark ? "text-gold" : "text-gold-deep"}`}
    >
      <span className={`h-px w-8 ${dark ? "bg-gold/60" : "bg-gold-deep/50"}`} aria-hidden="true" />
      <FourStar size={11} />
      {children}
      <FourStar size={11} />
      <span className={`h-px w-8 ${dark ? "bg-gold/60" : "bg-gold-deep/50"}`} aria-hidden="true" />
    </p>
  );
}

/** Judul bagian. */
export function SectionTitle({
  eyebrow,
  title,
  intro,
  id,
  dark,
  align = "center",
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  id?: string;
  dark?: boolean;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <div className={center ? "mx-auto max-w-3xl text-center" : "max-w-xl"}>
      {eyebrow && (
        <Eyebrow dark={dark} center={center}>
          {eyebrow}
        </Eyebrow>
      )}
      <h2
        id={id}
        className={`mt-5 text-4xl leading-[1.12] sm:text-5xl lg:text-[3.5rem] ${dark ? "glow-text text-paper" : "text-slate"}`}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-5 text-base leading-relaxed sm:text-lg ${dark ? "text-sky-100/80" : "text-slate-mute"}`}
        >
          {intro}
        </p>
      )}
    </div>
  );
}

/** Panel kertas krem dengan garis dalam tipis. */
export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative rounded-2xl bg-paper shadow-[0_18px_40px_-28px_rgba(8,17,58,0.55)] ${className}`}
    >
      <span
        className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-paper-line/80"
        aria-hidden="true"
      />
      <div className="relative">{children}</div>
    </div>
  );
}

/** Bingkai HP. Tanpa isi, layar menampilkan penanda tangkapan layar yang menyusul. */
export function PhoneMockup({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-[2.4rem] bg-gradient-to-b from-[#3b4a7a] to-[#1c2448] p-[7px] shadow-[0_40px_70px_-30px_rgba(8,17,58,0.85)] ring-1 ring-gold/40 ${className}`}
    >
      <div className="relative h-full overflow-hidden rounded-[2rem] bg-gradient-to-b from-paper to-paper-2">
        <div className="flex items-center justify-between px-6 pt-3 text-[11px] font-bold text-slate">
          <span>09.41</span>
          <span className="h-4 w-16 rounded-full bg-[#1c2448]" aria-hidden="true" />
          <span className="flex gap-0.5" aria-hidden="true">
            <span className="h-2 w-1 rounded-sm bg-slate/70" />
            <span className="h-2.5 w-1 rounded-sm bg-slate/70" />
            <span className="h-3 w-1 rounded-sm bg-slate/70" />
          </span>
        </div>
        {children ?? (
          <div className="absolute inset-x-5 top-14 bottom-6 grid place-items-center rounded-3xl border border-dashed border-paper-line text-center">
            <div className="px-4 text-slate-mute">
              <FourStar size={18} className="mx-auto text-gold-deep" />
              <p className="mt-2 text-xs font-bold">Tangkapan layar aplikasi</p>
              <p className="text-[11px]">menyusul</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/** Pita teks berjalan yang tipis. */
export function Ticker({ items, tone = "slate" }: { items: string[]; tone?: "slate" | "paper" }) {
  const toneCls =
    tone === "slate" ? "bg-slate text-paper-2" : "bg-paper-2 text-slate border-y border-paper-line";
  const row = [...items, ...items, ...items, ...items];
  return (
    <div className={`overflow-hidden py-3.5 ${toneCls}`} aria-hidden="true">
      <div className="flex w-max anim-marquee">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0">
            {row.map((item, i) => (
              <span
                key={`${dup}-${i}`}
                className="flex items-center gap-7 pr-7 font-display text-sm tracking-[0.18em] uppercase"
              >
                {item}
                <FourStar size={12} className="text-gold-deep" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
