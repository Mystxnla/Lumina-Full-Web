import {
  useEffect,
  useId,
  useRef,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

/* ============================================================================
 * Consistent 16px stroke-1.5 icon set for Admin Panel (Operate mode)
 * ==========================================================================*/
export function AdminIconClose({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function AdminIconSearch({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function AdminIconPlus({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

/* ============================================================================
 * Unified Button Vocabulary (rounded-lg, consistent heights & states)
 * ==========================================================================*/
export function AdminButton({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
}) {
  const sizing = size === "sm" ? "h-8 px-3 text-xs gap-1.5" : "h-9 px-4 text-sm gap-2";
  const tone = {
    primary: "bg-[#0e142d] text-white hover:bg-[#1a244c] border border-[#0e142d]",
    secondary: "bg-white text-[#1f2636] hover:bg-[#f5f2eb] border border-[#ddd6c7]",
    ghost: "bg-transparent text-[#555e70] hover:bg-[#efeae0] hover:text-[#1f2636] border border-transparent",
    danger: "bg-white text-[#b43c35] hover:bg-[#fdf2f1] border border-[#ecc9c6]",
  }[variant];

  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center rounded-lg font-medium transition-colors duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${sizing} ${tone} ${className}`}
      {...props}
    />
  );
}

/* ============================================================================
 * Page Header (No eyebrow kicker, sentence case, clean hierarchy)
 * ==========================================================================*/
export function AdminPageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[#1f2636] sm:text-2xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-[#5f6778]">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ============================================================================
 * Clean Surface Panel & Status Dot / Quiet Badge
 * ==========================================================================*/
export function AdminPanel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`rounded-xl border border-[#e6e0d4] bg-white ${className}`}>{children}</div>
  );
}

export function StatusDot({
  tone = "neutral",
  label,
}: {
  tone?: "neutral" | "success" | "gold" | "danger" | "info";
  label: string;
}) {
  const dot = {
    neutral: "bg-[#9aa1b0]",
    success: "bg-[#238a7a]",
    gold: "bg-[#b08635]",
    danger: "bg-[#c4574f]",
    info: "bg-[#3d74c7]",
  }[tone];

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#3b4255]">
      <span className={`size-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {label}
    </span>
  );
}

export function QuietTag({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "success" | "danger";
}) {
  const cls = {
    neutral: "bg-[#f3efe7] text-[#4a5366]",
    gold: "bg-[#fbf3de] text-[#85621e]",
    success: "bg-[#e7f5f2] text-[#17565f]",
    danger: "bg-[#fbe9e7] text-[#9c3a33]",
  }[tone];

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${cls}`}>
      {children}
    </span>
  );
}

/* ============================================================================
 * Toast Notification
 * ==========================================================================*/
export function AdminToast({
  message,
  tone = "success",
  onClose,
}: {
  message: string | null;
  tone?: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const t = window.setTimeout(onClose, 3800);
    return () => window.clearTimeout(t);
  }, [message, onClose]);

  if (!message) return null;
  return (
    <div
      role="status"
      className={`mb-5 flex items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-sm ${
        tone === "error"
          ? "border-[#ecc9c6] bg-[#fdf2f1] text-[#9c3a33]"
          : "border-[#0e142d] bg-[#0e142d] text-white"
      }`}
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup notifikasi"
        className="rounded p-1 opacity-75 transition-opacity hover:opacity-100"
      >
        <AdminIconClose className="size-3.5" />
      </button>
    </div>
  );
}

/* ============================================================================
 * Form Controls (Unified 36px/40px crisp inputs, sentence-case labels)
 * ==========================================================================*/
const inputBase =
  "w-full rounded-lg border border-[#ddd6c7] bg-white px-3 text-sm text-[#1f2636] placeholder:text-[#8d94a3] transition-colors outline-none focus:border-[#0e142d] disabled:bg-[#f5f2eb] disabled:text-[#7b8394]";

export function AdminInput({
  label,
  hint,
  error,
  className = "",
  ...props
}: InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-[#3b4255]">
          {label}
        </label>
      )}
      <input
        id={id}
        className={`h-9 ${inputBase} ${error ? "border-[#c4574f] focus:border-[#c4574f]" : ""}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-[#b43c35]">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-[#7b8394]">{hint}</p>
      )}
    </div>
  );
}

export function AdminSearchInput({
  value,
  onChange,
  placeholder = "Cari",
  className = "",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={`relative ${className}`}>
      <AdminIconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#8d94a3]" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`h-9 pl-9 pr-3 ${inputBase}`}
      />
    </div>
  );
}

export function AdminSelect({
  label,
  hint,
  error,
  className = "",
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-[#3b4255]">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`h-9 ${inputBase} ${error ? "border-[#c4574f] focus:border-[#c4574f]" : ""}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p className="mt-1 text-xs text-[#b43c35]">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-[#7b8394]">{hint}</p>
      )}
    </div>
  );
}

export function AdminTextArea({
  label,
  hint,
  error,
  className = "",
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  hint?: string;
  error?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-[#3b4255]">
          {label}
        </label>
      )}
      <textarea
        id={id}
        className={`min-h-[84px] py-2 ${inputBase} ${error ? "border-[#c4574f] focus:border-[#c4574f]" : ""}`}
        {...props}
      />
      {error ? (
        <p className="mt-1 text-xs text-[#b43c35]">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-[#7b8394]">{hint}</p>
      )}
    </div>
  );
}

/* ============================================================================
 * Modal & Confirm Dialog (Native <dialog>, clean light chrome)
 * ==========================================================================*/
export function AdminModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className={`m-auto ${
        wide ? "w-[min(94vw,680px)]" : "w-[min(94vw,480px)]"
      } max-h-[88svh] rounded-xl bg-transparent p-0 backdrop:bg-[#08113a]/45 backdrop:backdrop-blur-[2px]`}
    >
      <div className="admin-surface flex max-h-[88svh] flex-col overflow-hidden rounded-xl border border-[#e6e0d4] bg-white shadow-xl">
        <div className="flex items-start justify-between gap-4 border-b border-[#ece7dc] px-5 py-4">
          <div>
            <h2 className="text-base font-semibold text-[#1f2636]">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-[#5f6778]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid size-8 shrink-0 place-items-center rounded-lg text-[#5f6778] transition-colors hover:bg-[#f3efe7] hover:text-[#1f2636]"
          >
            <AdminIconClose className="size-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </dialog>
  );
}

export function AdminConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel = "Lanjutkan",
  danger = true,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void | Promise<void>;
}) {
  return (
    <AdminModal open={open} onClose={onClose} title={title}>
      <div className="text-sm leading-relaxed text-[#4a5366]">{description}</div>
      <div className="mt-5 flex justify-end gap-2">
        <AdminButton variant="secondary" onClick={onClose}>
          Batal
        </AdminButton>
        <AdminButton
          variant={danger ? "danger" : "primary"}
          onClick={() => {
            void onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </AdminButton>
      </div>
    </AdminModal>
  );
}

/* ============================================================================
 * Empty & Skeleton Loading States
 * ==========================================================================*/
export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#dcd5c7] bg-white/70 px-6 py-12 text-center">
      <p className="text-sm font-semibold text-[#1f2636]">{title}</p>
      {description && <p className="mt-1 text-xs text-[#5f6778]">{description}</p>}
      {action && <div className="mt-4 flex justify-center">{action}</div>}
    </div>
  );
}

export function AdminSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 rounded-xl border border-[#e6e0d4] bg-white p-5">
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-9 rounded-lg bg-[#f3efe7]"
          style={{ width: i === 0 ? "45%" : "100%" }}
        />
      ))}
    </div>
  );
}
