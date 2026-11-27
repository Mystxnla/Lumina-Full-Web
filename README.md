# Lumina — Platform Persiapan UTBK-SNBT

Aplikasi web persiapan UTBK-SNBT bergamifikasi (React 19 + Vite 8 + Tailwind CSS v4 + Express + Prisma).

## Struktur Proyek

- `src/` — Frontend React (Landing Page, Peta Wilayah 7 Subtes, Tes Diagnostik CBT, Tryout UTBK, Pohon Skill, Logbook, Peta Kelemahan, & Rekomendasi Kampus)
- `public/` — Aset statis (favicon, font, gambar kampus & logo PTN)
- `server/` — Backend Express + Prisma ORM
- `api/` — Entrypoint serverless untuk Vercel
- `index.html` & `vite.config.ts` — Konfigurasi Vite standar (tanpa plugin Figma Make)

## Cara Menjalankan

### 1. Install dependencies
```bash
npm install
npm --prefix server install
```

### 2. Konfigurasi environment
Salin `.env.example` menjadi `.env` di root (jika perlu) dan `server/.env.example` menjadi `server/.env` lalu isi kredensial database.

### 3. Jalankan development server
```bash
# Frontend (http://localhost:5173)
npm run dev

# Backend (http://localhost:3000)
npm run dev:server
```

### 4. Build produksi
```bash
npm run build
```
