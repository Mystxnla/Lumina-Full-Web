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
export const MAJOR_META: Record<
  string,
  { faculty: string; field: string; focus: "pu" | "pbm" | "pk" | "pm" }
> = {
  "ui-ilkom": { faculty: "Fasilkom", field: "teknologi", focus: "pu" },
  "ui-psi": { faculty: "FPsi", field: "kesehatan", focus: "pbm" },
  "ui-komun": { faculty: "FISIP", field: "komunikasi", focus: "pbm" },
  "itb-if": { faculty: "STEI", field: "teknologi", focus: "pk" },
  "itb-dkv": { faculty: "FSRD", field: "desain", focus: "pbm" },
  "itb-sipil": { faculty: "FTSL", field: "desain", focus: "pk" },
  "ugm-kedok": { faculty: "FKKMK", field: "kesehatan", focus: "pu" },
  "ugm-hukum": { faculty: "FH", field: "sosial", focus: "pbm" },
  "ugm-ilkom": { faculty: "FMIPA", field: "teknologi", focus: "pm" },
  "its-if": { faculty: "FTEIC", field: "teknologi", focus: "pm" },
  "its-si": { faculty: "FTEIC", field: "bisnis", focus: "pk" },
  "unair-farm": { faculty: "FF", field: "kesehatan", focus: "pu" },
  "unair-psi": { faculty: "FPsi", field: "kesehatan", focus: "pbm" },
  "unpad-hi": { faculty: "FISIP", field: "sosial", focus: "pbm" },
  "unpad-komun": { faculty: "Fikom", field: "komunikasi", focus: "pbm" },
  "ipb-ilkom": { faculty: "FMIPA", field: "teknologi", focus: "pk" },
  "ipb-pangan": { faculty: "Fateta", field: "kesehatan", focus: "pu" },
  "ipb-agri": { faculty: "FEM", field: "bisnis", focus: "pm" },
};
