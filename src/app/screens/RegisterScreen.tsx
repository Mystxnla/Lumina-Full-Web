import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router";
import { ROUTES } from "@/config";
import { Button, TextField } from "@/lumina-ui";
import { ApiError } from "../api";
import { useAuth } from "../auth/AuthProvider";
import { AuthShell } from "../components/AuthShell";

type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

function validate(name: string, email: string, password: string): Errors {
  const e: Errors = {};
  if (!name.trim()) e.name = "Nama wajib diisi.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = "Format email belum benar.";
  if (password.length < 8) e.password = "Kata sandi minimal 8 karakter.";
  return e;
}

/** Daftar akun baru. Setelah berhasil, user langsung masuk dan diarahkan ke Pilih kampus. */
export function RegisterScreen() {
  const { status, nextRoute, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  if (status === "authenticated" && !busy) return <Navigate to={nextRoute} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validate(name, email, password);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      const route = await register(name, email, password);
      navigate(route, { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Koneksi bermasalah — coba daftar lagi.";
      // 409: email sudah dipakai, tampilkan di kolom email.
      setErrors(
        err instanceof ApiError && err.status === 409 ? { email: message } : { form: message },
      );
      setBusy(false);
    }
  };

  return (
    <AuthShell>
      <h1 className="text-4xl text-slate">Daftar</h1>
      <p className="mt-1 text-slate-mute">
        Buat akun untuk memulai perjalanan menuju kampus impian.
      </p>

      <form onSubmit={(e) => void onSubmit(e)} className="mt-6 space-y-4" noValidate>
        <TextField
          label="Nama"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
          required
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          required
        />
        <TextField
          label="Kata sandi"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          hint="Minimal 8 karakter."
          required
        />
        {errors.form && (
          <p role="alert" className="rounded-xl bg-ruby-soft px-4 py-3 text-sm font-bold text-ruby">
            {errors.form}
          </p>
        )}
        <Button type="submit" className="w-full justify-center" disabled={busy}>
          {busy ? "Membuat akun..." : "Daftar"}
        </Button>
      </form>

      <p className="mt-4 text-center text-sm text-slate-mute">
        Sudah punya akun?{" "}
        <Link
          to={ROUTES.login}
          className="font-bold text-slate underline underline-offset-4 hover:text-gold-deep"
        >
          Masuk
        </Link>
      </p>
      <p className="mt-6 rounded-xl bg-paper-2 p-3.5 text-xs leading-relaxed text-slate-mute">
        Versi demo: akun disimpan di server tiruan selama tab browser ini terbuka. Setelah backend
        tersambung, data dikirim ke <code>POST /api/auth/register</code>.
      </p>
    </AuthShell>
  );
}
