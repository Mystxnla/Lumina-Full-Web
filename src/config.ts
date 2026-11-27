// Satu tempat untuk nama aplikasi dan konfigurasi.
export const APP_NAME = "Lumina";

const rawAdminSlug = (import.meta.env.VITE_ADMIN_PORTAL_SLUG as string | undefined)
  ?.trim()
  .replace(/^\/+|\/+$/g, "");

/**
 * Slug rahasia untuk halaman login Admin.
 * Di production wajib diset lewat VITE_ADMIN_PORTAL_SLUG (di Vercel Env, tidak masuk GitHub).
 * Di lokal dev memiliki fallback agar tetap bisa diakses tanpa setup tambahan.
 */
export const ADMIN_PORTAL_SLUG = rawAdminSlug || (import.meta.env.DEV ? "dev-ruang-admin" : "");

export const ROUTES = {
  login: "/masuk",
  register: "/daftar",
  admin: "/admin",
  adminLogin: ADMIN_PORTAL_SLUG ? `/${ADMIN_PORTAL_SLUG}` : "/",
  // Dipakai jika /api/auth/me tidak mengembalikan rute progres.
  continueDefault: "/peta",
  // Tujuan tombol "Pelajari lebih lanjut" di hero dan bagian penutup landing page.
  learnMore: "#fitur",
} as const;

export const API = {
  /**
   * true: memakai server tiruan di browser (untuk demo tanpa backend).
   * false: memanggil backend Express di /api dengan cookie session.
   * Set VITE_USE_MOCK=true di .env root jika ingin kembali ke mode mock.
   */
  useMock: import.meta.env.VITE_USE_MOCK === "true",
  /** Kosongkan jika Vite memakai proxy /api ke Express (PRD bagian 3). */
  baseUrl: import.meta.env.VITE_API_BASE ?? "",
  /** Batas waktu menunggu X-Ray sebelum memakai pembahasan statis (FR-10.3). */
  xrayTimeoutMs: 10_000,
  /** Batas waktu menunggu rekomendasi kampus dari AI. */
  recommendTimeoutMs: 12_000,
} as const;

/** Pengaturan server tiruan. Tidak berpengaruh jika API.useMock = false. */
export const MOCK = {
  latencyMs: 450,
  xrayLatencyMs: 1400,
  /** Ubah ke true untuk mencoba tampilan cadangan X-Ray saat LLM gagal. */
  xrayFails: false,
  recommendLatencyMs: 1800,
  /** Ubah ke true untuk mencoba rekomendasi cadangan saat LLM gagal. */
  recommendFails: false,
} as const;

export const DEMO_ACCOUNTS = [
  {
    email: "demo@lumina.id",
    password: "lumina123",
    label: "Mulai dari awal",
    description: "Pilih kampus, tes diagnostik, lalu belajar dari bab pertama.",
  },
  {
    email: "tamat@lumina.id",
    password: "lumina123",
    label: "Hampir tamat",
    description: "Tinggal satu Review di bab terakhir sebelum layar ending.",
  },
] as const;
