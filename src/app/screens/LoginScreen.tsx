import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { AuthShell } from "../components/AuthShell";
import { DEMO_ACCOUNTS, ROUTES } from "@/config";
import { Button, TextField } from "@/lumina-ui";
import { useAuth } from "../auth/AuthProvider";

/** S1 Masuk / akun demo. Desktop: ilustrasi di kiri, form di kanan. */
export function LoginScreen() {
  const { status, nextRoute, login, notice, clearNotice } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Sudah masuk: langsung ke rute sesuai progres (FR-1.3).
  if (status === "authenticated" && !busy) return <Navigate to={nextRoute} replace />;

  const submit = async (e: string, p: string, key: string) => {
    setBusy(key);
    setError(null);
    try {
      const route = await login(e, p);
      navigate(route, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Email atau kata sandi salah — coba periksa kembali.");
      setBusy(null);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    clearNotice();
    void submit(email, password, "form");
  };

  return (
    <AuthShell>
      {notice && (
        <p role="alert" className="mb-5 rounded-xl bg-slate px-4 py-3 text-sm text-paper">
          <strong className="mr-1 text-gold">Sesi berakhir.</strong> {notice}
        </p>
      )}
      <h1 className="text-4xl text-slate">Masuk</h1>
      <p className="mt-1 text-slate-mute">Lanjutkan perjalananmu menuju kampus impian.</p>

      <form onSubmit={onSubmit} className="mt-6 space-y-4" noValidate>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <TextField
          label="Kata sandi"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={error ?? undefined}
          required
        />
        <Button
          type="submit"
          className="w-full justify-center"
          disabled={!email || !password || busy !== null}
        >
          {busy === "form" ? "Memeriksa..." : "Masuk"}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-mute">
        Belum punya akun?{" "}
        <Link
          to={ROUTES.register}
          className="font-bold text-slate underline underline-offset-4 hover:text-gold-deep"
        >
          Daftar
        </Link>
      </p>

      <div
        className="my-7 flex items-center gap-3 text-xs font-bold text-slate-mute"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-paper-line" /> atau{" "}
        <span className="h-px flex-1 bg-paper-line" />
      </div>

      <section aria-labelledby="demo-title">
        <h2 id="demo-title" className="font-display text-lg text-slate">
          Pakai akun demo
        </h2>
        <ul className="mt-3 space-y-2.5">
          {DEMO_ACCOUNTS.map((acc) => (
            <li key={acc.email}>
              <button
                type="button"
                disabled={busy !== null}
                onClick={() => {
                  clearNotice();
                  void submit(acc.email, acc.password, acc.email);
                }}
                className="flex w-full items-center gap-3 rounded-2xl bg-white/70 px-4 py-3 text-left ring-1 ring-paper-line transition hover:ring-slate/40 disabled:opacity-60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-slate">{acc.label}</span>
                  <span className="block text-xs leading-snug text-slate-mute">
                    {acc.description}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-slate-mute/80">{acc.email}</span>
                </span>
                <span className="shrink-0 rounded-full bg-slate px-3 py-1.5 font-display text-xs text-paper">
                  {busy === acc.email ? "Masuk..." : "Masuk"}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-slate-mute">
          Akun demo selalu mulai dari keadaan awalnya setiap kali masuk.
        </p>
      </section>
    </AuthShell>
  );
}
