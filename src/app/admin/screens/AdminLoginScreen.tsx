import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { APP_NAME, ROUTES } from "@/config";
import { Button, FourStar, IconCheck, TextField } from "@/lumina-ui";
import { useAuth } from "../../auth/AuthProvider";

const ADMIN_HIGHLIGHTS = [
  "Pantau statistik pengguna, progres belajar, dan status koneksi Gemini AI",
  "Kelola kurikulum 7 subtes SNBT, kartu materi, dan 80+ bank soal terstruktur",
  "Atur master data PTN, logo universitas, fakultas, dan program studi",
];

function IconShield({ className = "size-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconEye({ open, className = "size-4" }: { open: boolean; className?: string }) {
  return open ? (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Halaman login khusus Administrator di path rahasia (VITE_ADMIN_PORTAL_SLUG). */
export function AdminLoginScreen() {
  const { status, user, adminLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Pastikan halaman login admin tidak diindeks mesin pencari
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.head.removeChild(meta);
    };
  }, []);

  if (status === "authenticated" && user?.role === "ADMIN" && !busy) {
    return <Navigate to={ROUTES.admin} replace />;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (status === "authenticated" && user && user.role !== "ADMIN") {
        await logout();
      }
      await adminLogin(email, password);
      navigate(ROUTES.admin, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kredensial administrator tidak valid.");
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-svh bg-paper lg:grid-cols-[1.08fr_1fr]">
      {/* Kolom Kiri: Atmosfer Perpustakaan Malam Lumina */}
      <section className="relative isolate flex min-h-[220px] flex-col overflow-hidden border-b-2 border-[#f5b841] bg-[#111834] text-paper lg:sticky lg:top-0 lg:h-svh lg:border-r-2 lg:border-b-0">
        <img
          src="/images/pixel-library.jpg"
          alt=""
          aria-hidden="true"
          className="pixel-art pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover object-center"
        />
        <div
          className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-[#0b1026]/85 via-[#111834]/35 to-[#0b1026]/95"
          aria-hidden="true"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-8">
          <Link
            to="/"
            className="flex min-h-11 items-center gap-2 font-display text-2xl text-[#ffd780]"
          >
            <FourStar size={20} className="text-[#f08c4b]" /> {APP_NAME}
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0e142d]/85 px-3.5 py-1.5 text-xs font-bold text-[#ffd780] ring-1 ring-[#ffd780]/35 backdrop-blur-sm">
            <IconShield className="size-3.5" />
            Portal Administrator
          </span>
        </div>

        <div className="mt-auto hidden p-10 lg:block xl:p-14">
          <p className="max-w-lg font-display text-4xl leading-[1.15] text-paper xl:text-[2.5rem]">
            Ruang kendali kurikulum, soal, dan perjalanan siswa
          </p>
          <p className="mt-3 max-w-md text-base leading-relaxed text-[#fff1c4]/85">
            Akses terenkripsi khusus pengelola resmi {APP_NAME}. Seluruh perubahan langsung
            tersinkronisasi ke peta belajar siswa.
          </p>
          <ul className="mt-6 max-w-md space-y-2.5 border-t-2 border-[#f5b841]/35 pt-5">
            {ADMIN_HIGHLIGHTS.map((item) => (
              <li
                key={item}
                className="flex items-start gap-3 text-sm leading-relaxed text-sky-100/90"
              >
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center border border-[#f5b841] bg-[#141b3d] text-[#ffd780]">
                  <IconCheck className="size-3" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Kolom Kanan: Form Login Administrator */}
      <section className="flex items-center">
        <div className="mx-auto w-full max-w-md px-5 py-10 sm:px-8">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1 text-xs font-bold text-gold-deep ring-1 ring-paper-line">
            <IconShield className="size-3.5" />
            Akses Terbatas
          </div>

          <h1 className="mt-3 text-3xl text-slate sm:text-4xl">Masuk Admin</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-mute">
            Masukkan kredensial administrator resmi untuk membuka dashboard pengelolaan {APP_NAME}.
          </p>

          {status === "authenticated" && user && user.role !== "ADMIN" && (
            <div className="mt-5 rounded-xl bg-paper-2 px-4 py-3 text-xs leading-relaxed text-slate ring-1 ring-paper-line">
              Saat ini kamu aktif sebagai akun siswa (<strong>{user.email}</strong>). Masuk di bawah
              akan otomatis beralih ke sesi administrator.
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
            <TextField
              label="Email administrator"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@lumina.id"
              required
            />

            <div className="relative">
              <TextField
                label="Kata sandi"
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={error ?? undefined}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute top-[34px] right-3 grid size-9 place-items-center rounded-lg text-slate-mute transition hover:bg-paper-2 hover:text-slate"
              >
                <IconEye open={showPw} className="size-4" />
              </button>
            </div>

            <Button
              type="submit"
              className="mt-2 w-full justify-center"
              disabled={!email.trim() || !password || busy}
            >
              {busy ? "Memverifikasi akses..." : "Masuk ke Admin Panel"}
            </Button>
          </form>

          <div className="mt-8 flex items-center justify-between border-t border-paper-line pt-5 text-xs text-slate-mute">
            <Link
              to="/"
              className="font-bold text-slate underline underline-offset-4 hover:text-gold-deep"
            >
              ← Kembali ke beranda
            </Link>
            <span>Dilindungi batas percobaan IP</span>
          </div>
        </div>
      </section>
    </div>
  );
}
