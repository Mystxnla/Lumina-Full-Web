# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Siswa SMA kelas 12 dan gap year / semi-gap year yang sedang mempersiapkan UTBK/SNBT untuk masuk PTN. Mereka belajar mandiri di luar jam sekolah — malam hari, akhir pekan, atau di sela-sela waktu luang — menggunakan laptop atau HP.

## Product Purpose

Lumina mengubah persiapan UTBK menjadi perjalanan naik level di peta pulau awan. Siswa memilih kampus impian sebagai tujuan, lalu menaklukkan bab demi bab lewat materi bertingkat, latihan soal, dan review. AI menganalisis pola kesalahan siswa ("X-Ray Kesalahan") agar mereka tahu *di mana* letak salahnya, bukan hanya jawaban yang benar. Sukses berarti siswa merasa belajar UTBK tidak membosankan dan terukur kemajuannya menuju kampus impian.

## Positioning

Gamifikasi penuh: peta pulau awan, XP, bintang, dan naik level membuat belajar UTBK terasa seperti bermain game — bukan sekadar bank soal dengan timer.

## Operating Context

Siswa membuka Lumina di browser, masuk atau daftar, memilih kampus impian (atau minta rekomendasi AI), mengerjakan tes diagnostik untuk memetakan kelemahan, lalu belajar bab per bab di peta perjalanan. Setiap bab memiliki tahap: materi → latihan soal → review. Jawaban salah memunculkan X-Ray Kesalahan. Progres ditampilkan sebagai XP, bintang, dan pulau yang terbuka.

Jalur B tersedia bagi siswa yang belum tahu kampus tujuan: setelah diagnostik, AI merekomendasikan tiga kampus dan jurusan berdasarkan minat dan hasil tes.

## Capabilities and Constraints

- Subtes yang tersedia saat ini: Penalaran Umum (PU), Pemahaman Bacaan dan Menulis (PBM), Pengetahuan Kuantitatif (PK), Penalaran Matematika (PM). Subtes lain ("segera hadir") tampil di peta sebagai pulau terkunci.
- Frontend menggunakan React 19 + Vite + Tailwind CSS v4 + React Router. Backend Express opsional; saat ini berjalan dengan server tiruan (mock) di browser.
- Dua akun demo: `demo@lumina.id` (mulai dari awal) dan `tamat@lumina.id` (hampir tamat).
- X-Ray Kesalahan dan rekomendasi kampus memiliki fallback jika LLM gagal.
- Materi dan soal saat ini adalah konten contoh/placeholder.

## Brand Commitments

- Nama: **Lumina**.
- Gaya visual: **Dreamward** — langit malam dengan bintang emas, UI kertas krem ala menu game RPG.
- Font: **HYWenHei 85W** (dipangkas ke Latin, 15 KB). Lisensi komersial dari Hanyi.
- Palet warna: night (navy gelap), sky (biru langit), teal (dunia mimpi toska), paper (krem), gold (aksen emas), ruby (jawaban salah).
- Semua elemen visual di atas sudah final dan harus dipertahankan.

## Evidence on Hand

- UI kit lengkap di `src/lumina-ui/` dengan stories/contoh.
- Landing page fungsional di rute `/` dengan hero, fitur, langkah, preview, dan FAQ.
- Aplikasi fungsional dengan 13+ layar (login, register, pilih kampus, diagnostik, peta, bab, belajar, latsol, review, kelemahan, rekomendasi, logbook, skill tree, ending).
- Tidak ada testimonial, studi kasus, atau data pengguna nyata — jangan difabrikasi.

## Product Principles

1. **Perjalanan, bukan bank soal.** Setiap interaksi terasa seperti kemajuan di peta, bukan sekadar mengerjakan soal acak.
2. **Tunjukkan letak salahnya.** X-Ray Kesalahan lebih berharga dari skor: siswa belajar dari kesalahan, bukan menghafal jawaban.
3. **Kampus impian sebagai kompas.** Semua belajar terarah ke goal yang nyata dan personal.
4. **Ringan dan menyenangkan.** UI game-like membuat belajar UTBK tidak terasa seperti beban.
5. **Jujur soal keterbatasan.** Konten contoh tetap berlabel sementara; fitur "segera hadir" diberi label transparan.

## Accessibility & Inclusion

Kontras teks harus memenuhi WCAG AA. Animasi mati otomatis jika pengguna memilih `prefers-reduced-motion: reduce` (sudah diimplementasikan). Fokus terlihat jelas dengan outline emas.

## Context Note

Proyek ini adalah tugas akhir mata kuliah Pemrograman Web Semester 3. Tujuan utama init ini: memoles desain agar tidak terlihat seperti "AI-generated slop".
