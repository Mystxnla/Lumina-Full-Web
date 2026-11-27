import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { APP_NAME, ROUTES } from "@/config";
import { FourStar } from "@/lumina-ui";
import { useAuth } from "../../auth/AuthProvider";
import { AdminButton, AdminInput } from "../components/AdminPrimitives";

function IconShield({ className = "size-4" }: { className?: string }) {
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
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

/** Halaman login khusus Administrator di path tersembunyi (/admin/masuk). */
export function AdminLoginScreen() {
  const { status, user, adminLogin, logout } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    <div className="admin-surface flex min-h-svh flex-col items-center justify-center bg-[#0e142d] px-4 py-12">
      <div className="w-full max-w-[400px]">
        {/* Brand Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 font-display text-2xl text-white">
            <FourStar size={18} className="text-[#ffd780]" />
            <span>{APP_NAME}</span>
          </div>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white/8 px-3 py-1 text-xs font-medium text-white/75 ring-1 ring-white/12">
            <IconShield className="size-3.5 text-[#ffd780]" />
            Portal Administrator
          </span>
        </div>

        {/* Login Card */}
        <div className="rounded-2xl border border-[#e6e0d4] bg-white p-6 shadow-2xl sm:p-7">
          <h1 className="text-lg font-semibold text-[#1f2636]">Masuk ke Admin Panel</h1>
          <p className="mt-1 text-xs text-[#5f6778]">
            Halaman ini terbatas khusus untuk pengelola sistem {APP_NAME}.
          </p>

          {status === "authenticated" && user && user.role !== "ADMIN" && (
            <div className="mt-4 rounded-lg border border-[#ece7dc] bg-[#faf8f4] px-3.5 py-2.5 text-xs text-[#4a5366]">
              Saat ini kamu masuk sebagai siswa (<strong>{user.email}</strong>). Masuk di bawah akan
              mengganti sesi ke akun admin.
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-5 space-y-4" noValidate>
            <AdminInput
              label="Email administrator"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@domain.id"
              required
            />
            <AdminInput
              label="Kata sandi"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={error ?? undefined}
              required
            />

            <AdminButton
              type="submit"
              className="mt-2 h-10 w-full"
              disabled={!email.trim() || !password || busy}
            >
              {busy ? "Memverifikasi..." : "Masuk ke Admin Panel"}
            </AdminButton>
          </form>
        </div>

        <p className="mt-5 text-center text-xs text-white/50">
          <Link to="/" className="transition-colors hover:text-white/85">
            ← Kembali ke beranda {APP_NAME}
          </Link>
        </p>
      </div>
    </div>
  );
}
