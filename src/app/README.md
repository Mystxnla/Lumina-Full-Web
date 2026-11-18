# Aplikasi Lumina (frontend)

Layar S1 sampai S11, ditambah S13 Rekomendasi kampus (Jalur B), dari PRD Frontend. Komponen, font, dan warna diambil dari `src/lumina-ui`.

## Pembagian folder proyek

| Folder           | Isi                                                                               |
| ---------------- | --------------------------------------------------------------------------------- |
| `src/landing/`   | Landing page (rute `/`)                                                           |
| `src/app/`       | Aplikasi (semua rute lain)                                                        |
| `src/shared/`    | Dipakai keduanya, misalnya tombol pindah `ViewSwitch` (Landing page dan Aplikasi) |
| `src/lumina-ui/` | UI kit: komponen, ilustrasi, token warna, font                                    |
| `src/routes.tsx` | Router yang menyatukan landing dan aplikasi                                       |

Tampilan aplikasi dirancang untuk desktop dan menyesuaikan diri di HP:

- `ShellLayout`: sidebar kiri tetap untuk Peta perjalanan, Peta kelemahan, dan Detail bab. Di HP, sidebar menjadi top bar dan laci menu.
- Layar fokus tanpa sidebar: Belajar, Latsol, Review, dan Ending.
- Onboarding tanpa sidebar: Masuk, Pilih kampus, dan Tes diagnostik.

## Struktur

| Folder        | Isi                                                                                                                               |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `routes.tsx`  | Rute React Router. Semua selain `/` dan `/masuk` dilindungi `ProtectedRoute`.                                                     |
| `auth/`       | `AuthProvider` (cek `/api/auth/me`, login, logout, sesi habis) dan `ProtectedRoute`.                                              |
| `api/`        | `types.ts` (antarmuka API), `http.ts` (fetch ke Express), `mock.ts` (server tiruan untuk demo).                                   |
| `data/`       | Isi sementara: kampus, materi, soal latsol, dan soal diagnostik.                                                                  |
| `components/` | `IslandNode`, `MapPath`, `StickyHeader`, `StageStepper`, `QuizRunner`, `XRayPanel`, `ResultModal`, `WeaknessChart`, `CampusCard`. |
| `screens/`    | Satu file per layar.                                                                                                              |

## Menyambungkan ke backend Express

1. Di `src/config.ts`, ubah `API.useMock` menjadi `false`.
2. Jalankan Express di port 3000 dan tambahkan proxy di `vite.config.ts`:

   ```ts
   server: { proxy: { "/api": "http://localhost:3000" } }
   ```

3. Backend mengembalikan JSON dengan bentuk yang sama seperti di `types.ts`. Daftar endpoint ada di `api/http.ts`; endpoint tambahan di luar tabel PRD: `POST /api/auth/register` (layar Daftar, membuat akun lalu session), `POST /api/user/campus/skip` (Jalur B: belum tahu kampus), `POST /api/campus/recommend` (rekomendasi kampus dari LLM, kirim `{ interests }`, balas `{ recommendations, source }` dengan `source` "ai" atau "fallback"), `GET /api/diagnostic/result` (S4 saat di-refresh), dan `GET /api/ending` (S11).
4. Aturan XP, bintang, ambang lulus 70%, dan urutan buka-kunci saat ini dijalankan di `api/mock.ts`. Pindahkan logika yang sama ke backend; layar hanya menampilkan angka dari respons.

Respons 401 di layar mana pun membawa user ke `/masuk` dengan pesan "Sesi kamu berakhir". Error lain tampil dengan tombol "Coba lagi".

## Akun demo (server tiruan)

| Email           | Sandi     | Keadaan awal                               |
| --------------- | --------- | ------------------------------------------ |
| demo@lumina.id  | lumina123 | Mulai dari pilih kampus                    |
| tamat@lumina.id | lumina123 | Tinggal Review bab terakhir sebelum ending |

Setiap kali masuk, akun demo kembali ke keadaan awalnya. Untuk mencoba tampilan cadangan X-Ray, ubah `MOCK.xrayFails` menjadi `true` di `src/config.ts`.

## Jalur B: belum tahu kampus

1. Di Pilih kampus, user menekan "Bantu aku memilih". Pilihan kampus ditunda (`campusUndecided: true`).
2. User mengerjakan tes diagnostik, lalu melihat Peta kelemahan dengan tombol "Lihat rekomendasi kampus".
3. Di `/rekomendasi`, user boleh memilih minat bidang, lalu AI membuat tiga rekomendasi kampus dan jurusan beserta alasannya.
4. User memilih salah satu ("Jadikan tujuanku") atau memilih sendiri. Setelah itu peta perjalanan terbuka.

Jika LLM gagal, backend tetap mengembalikan rekomendasi berbasis aturan dengan `source: "fallback"`. Jika permintaan gagal atau lewat batas waktu, layar menampilkan tombol "Coba lagi" dan "Pilih kampus sendiri". Untuk mencoba tampilan cadangan, ubah `MOCK.recommendFails` menjadi `true` di `src/config.ts`.
