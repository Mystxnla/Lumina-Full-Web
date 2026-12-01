import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { APP_NAME } from "@/config";
import PillNav from "@/landing/components/ui/PillNav";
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
import { TOUR_STORAGE_KEY, TourGuide } from "../components/TourGuide";
import { LuminaChatWidget } from "../components/LuminaChatWidget";
import { api, prefetchCache } from "../api";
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

function IconHelp({ className }: { className?: string }) {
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
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
    </svg>
  );
}

function IconTimer({ className }: { className?: string }) {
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
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2.5 1.5M9 2h6M12 2v3" />
    </svg>
  );
}

const NAV = [
  { to: "/peta", label: "Peta", fullLabel: "Peta perjalanan", Icon: IconCompass },
  { to: "/tryout", label: "Tryout", fullLabel: "Tryout UTBK", Icon: IconTimer },
  { to: "/pohon-skill", label: "Skill", fullLabel: "Pohon keahlian", Icon: IconLevels },
  { to: "/logbook", label: "Logbook", fullLabel: "Logbook", Icon: IconScroll },
  { to: "/kelemahan", label: "Kelemahan", fullLabel: "Peta kelemahan", Icon: IconChart },
  { to: "/rekomendasi", label: "Kampus", fullLabel: "Rekomendasi kampus", Icon: IconCastle },
];

const PILL_NAV_ITEMS = NAV.map(({ to, label, Icon }) => ({
  label,
  href: to,
  icon: <Icon className="size-4" />,
}));

const APP_NAVY_PILL_STYLE = {
  "--pn-tile": "linear-gradient(180deg, #1b2859 0%, #111a3e 100%)",
  "--pn-tile-rim":
    "inset 0 0 0 1px rgba(148, 195, 242, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 10px -4px rgba(0, 0, 0, 0.65)",
  "--pn-edge": "rgba(148, 195, 242, 0.16)",
  "--pn-rim": "rgba(255, 255, 255, 0.1)",
} as CSSProperties;

function prefetchRouteData(to: string) {
  if (to === "/peta" || to === "/tryout") {
    prefetchCache("map", () => api.getMap());
    if (to === "/peta") prefetchCache("weakness", () => api.getWeakness());
  } else if (to === "/pohon-skill") {
    prefetchCache("skill-tree", () => api.getSkillTree());
  } else if (to === "/logbook") {
    prefetchCache("logbook", () => api.getLogbook());
  } else if (to === "/kelemahan") {
    prefetchCache("weakness", () => api.getWeakness());
  }
}

function SidebarContent({
  summary,
  onNavigate,
  onLogout,
}: {
  summary: ReturnType<typeof useApi<Awaited<ReturnType<typeof api.getMap>>>>;
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <div className="flex h-full flex-col gap-6 px-5 pt-6 pb-5">
      <div className="space-y-4">
        <Link
          to="/"
          className="flex min-h-11 items-center gap-2 font-display text-2xl text-[#ffd780]"
          onClick={onNavigate}
        >
          <FourStar size={20} className="text-[#f08c4b]" /> {APP_NAME}
        </Link>
        <ViewSwitch />
      </div>

      {summary.data && (
        <section
          aria-label="Tujuan dan progres"
          className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/12"
        >
          {summary.data.campusName ? (
            <>
              <p className="font-display leading-tight text-paper">{summary.data.campusName}</p>
              <p className="text-sm text-sky-100/75">{summary.data.majorName}</p>
            </>
          ) : (
            <>
              <p className="font-display leading-tight text-paper">Kampus belum dipilih</p>
              <Link
                to="/rekomendasi"
                onClick={onNavigate}
                className="inline-flex min-h-11 items-center text-sm font-bold text-[#ffd780] underline underline-offset-4"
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
          <p className="mt-2 text-xs text-sky-100/75 tabular-nums">
            {summary.data.chaptersDone} dari {summary.data.chaptersTotal} bab selesai
          </p>
        </section>
      )}

      <nav aria-label="Menu aplikasi">
        <ul className="space-y-1">
          {NAV.map(({ to, fullLabel, Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                onMouseEnter={() => prefetchRouteData(to)}
                onFocus={() => prefetchRouteData(to)}
                className={({ isActive }) =>
                  `flex min-h-12 items-center gap-3 rounded-xl px-3.5 font-display text-sm transition-colors ${
                    isActive || (to === "/peta" && pathname.startsWith("/bab"))
                      ? "bg-paper-2 text-slate shadow-sm"
                      : "text-paper/80 hover:bg-white/10 hover:text-paper"
                  }`
                }
              >
                <Icon className="size-5" /> {fullLabel}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <span
          className="grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c9a45a] to-[#ffd780] font-display text-[#141b3d]"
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

/** Layout utama aplikasi: navigasi membulat halus di atas palet senja Modern Indie Hybrid. */
export function ShellLayout() {
  const [drawer, setDrawer] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const drawerRef = useRef<HTMLElement>(null);
  const summary = useApi(
    () => (drawer ? api.getMap() : Promise.resolve(null)),
    [drawer],
    { cacheKey: drawer ? "map" : null },
  );

  useEffect(() => setDrawer(false), [pathname]);

  // Prefetch sunyi untuk tab navigasi lain saat idle agar perpindahan halaman pertama kali terasa instan.
  useEffect(() => {
    if (!user?.campusId) return;
    const warm = () => {
      prefetchCache("map", () => api.getMap());
      prefetchCache("skill-tree", () => api.getSkillTree());
      prefetchCache("logbook", () => api.getLogbook());
      prefetchCache("weakness", () => api.getWeakness());
    };
    const t = window.setTimeout(warm, 900);
    return () => window.clearTimeout(t);
  }, [user?.campusId]);

  // Otomatis jalankan Tour Guide sekali saat pengguna pertama kali masuk ke /peta
  useEffect(() => {
    if (pathname !== "/peta") return;
    try {
      if (!window.localStorage.getItem(TOUR_STORAGE_KEY)) {
        const t = window.setTimeout(() => setTourOpen(true), 450);
        return () => window.clearTimeout(t);
      }
    } catch {
      /* noop */
    }
  }, [pathname]);

  const openTourGuide = () => {
    setDrawer(false);
    if (pathname !== "/peta") {
      navigate("/peta");
      window.setTimeout(() => setTourOpen(true), 300);
    } else {
      setTourOpen(true);
    }
  };

  const handleDrawerKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setDrawer(false);
      return;
    }
    if (e.key !== "Tab" || !drawerRef.current) return;
    const focusable = drawerRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    if (focusable.length === 0) return;
    const first = focusable[0]!;
    const last = focusable[focusable.length - 1]!;
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }, []);

  useEffect(() => {
    if (drawer && drawerRef.current) {
      const first = drawerRef.current.querySelector<HTMLElement>("a[href], button:not([disabled])");
      first?.focus();
    }
  }, [drawer]);

  return (
    <div className="min-h-svh bg-paper">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0e142d]/95 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-[1380px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2 font-display text-xl text-paper">
              <FourStar size={16} className="text-[#ffd780]" /> {APP_NAME}
            </Link>
          </div>

          <div data-tour="main-nav" className="hidden lg:block">
            <PillNav
              items={PILL_NAV_ITEMS}
              activeHref={pathname.startsWith("/bab") ? "/peta" : pathname}
              itemStyle="pill"
              hoverEffect="fill"
              indicator="dot"
              layout="joined"
              surface="solid"
              size="sm"
              collapse="never"
              intro={false}
              barColor="#0d1534"
              highlightColor="#ffd780"
              highlightTextColor="#111834"
              textColor="#f4efe5"
              style={APP_NAVY_PILL_STYLE}
              ariaLabel="Menu aplikasi"
              onItemClick={(item: { href?: string }, _index: number, event: MouseEvent) => {
                if (item.href) {
                  event.preventDefault();
                  navigate(item.href);
                }
              }}
            />
          </div>

          <div className="flex items-center gap-2.5">
            {user?.role === "ADMIN" && (
              <Link
                to="/admin"
                className="group relative isolate inline-flex h-9 items-center justify-center overflow-hidden rounded-full bg-[#0d1534] p-[3px] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.18),0_6px_16px_-8px_rgba(0,0,0,0.65)] transition-transform duration-200 active:scale-[0.97]"
              >
                <span className="relative isolate inline-flex h-full items-center overflow-hidden rounded-full bg-[linear-gradient(180deg,#1b2859_0%,#111a3e_100%)] px-3.5 font-display text-xs text-[#ffd780] shadow-[inset_0_0_0_1px_rgba(148,195,242,0.14),inset_0_1px_0_rgba(255,255,255,0.12)] transition-colors duration-300 group-hover:text-[#111834]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-full left-1/2 -z-10 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 scale-0 rounded-full bg-[#ffd780] transition-transform duration-450 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100"
                  />
                  Admin
                </span>
              </Link>
            )}

            <RoundIconButton tone="dark" label="Panduan tur aplikasi" onClick={openTourGuide}>
              <IconHelp className="size-4" />
            </RoundIconButton>

            <div className="hidden items-center gap-2.5 lg:flex">
              <span
                className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#c9a45a] to-[#ffd780] font-display text-xs text-[#141b3d]"
                aria-hidden="true"
              >
                {user?.name[0]}
              </span>
              <span className="max-w-[120px] truncate text-sm font-bold text-paper">
                {user?.name}
              </span>
              <RoundIconButton tone="dark" label="Keluar" onClick={() => setAskLogout(true)}>
                <IconLogout className="size-4" />
              </RoundIconButton>
            </div>

            <div className="lg:hidden">
              <RoundIconButton
                tone="dark"
                label={drawer ? "Tutup menu" : "Buka menu"}
                expanded={drawer}
                controls="laci-menu"
                onClick={() => setDrawer((v) => !v)}
              >
                {drawer ? <IconClose className="size-5" /> : <IconMenu className="size-5" />}
              </RoundIconButton>
            </div>
          </div>
        </div>
      </header>

      {drawer && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          onKeyDown={handleDrawerKeyDown}
        >
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-[#090e26]/65"
            onClick={() => setDrawer(false)}
          />
          <aside
            ref={drawerRef}
            id="laci-menu"
            className="pixel-sky-bg absolute inset-y-0 left-0 w-[min(86vw,320px)] overflow-y-auto border-r border-white/10"
          >
            <SidebarContent
              summary={summary}
              onNavigate={() => setDrawer(false)}
              onLogout={() => setAskLogout(true)}
            />
          </aside>
        </div>
      )}

      <main className="[--shell-top:60px]">
        <Outlet />
      </main>

      <TourGuide open={tourOpen} onClose={() => setTourOpen(false)} />
      <LuminaChatWidget />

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
