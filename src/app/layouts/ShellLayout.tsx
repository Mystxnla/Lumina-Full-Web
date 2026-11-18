import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { APP_NAME } from "@/config";
import {
  Dialog,
  FourStar,
  IconCastle,
  IconChart,
  IconClose,
  IconCompass,
  IconLevels,
  IconMenu,
  IconScroll,
  ProgressBar,
  RoundIconButton,
} from "@/lumina-ui";
import { ViewSwitch } from "@/shared/ViewSwitch";
import { api } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { useApi } from "../hooks";

function IconLogout({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
    </svg>
  );
}

const NAV = [
  { to: "/peta", label: "Peta perjalanan", Icon: IconCompass },
  { to: "/pohon-skill", label: "Pohon keahlian", Icon: IconLevels },
  { to: "/logbook", label: "Logbook", Icon: IconScroll },
  { to: "/kelemahan", label: "Peta kelemahan", Icon: IconChart },
  { to: "/rekomendasi", label: "Rekomendasi kampus", Icon: IconCastle },
];

function SidebarContent({
  onNavigate,
  onLogout,
}: {
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  // Ringkasan progres diambil ulang setiap pindah layar agar XP selalu sama dengan backend.
  const summary = useApi(() => api.getMap(), [pathname]);

  return (
    <div className="flex h-full flex-col gap-6 px-5 pt-6 pb-5">
      <div className="space-y-4">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 font-display text-2xl text-paper"
          onClick={onNavigate}
        >
          <FourStar size={20} className="text-gold" /> {APP_NAME}
        </Link>
        <ViewSwitch />
      </div>

      {summary.data && (
        <section
          aria-label="Tujuan dan progres"
          className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10"
        >
          <p className="text-[11px] font-bold tracking-[0.2em] text-gold uppercase">Tujuan</p>
          {summary.data.campusName ? (
            <>
              <p className="mt-1 font-display leading-tight text-paper">
                {summary.data.campusName}
              </p>
              <p className="text-sm text-sky-100/75">{summary.data.majorName}</p>
            </>
          ) : (
            <>
              <p className="mt-1 font-display leading-tight text-paper">Kampus belum dipilih</p>
              <Link
                to="/rekomendasi"
                onClick={onNavigate}
                className="inline-flex min-h-11 items-center text-sm font-bold text-gold underline underline-offset-4"
              >
                Lihat rekomendasi AI
              </Link>
            </>
          )}
          <ProgressBar
            className="mt-4"
            label="Bar kampus"
            value={summary.data.campusXp}
            max={summary.data.campusXpTarget}
            tone="gold"
            dark
          />
          <p className="mt-2 text-xs text-sky-100/70">
            {summary.data.chaptersDone} dari {summary.data.chaptersTotal} bab selesai
          </p>
        </section>
      )}

      <nav aria-label="Menu aplikasi">
        <ul className="space-y-1">
          {NAV.map(({ to, label, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `flex min-h-12 items-center gap-3 rounded-xl px-3 font-display transition ${isActive || (to === "/peta" && pathname.startsWith("/bab")) ? "bg-paper-2 text-slate" : "text-paper/80 hover:bg-white/10 hover:text-paper"}`
                }
              >
                <Icon className="size-5" /> {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-deep to-gold font-display text-night-950"
          aria-hidden="true"
        >
          {user?.name[0]}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-paper">{user?.name}</p>
          <p className="truncate text-xs text-sky-100/65">{user?.email}</p>
        </div>
        <RoundIconButton tone="dark" label="Keluar" onClick={onLogout}>
          <IconLogout className="size-5" />
        </RoundIconButton>
      </div>
    </div>
  );
}

/** Layout utama aplikasi: sidebar kiri tetap di desktop, top bar dan laci menu di HP. */
export function ShellLayout() {
  const [drawer, setDrawer] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setDrawer(false), [pathname]);

  return (
    <div className="min-h-svh bg-paper">
      {/* Sidebar desktop */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 overflow-y-auto bg-gradient-to-b from-night-950 to-night-800 lg:block">
        <SidebarContent onLogout={() => setAskLogout(true)} />
      </aside>

      {/* Top bar HP dan tablet */}
      <header className="sticky top-0 z-40 flex h-[60px] items-center justify-between bg-night-950 px-4 lg:hidden">
        <Link to="/" className="flex items-center gap-2 font-display text-xl text-paper">
          <FourStar size={16} className="text-gold" /> {APP_NAME}
        </Link>
        <RoundIconButton
          tone="dark"
          label={drawer ? "Tutup menu" : "Buka menu"}
          expanded={drawer}
          controls="laci-menu"
          onClick={() => setDrawer((v) => !v)}
        >
          {drawer ? <IconClose className="size-5" /> : <IconMenu className="size-5" />}
        </RoundIconButton>
      </header>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-night-950/60"
            onClick={() => setDrawer(false)}
          />
          <aside
            id="laci-menu"
            className="absolute inset-y-0 left-0 w-[min(86vw,320px)] overflow-y-auto bg-gradient-to-b from-night-950 to-night-800"
          >
            <SidebarContent
              onNavigate={() => setDrawer(false)}
              onLogout={() => setAskLogout(true)}
            />
          </aside>
        </div>
      )}

      {/* --shell-top: tinggi top bar agar header layar menempel di bawahnya */}
      <main className="[--shell-top:60px] lg:pl-72 lg:[--shell-top:0px]">
        <Outlet />
      </main>

      <Dialog
        open={askLogout}
        onClose={() => setAskLogout(false)}
        title="Keluar dari akun?"
        confirmLabel="Keluar"
        onConfirm={() => {
          navigate("/");
          void logout();
        }}
      >
        Akun demo akan mulai dari keadaan awalnya lagi saat kamu masuk berikutnya.
      </Dialog>
    </div>
  );
}
