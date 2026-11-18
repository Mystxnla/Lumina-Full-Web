import type { ReactNode } from "react";
import { Outlet } from "react-router";

/** Pembungkus semua layar aplikasi. Lebar penuh, desktop sebagai tampilan utama. */
export function AppLayout() {
  return (
    <div className="min-h-svh bg-paper">
      <Outlet />
    </div>
  );
}

/** Latar layar sesuai suasana: malam (peta, masuk, ending) atau kertas (belajar). */
export function AppScreen({
  tone = "paper",
  children,
  className = "",
}: {
  tone?: "night" | "paper";
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative flex min-h-svh flex-col ${tone === "night" ? "bg-gradient-to-b from-night-950 via-night-900 to-night-700 text-paper" : "bg-paper text-slate"} ${className}`}
    >
      {children}
    </div>
  );
}

/** Bar tombol yang menempel di bawah area konten (bukan di bawah sidebar). */
export function ActionBar({
  children,
  align = "end",
}: {
  children: ReactNode;
  align?: "end" | "stretch";
}) {
  return (
    <div className="sticky bottom-0 z-20 mt-auto border-t border-paper-line bg-paper/95 backdrop-blur">
      <div
        className={`mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2.5 px-4 py-3 sm:px-6 ${align === "end" ? "justify-end [&>*]:max-sm:flex-1 [&>*]:max-sm:justify-center" : "[&>*]:flex-1 [&>*]:justify-center"}`}
      >
        {children}
      </div>
    </div>
  );
}

/** Kolom isi yang dipusatkan untuk layar fokus seperti kuis. */
export function Container({
  children,
  className = "",
  size = "md",
}: {
  children: ReactNode;
  className?: string;
  size?: "md" | "lg";
}) {
  return (
    <div
      className={`mx-auto w-full ${size === "md" ? "max-w-3xl" : "max-w-6xl"} px-4 sm:px-6 ${className}`}
    >
      {children}
    </div>
  );
}
