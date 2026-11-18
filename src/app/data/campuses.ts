import type { Campus } from "../types";

// ISI SEMENTARA: daftar kampus dan jurusan contoh. Ganti dengan data referensi tim.
export const CAMPUSES: Campus[] = [
  {
    id: "ui",
    name: "Universitas Indonesia",
    short: "UI",
    city: "Depok",
    majors: [
      { id: "ui-ilkom", name: "Ilmu Komputer" },
      { id: "ui-psi", name: "Psikologi" },
      { id: "ui-komun", name: "Ilmu Komunikasi" },
    ],
  },
  {
    id: "itb",
    name: "Institut Teknologi Bandung",
    short: "ITB",
    city: "Bandung",
    majors: [
      { id: "itb-if", name: "Teknik Informatika" },
      { id: "itb-dkv", name: "Desain Komunikasi Visual" },
      { id: "itb-sipil", name: "Teknik Sipil" },
    ],
  },
  {
    id: "ugm",
    name: "Universitas Gadjah Mada",
    short: "UGM",
    city: "Yogyakarta",
    majors: [
      { id: "ugm-kedok", name: "Kedokteran" },
      { id: "ugm-hukum", name: "Hukum" },
      { id: "ugm-ilkom", name: "Ilmu Komputer" },
    ],
  },
  {
    id: "its",
    name: "Institut Teknologi Sepuluh Nopember",
    short: "ITS",
    city: "Surabaya",
    majors: [
      { id: "its-if", name: "Teknik Informatika" },
      { id: "its-si", name: "Sistem Informasi" },
    ],
  },
  {
    id: "unair",
    name: "Universitas Airlangga",
    short: "UNAIR",
    city: "Surabaya",
    majors: [
      { id: "unair-farm", name: "Farmasi" },
      { id: "unair-psi", name: "Psikologi" },
    ],
  },
  {
    id: "unpad",
    name: "Universitas Padjadjaran",
    short: "UNPAD",
    city: "Sumedang",
    majors: [
      { id: "unpad-hi", name: "Hubungan Internasional" },
      { id: "unpad-komun", name: "Ilmu Komunikasi" },
    ],
  },
  {
    id: "ipb",
    name: "IPB University",
    short: "IPB",
    city: "Bogor",
    majors: [
      { id: "ipb-ilkom", name: "Ilmu Komputer" },
      { id: "ipb-pangan", name: "Teknologi Pangan" },
      { id: "ipb-agri", name: "Agribisnis" },
    ],
  },
];

export const CAMPUS_SOURCE =
  "Data contoh (isi sementara). Sumber referensi akan dicantumkan di sini.";

// ISI SEMENTARA: minat bidang untuk rekomendasi kampus (S13, Jalur B).
export const INTERESTS = [
  { id: "teknologi", label: "Teknologi dan komputer" },
  { id: "kesehatan", label: "Kesehatan dan sains hayati" },
  { id: "sosial", label: "Sosial, hukum, dan politik" },
  { id: "komunikasi", label: "Komunikasi dan media" },
  { id: "bisnis", label: "Bisnis dan pertanian" },
  { id: "desain", label: "Desain dan rekayasa" },
] as const;

/**
 * Bidang setiap jurusan dan subtes yang paling banyak dipakai.
 * Dipakai server tiruan untuk meniru rekomendasi dari LLM.
 */
export const MAJOR_META: Record<string, { field: string; focus: "pu" | "pbm" | "pk" | "pm" }> = {
  "ui-ilkom": { field: "teknologi", focus: "pu" },
  "ui-psi": { field: "kesehatan", focus: "pbm" },
  "ui-komun": { field: "komunikasi", focus: "pbm" },
  "itb-if": { field: "teknologi", focus: "pk" },
  "itb-dkv": { field: "desain", focus: "pbm" },
  "itb-sipil": { field: "desain", focus: "pk" },
  "ugm-kedok": { field: "kesehatan", focus: "pu" },
  "ugm-hukum": { field: "sosial", focus: "pbm" },
  "ugm-ilkom": { field: "teknologi", focus: "pm" },
  "its-if": { field: "teknologi", focus: "pm" },
  "its-si": { field: "bisnis", focus: "pk" },
  "unair-farm": { field: "kesehatan", focus: "pu" },
  "unair-psi": { field: "kesehatan", focus: "pbm" },
  "unpad-hi": { field: "sosial", focus: "pbm" },
  "unpad-komun": { field: "komunikasi", focus: "pbm" },
  "ipb-ilkom": { field: "teknologi", focus: "pk" },
  "ipb-pangan": { field: "kesehatan", focus: "pu" },
  "ipb-agri": { field: "bisnis", focus: "pm" },
};
