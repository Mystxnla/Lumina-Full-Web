import { Link, useLocation } from "react-router";
import { ROUTES } from "@/config";
import { useAuth } from "@/app/auth/AuthProvider";

/** Tombol pindah antara landing page dan aplikasi (main). */
export function ViewSwitch({
  tone = "dark",
  className = "",
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  const { pathname } = useLocation();
  const { status, nextRoute } = useAuth();
  const onLanding = pathname === "/";
  const appTarget = status === "authenticated" ? nextRoute : ROUTES.login;

  const base =
    "inline-flex h-9 items-center rounded-full px-4 font-display text-sm whitespace-nowrap transition";
  const active = tone === "dark" ? "bg-paper-2 text-slate shadow" : "bg-slate text-paper shadow";
  const idle =
    tone === "dark" ? "text-paper/75 hover:text-paper" : "text-slate-mute hover:text-slate";

  return (
    // className dipasang di pembungkus agar kelas seperti "hidden lg:block" tidak bertabrakan.
    <div className={className}>
      <nav
        aria-label="Pindah tampilan"
        className={`inline-flex rounded-full p-1 ${tone === "dark" ? "bg-white/10 ring-1 ring-white/15" : "bg-paper-2 ring-1 ring-paper-line"}`}
      >
        <Link
          to="/"
          aria-current={onLanding ? "page" : undefined}
          className={`${base} ${onLanding ? active : idle}`}
        >
          Landing page
        </Link>
        <Link
          to={onLanding ? appTarget : pathname}
          aria-current={!onLanding ? "page" : undefined}
          className={`${base} ${!onLanding ? active : idle}`}
        >
          Aplikasi
        </Link>
      </nav>
    </div>
  );
}
