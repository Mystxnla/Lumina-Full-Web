import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import { APP_NAME } from "@/config";
import { FourStar } from "@/lumina-ui";
import { useAuth } from "../auth/AuthProvider";
import { AdminConfirmDialog, AdminIconClose } from "./components/AdminPrimitives";

/* Consistent 16px stroke-1.75 navigation icons */
function NavIconOverview({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="3" y="3" width="7" height="9" rx="1.5" />
      <rect x="14" y="3" width="7" height="5" rx="1.5" />
      <rect x="14" y="12" width="7" height="9" rx="1.5" />
      <rect x="3" y="16" width="7" height="5" rx="1.5" />
    </svg>
  );
}

function NavIconUsers({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function NavIconCurriculum({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}

function NavIconQuestions({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

function NavIconCampuses({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6" />
    </svg>
  );
}

function NavIconExternal({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    </svg>
  );
}

function NavIconLogout({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11" />
    </svg>
  );
}

function NavIconMenu({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" className={className} aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

const NAV_GROUPS = [
  {
    label: "Ringkasan",
    items: [
      { to: "/admin", end: true, label: "Overview", Icon: NavIconOverview },
      { to: "/admin/pengguna", end: false, label: "Pengguna", Icon: NavIconUsers },
    ],
  },
  {
    label: "Konten & Data",
    items: [
      { to: "/admin/kurikulum", end: false, label: "Kurikulum & Materi", Icon: NavIconCurriculum },
      { to: "/admin/soal", end: false, label: "Bank Soal", Icon: NavIconQuestions },
      { to: "/admin/kampus", end: false, label: "Kampus & Jurusan", Icon: NavIconCampuses },
    ],
  },
];

const ALL_NAV = NAV_GROUPS.flatMap((g) => g.items);

function SidebarContent({
  onNavigate,
  onLogout,
}: {
  onNavigate?: () => void;
  onLogout: () => void;
}) {
  const { user } = useAuth();

  return (
    <div className="flex h-full flex-col px-3 py-4">
      {/* Brand mark */}
      <div className="flex items-center justify-between px-2.5 pb-4">
        <Link
          to="/admin"
          onClick={onNavigate}
          className="flex items-center gap-2 font-display text-lg text-white"
        >
          <FourStar size={14} className="text-[#ffd780]" />
          <span>{APP_NAME}</span>
          <span className="ml-0.5 rounded bg-white/10 px-1.5 py-0.5 font-sans text-xs font-medium text-white/75">
            Admin
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav aria-label="Menu admin" className="flex-1 space-y-5 overflow-y-auto pt-1">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-2.5 text-xs font-medium text-white/45">{group.label}</p>
            <ul className="space-y-0.5">
              {group.items.map(({ to, end, label, Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    end={end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors duration-150 ${
                        isActive
                          ? "bg-white/12 font-medium text-white"
                          : "text-white/70 hover:bg-white/6 hover:text-white"
                      }`
                    }
                  >
                    <Icon className="size-4 shrink-0 opacity-80" />
                    <span className="truncate">{label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer links & account */}
      <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
        <Link
          to="/kampus"
          onClick={onNavigate}
          className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-white/70 transition-colors hover:bg-white/6 hover:text-white"
        >
          <NavIconExternal className="size-4 shrink-0 opacity-75" />
          <span>Tampilan siswa</span>
        </Link>

        <div className="flex items-center gap-2.5 rounded-lg bg-white/5 px-2.5 py-2">
          <span
            className="grid size-7 shrink-0 place-items-center rounded-full bg-[#ffd780]/20 text-xs font-semibold text-[#ffd780]"
            aria-hidden="true"
          >
            {user?.name?.[0]?.toUpperCase() ?? "A"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-white/55">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Keluar"
            title="Keluar"
            className="grid size-7 shrink-0 place-items-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
          >
            <NavIconLogout className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const [drawer, setDrawer] = useState(false);
  const [askLogout, setAskLogout] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => setDrawer(false), [pathname]);

  const currentNav =
    ALL_NAV.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to))) ?? ALL_NAV[0]!;

  return (
    <div className="admin-surface min-h-svh bg-[#f8f6f1] text-[#1f2636] lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden w-[248px] shrink-0 border-r border-white/10 bg-[#0e142d] lg:sticky lg:top-0 lg:block lg:h-svh">
        <SidebarContent onLogout={() => setAskLogout(true)} />
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex h-13 items-center justify-between border-b border-white/10 bg-[#0e142d] px-4 lg:hidden">
          <div className="flex items-center gap-2 text-sm text-white">
            <FourStar size={12} className="text-[#ffd780]" />
            <span className="font-display">{APP_NAME}</span>
            <span className="text-white/40">/</span>
            <span className="font-medium text-white/90">{currentNav.label}</span>
          </div>
          <button
            type="button"
            aria-label={drawer ? "Tutup menu" : "Buka menu"}
            aria-expanded={drawer}
            onClick={() => setDrawer((v) => !v)}
            className="grid size-9 place-items-center rounded-lg text-white/80 hover:bg-white/10"
          >
            {drawer ? <AdminIconClose className="size-5" /> : <NavIconMenu className="size-5" />}
          </button>
        </header>

        {/* Mobile Drawer */}
        {drawer && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Tutup menu"
              className="absolute inset-0 bg-[#08113a]/50"
              onClick={() => setDrawer(false)}
            />
            <aside className="absolute inset-y-0 left-0 w-[260px] bg-[#0e142d]">
              <SidebarContent
                onNavigate={() => setDrawer(false)}
                onLogout={() => {
                  setDrawer(false);
                  setAskLogout(true);
                }}
              />
            </aside>
          </div>
        )}

        <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-7">
          <Outlet />
        </main>
      </div>

      <AdminConfirmDialog
        open={askLogout}
        onClose={() => setAskLogout(false)}
        title="Keluar dari Admin Panel"
        description="Sesi admin akan diakhiri dan kamu akan kembali ke halaman utama."
        confirmLabel="Keluar"
        danger={false}
        onConfirm={() => {
          navigate("/");
          void logout();
        }}
      />
    </div>
  );
}
