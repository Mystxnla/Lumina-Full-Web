/**
 * Sprite pixel-art tajam (grid 20x16, shape-rendering="crispEdges")
 * untuk 7 wilayah subtes SNBT dan Kastil Kampus Tujuan di Peta Wilayah.
 */

type Tone = { main: string; shade: string; light: string; win: string; base: string };

const TONES: Record<"done" | "active" | "locked" | "campus", Tone> = {
  done: {
    main: "#2b8f96",
    shade: "#17565f",
    light: "#5fc9c2",
    win: "#ffd780",
    base: "#a6d6cf",
  },
  active: {
    main: "#c98b3c",
    shade: "#8a5320",
    light: "#f5b841",
    win: "#fff1c4",
    base: "#dfd0b0",
  },
  locked: {
    main: "#7c7a88",
    shade: "#52505f",
    light: "#a7a4b5",
    win: "#d8d4e0",
    base: "#d4cdbf",
  },
  campus: {
    main: "#2b3b75",
    shade: "#141b3d",
    light: "#4e67b8",
    win: "#ffd780",
    base: "#f08c4b",
  },
};

export function PixelLandmarkSprite({
  short,
  status,
  className = "h-14 w-16 lg:h-16 lg:w-20",
}: {
  short: string;
  status: "done" | "active" | "locked";
  className?: string;
}) {
  const c = TONES[status];
  return (
    <svg
      viewBox="0 0 20 16"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Alas tanah pixel */}
      <rect x="2" y="14" width="16" height="1" fill={c.base} />
      <rect x="4" y="15" width="12" height="1" fill={c.shade} opacity="0.25" />

      {short === "PU" && (
        /* Gerbang Kompas Pixel */
        <g>
          <rect x="4" y="6" width="12" height="2" fill={c.light} />
          <rect x="6" y="4" width="8" height="2" fill={c.main} />
          <rect x="8" y="2" width="4" height="2" fill={c.light} />
          <rect x="9" y="1" width="2" height="1" fill={c.win} />
          <rect x="4" y="8" width="3" height="6" fill={c.main} />
          <rect x="13" y="8" width="3" height="6" fill={c.shade} />
          <rect x="7" y="8" width="6" height="2" fill={c.shade} />
          <rect x="8" y="10" width="4" height="4" fill={c.win} />
        </g>
      )}

      {short === "PBM" && (
        /* Menara Pustaka Pixel */
        <g>
          <rect x="9" y="1" width="2" height="1" fill={c.win} />
          <rect x="8" y="2" width="4" height="2" fill={c.light} />
          <rect x="6" y="4" width="8" height="2" fill={c.main} />
          <rect x="6" y="6" width="8" height="8" fill={c.main} />
          <rect x="12" y="6" width="2" height="8" fill={c.shade} />
          <rect x="3" y="9" width="3" height="5" fill={c.shade} />
          <rect x="14" y="9" width="3" height="5" fill={c.shade} />
          <rect x="8" y="8" width="4" height="3" fill={c.win} />
          <rect x="9" y="12" width="2" height="2" fill={c.shade} />
        </g>
      )}

      {short === "PK" && (
        /* Kubah Observatorium Pixel */
        <g>
          <rect x="9" y="1" width="2" height="2" fill={c.win} />
          <rect x="7" y="3" width="6" height="2" fill={c.light} />
          <rect x="5" y="5" width="10" height="3" fill={c.main} />
          <rect x="12" y="5" width="3" height="3" fill={c.shade} />
          <rect x="4" y="8" width="12" height="6" fill={c.main} />
          <rect x="13" y="8" width="3" height="6" fill={c.shade} />
          <rect x="6" y="10" width="2" height="2" fill={c.win} />
          <rect x="10" y="10" width="2" height="2" fill={c.win} />
          <rect x="4" y="8" width="12" height="1" fill={c.light} />
        </g>
      )}

      {short === "PM" && (
        /* Pilar Kembar Cendekia Pixel */
        <g>
          <rect x="4" y="3" width="2" height="2" fill={c.light} />
          <rect x="3" y="5" width="4" height="9" fill={c.main} />
          <rect x="6" y="5" width="1" height="9" fill={c.shade} />
          <rect x="14" y="3" width="2" height="2" fill={c.light} />
          <rect x="13" y="5" width="4" height="9" fill={c.main} />
          <rect x="16" y="5" width="1" height="9" fill={c.shade} />
          <rect x="7" y="8" width="6" height="6" fill={c.shade} />
          <rect x="7" y="7" width="6" height="1" fill={c.light} />
          <rect x="9" y="10" width="2" height="4" fill={c.win} />
        </g>
      )}

      {short === "PPU" && (
        /* Kincir Pengetahuan Pixel */
        <g>
          <rect x="8" y="5" width="4" height="9" fill={c.main} />
          <rect x="11" y="5" width="1" height="9" fill={c.shade} />
          <rect x="7" y="9" width="6" height="5" fill={c.main} />
          <rect x="9" y="11" width="2" height="3" fill={c.win} />
          {/* Baling-baling kincir */}
          <rect x="9" y="4" width="2" height="2" fill={c.win} />
          <rect x="5" y="1" width="3" height="2" fill={c.light} />
          <rect x="12" y="1" width="3" height="2" fill={c.light} />
          <rect x="5" y="7" width="3" height="2" fill={c.shade} />
          <rect x="12" y="7" width="3" height="2" fill={c.shade} />
        </g>
      )}

      {short === "LBI" && (
        /* Jembatan Bahasa Pixel */
        <g>
          <rect x="7" y="3" width="6" height="2" fill={c.light} />
          <rect x="6" y="5" width="8" height="3" fill={c.main} />
          <rect x="3" y="8" width="14" height="6" fill={c.main} />
          <rect x="15" y="8" width="2" height="6" fill={c.shade} />
          <rect x="5" y="11" width="2" height="3" fill={c.win} />
          <rect x="9" y="10" width="2" height="4" fill={c.win} />
          <rect x="13" y="11" width="2" height="3" fill={c.win} />
        </g>
      )}

      {short !== "PU" &&
        short !== "PBM" &&
        short !== "PK" &&
        short !== "PM" &&
        short !== "PPU" &&
        short !== "LBI" && (
          /* Mercusuar Literasi (LBE) Pixel */
          <g>
            <rect x="9" y="1" width="2" height="1" fill={c.light} />
            <rect x="8" y="2" width="4" height="2" fill={c.win} />
            <rect x="7" y="4" width="6" height="1" fill={c.shade} />
            <rect x="8" y="5" width="4" height="9" fill={c.main} />
            <rect x="7" y="10" width="6" height="4" fill={c.main} />
            <rect x="11" y="5" width="1" height="9" fill={c.shade} />
            <rect x="9" y="7" width="2" height="2" fill={c.win} />
          </g>
        )}
    </svg>
  );
}

/** Identifikasi kampus dari id atau nama lengkap. */
export type CampusKey = "ui" | "itb" | "ugm" | "its" | "unair" | "unpad" | "ipb";

export const CAMPUS_LANDMARKS: Record<
  CampusKey,
  { label: string; banner: string; logo: string }
> = {
  ui: {
    label: "Gedung Rektorat UI",
    banner: "/images/campus-ui.jpg",
    logo: "/images/logos/ui.png",
  },
  itb: {
    label: "Aula Barat & Danau ITB",
    banner: "/images/campus-itb.jpg",
    logo: "/images/logos/itb.png",
  },
  ugm: {
    label: "Grha Sabha Pramana UGM",
    banner: "/images/campus-ugm.jpg",
    logo: "/images/logos/ugm.png",
  },
  its: {
    label: "Gedung Rektorat ITS",
    banner: "/images/campus-its.jpg",
    logo: "/images/logos/its.png",
  },
  unair: {
    label: "Gedung Rektorat UNAIR",
    banner: "/images/campus-unair.jpg",
    logo: "/images/logos/unair.png",
  },
  unpad: {
    label: "Gedung Rektorat UNPAD",
    banner: "/images/campus-unpad.jpg",
    logo: "/images/logos/unpad.png",
  },
  ipb: {
    label: "Gedung AHN IPB",
    banner: "/images/campus-ipb.jpg",
    logo: "/images/logos/ipb.png",
  },
};

export function resolveCampusKey(nameOrId?: string | null): CampusKey | null {
  if (!nameOrId) return null;
  const s = nameOrId.toLowerCase();
  if (s === "ui" || s.includes("universitas indonesia")) return "ui";
  if (s === "itb" || s.includes("teknologi bandung")) return "itb";
  if (s === "ugm" || s.includes("gadjah mada")) return "ugm";
  if (s === "its" || s.includes("sepuluh nopember")) return "its";
  if (s === "unair" || s.includes("airlangga")) return "unair";
  if (s === "unpad" || s.includes("padjadjaran")) return "unpad";
  if (s === "ipb" || s.includes("pertanian bogor")) return "ipb";
  return null;
}

export function campusBannerOf(nameOrId?: string | null): string {
  const key = resolveCampusKey(nameOrId);
  return (key && CAMPUS_LANDMARKS[key].banner) || "/images/pixel-banner.jpg";
}

export function campusLogoOf(nameOrId?: string | null): string | null {
  const key = resolveCampusKey(nameOrId);
  return key ? CAMPUS_LANDMARKS[key].logo : null;
}

export function campusLandmarkLabel(nameOrId?: string | null): string {
  const key = resolveCampusKey(nameOrId);
  return key ? CAMPUS_LANDMARKS[key].label : "Kampus Impian";
}

/**
 * Sprite 16-bit Pixel Art (32x24, shape-rendering="crispEdges") untuk gedung ikonik
 * masing-masing dari 7 universitas di Lumina.
 */
export function PixelCampusSprite({
  campus,
  allDone = false,
  className = "h-16 w-20 lg:h-[74px] lg:w-24",
}: {
  campus?: string | null;
  allDone?: boolean;
  className?: string;
}) {
  const key = resolveCampusKey(campus);

  return (
    <svg
      viewBox="0 0 32 24"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* 1. UI: Gedung Rektorat UI (atap limas merah marun bertingkat + pucuk jarum + sayap teras) */}
      {key === "ui" && (
        <g>
          {/* Pepohonan hijau di dasar */}
          <rect x="2" y="19" width="28" height="4" fill="#17565f" />
          <rect x="4" y="18" width="6" height="2" fill="#2b8f96" />
          <rect x="22" y="18" width="6" height="2" fill="#2b8f96" />
          {/* Jarum puncak & atap piramida merah-marun */}
          <rect x="15" y="1" width="2" height="2" fill="#ffd780" />
          <rect x="13" y="3" width="6" height="2" fill="#8b2c2c" />
          <rect x="10" y="5" width="12" height="3" fill="#722222" />
          {/* Leher putih + lambang Makara emas */}
          <rect x="11" y="8" width="10" height="3" fill="#f4efe5" />
          <rect x="15" y="8" width="2" height="2" fill="#f5b841" />
          {/* Dua sayap bertingkat dengan atap merah marun berlapis */}
          <rect x="5" y="10" width="9" height="2" fill="#8b2c2c" />
          <rect x="18" y="10" width="9" height="2" fill="#8b2c2c" />
          <rect x="6" y="12" width="20" height="8" fill="#e8dec9" />
          <rect x="15" y="12" width="2" height="8" fill="#141b3d" />
          {/* Lis atap bertingkat & jendela kaca */}
          <rect x="5" y="13" width="9" height="1" fill="#722222" />
          <rect x="18" y="13" width="9" height="1" fill="#722222" />
          <rect x="5" y="16" width="9" height="1" fill="#722222" />
          <rect x="18" y="16" width="9" height="1" fill="#722222" />
          <rect x="7" y="14" width="6" height="2" fill="#1f346b" />
          <rect x="19" y="14" width="6" height="2" fill="#1f346b" />
          <rect x="8" y="14" width="2" height="1" fill="#ffd780" />
          <rect x="21" y="14" width="2" height="1" fill="#ffd780" />
          <rect x="7" y="17" width="6" height="2" fill="#1f346b" />
          <rect x="19" y="17" width="6" height="2" fill="#1f346b" />
        </g>
      )}

      {/* 2. ITB: Gedung Kembar Atap Sunda & Kolam Plaza Widya / Danau Intel */}
      {key === "itb" && (
        <g>
          {/* Plaza & kolam pantul tengah */}
          <rect x="2" y="19" width="28" height="4" fill="#17565f" />
          <rect x="11" y="19" width="10" height="4" fill="#2b8f96" />
          <rect x="13" y="20" width="6" height="2" fill="#5fc9c2" />
          {/* Gedung Barat (kiri) atap runcing khas Sunda */}
          <rect x="4" y="5" width="4" height="2" fill="#a86428" />
          <rect x="3" y="7" width="8" height="3" fill="#8a5320" />
          <rect x="2" y="10" width="10" height="2" fill="#6b3e18" />
          <rect x="3" y="12" width="8" height="7" fill="#f4efe5" />
          <rect x="4" y="13" width="6" height="2" fill="#1f346b" />
          <rect x="5" y="13" width="2" height="1" fill="#ffd780" />
          {/* Gedung Timur (kanan) atap runcing khas Sunda */}
          <rect x="24" y="5" width="4" height="2" fill="#a86428" />
          <rect x="21" y="7" width="8" height="3" fill="#8a5320" />
          <rect x="20" y="10" width="10" height="2" fill="#6b3e18" />
          <rect x="21" y="12" width="8" height="7" fill="#f4efe5" />
          <rect x="22" y="13" width="6" height="2" fill="#1f346b" />
          <rect x="25" y="13" width="2" height="1" fill="#ffd780" />
          {/* Pepohonan cemara di tengah belakang */}
          <rect x="14" y="11" width="4" height="7" fill="#17565f" />
          <rect x="15" y="9" width="2" height="3" fill="#2b8f96" />
        </g>
      )}

      {/* 3. UGM: Grha Sabha Pramana (atap Joglo terakota + teritisan lebar + tangga monumental) */}
      {key === "ugm" && (
        <g>
          {/* Tangga monumental putih & tengah merah bata */}
          <rect x="2" y="17" width="28" height="6" fill="#e8dec9" />
          <rect x="2" y="19" width="28" height="1" fill="#cbb992" />
          <rect x="2" y="21" width="28" height="1" fill="#cbb992" />
          <rect x="12" y="17" width="8" height="6" fill="#9c422c" />
          {/* Papan nama granit hitam GSP */}
          <rect x="10" y="15" width="12" height="2" fill="#141b3d" />
          <rect x="12" y="15" width="8" height="1" fill="#ffd780" opacity="0.8" />
          {/* Atap Joglo bertingkat khas GSP */}
          <rect x="13" y="3" width="6" height="3" fill="#8b3a2b" />
          <rect x="10" y="6" width="12" height="2" fill="#a84832" />
          <rect x="7" y="8" width="18" height="2" fill="#8b3a2b" />
          <rect x="2" y="10" width="28" height="2" fill="#6b2b20" />
          {/* Kolom & serambi */}
          <rect x="5" y="12" width="22" height="3" fill="#d8c9a3" />
          <rect x="10" y="12" width="12" height="3" fill="#1f346b" />
          <rect x="14" y="13" width="4" height="2" fill="#ffd780" />
        </g>
      )}

      {/* 4. ITS: Gedung Rektorat ITS (fasad putih simetris + atap limasan bata + kolam pantul) */}
      {key === "its" && (
        <g>
          {/* Kolam pantul zamrud di depan Rektorat */}
          <rect x="2" y="18" width="28" height="5" fill="#1f7a82" />
          <rect x="8" y="19" width="16" height="3" fill="#5fc9c2" opacity="0.45" />
          <rect x="2" y="17" width="28" height="1" fill="#c96b4b" />
          {/* Atap limasan terakota */}
          <rect x="12" y="3" width="8" height="2" fill="#c95b36" />
          <rect x="9" y="5" width="14" height="2" fill="#a84424" />
          {/* Fasad putih 3 lantai simetris */}
          <rect x="5" y="7" width="22" height="10" fill="#f4efe5" />
          <rect x="12" y="7" width="8" height="10" fill="#ffffff" />
          {/* Logo biru ITS & tiang bendera */}
          <rect x="15" y="8" width="2" height="2" fill="#1f3f9a" />
          <rect x="15" y="10" width="2" height="1" fill="#f5b841" />
          {/* Jendela simetris */}
          <rect x="6" y="11" width="5" height="2" fill="#2b3b75" />
          <rect x="21" y="11" width="5" height="2" fill="#2b3b75" />
          <rect x="13" y="12" width="6" height="5" fill="#141b3d" />
          <rect x="14" y="13" width="4" height="2" fill="#ffd780" />
          {/* Pohon hijau kiri kanan */}
          <rect x="2" y="10" width="3" height="7" fill="#17565f" />
          <rect x="27" y="10" width="3" height="7" fill="#17565f" />
        </g>
      )}

      {/* 5. UNAIR: Menara Rektorat UNAIR (bingkai lengkung kuning-emas asimetris + menara kaca biru) */}
      {key === "unair" && (
        <g>
          <rect x="3" y="21" width="26" height="2" fill="#2b8f96" opacity="0.45" />
          {/* Menara kaca biru di tengah */}
          <rect x="12" y="9" width="10" height="12" fill="#2b7cb8" />
          <rect x="13" y="10" width="8" height="1" fill="#74c0f0" />
          <rect x="13" y="13" width="8" height="1" fill="#74c0f0" />
          <rect x="13" y="16" width="8" height="1" fill="#74c0f0" />
          <rect x="13" y="19" width="8" height="1" fill="#ffd780" opacity="0.8" />
          {/* Bingkai lengkung kuning-emas ikonik UNAIR */}
          <rect x="9" y="2" width="4" height="19" fill="#f5b841" />
          <rect x="13" y="3" width="4" height="2" fill="#f5b841" />
          <rect x="16" y="5" width="4" height="2" fill="#f5b841" />
          <rect x="19" y="7" width="4" height="2" fill="#e09b2d" />
          <rect x="21" y="9" width="3" height="12" fill="#e09b2d" />
          {/* Logo biru UNAIR di puncak kiri */}
          <rect x="10" y="5" width="2" height="2" fill="#1f3f9a" />
          {/* Podium depan */}
          <rect x="6" y="18" width="7" height="3" fill="#d8c9a3" />
        </g>
      )}

      {/* 6. UNPAD: Gedung Rektorat UNPAD (silinder krem lebar + gerbang segitiga A-frame + kolam) */}
      {key === "unpad" && (
        <g>
          {/* Kolam pantul bundar di depan */}
          <rect x="3" y="19" width="26" height="4" fill="#1f7a82" />
          <rect x="11" y="20" width="10" height="2" fill="#e8dec9" opacity="0.55" />
          {/* Badan silinder krem-pasir lebar */}
          <rect x="3" y="8" width="26" height="10" fill="#dfc48c" />
          <rect x="5" y="7" width="22" height="1" fill="#f5b841" />
          {/* Garis vertikal batu krem */}
          <rect x="6" y="8" width="2" height="10" fill="#efe2c4" opacity="0.5" />
          <rect x="24" y="8" width="2" height="10" fill="#efe2c4" opacity="0.5" />
          {/* Gerbang segitiga A-frame ikonik di tengah */}
          <rect x="15" y="8" width="2" height="2" fill="#141b3d" />
          <rect x="13" y="10" width="6" height="2" fill="#141b3d" />
          <rect x="11" y="12" width="10" height="2" fill="#141b3d" />
          <rect x="9" y="14" width="14" height="4" fill="#1f346b" />
          {/* Segitiga putih dalam & logo emas UNPAD */}
          <rect x="14" y="10" width="4" height="3" fill="#f4efe5" />
          <rect x="15" y="11" width="2" height="2" fill="#f5b841" />
          <rect x="12" y="15" width="8" height="2" fill="#ffd780" />
        </g>
      )}

      {/* 7. IPB: Gedung AHN IPB (atap piramida terakota besar + teras putih bertingkat + menara jam) */}
      {key === "ipb" && (
        <g>
          {/* Lapangan hijau & plaza bata */}
          <rect x="2" y="19" width="28" height="4" fill="#1f7a58" />
          <rect x="11" y="19" width="10" height="2" fill="#c95b36" />
          {/* Pepohonan rimbun Dramaga */}
          <rect x="2" y="14" width="5" height="6" fill="#17565f" />
          <rect x="25" y="14" width="5" height="6" fill="#17565f" />
          {/* Atap piramida bata merah besar */}
          <rect x="15" y="2" width="2" height="2" fill="#c95b36" />
          <rect x="12" y="4" width="8" height="2" fill="#b84e2e" />
          <rect x="9" y="6" width="14" height="2" fill="#a84424" />
          <rect x="6" y="8" width="20" height="2" fill="#8b341c" />
          {/* Balkon bertingkat putih */}
          <rect x="6" y="10" width="20" height="8" fill="#f4efe5" />
          <rect x="7" y="12" width="18" height="1" fill="#2b3b75" />
          <rect x="7" y="15" width="18" height="1" fill="#2b3b75" />
          {/* Menara jam terakota di tengah depan */}
          <rect x="14" y="10" width="4" height="9" fill="#9c422c" />
          <rect x="15" y="11" width="2" height="2" fill="#ffd780" />
          <rect x="13" y="14" width="6" height="5" fill="#8b341c" />
          <rect x="15" y="16" width="2" height="3" fill="#141b3d" />
        </g>
      )}

      {/* Fallback: Kastil Akademi default jika belum pilih kampus */}
      {!key && (
        <g>
          <rect x="4" y="21" width="24" height="2" fill={allDone ? "#2b8f96" : "#f08c4b"} opacity="0.6" />
          <rect x="6" y="8" width="5" height="13" fill="#2b3b75" />
          <rect x="21" y="8" width="5" height="13" fill="#2b3b75" />
          <rect x="11" y="5" width="10" height="16" fill="#3a4e96" />
          <rect x="14" y="2" width="4" height="3" fill="#ffd780" />
          <rect x="14" y="13" width="4" height="8" fill="#141b3d" />
          <rect x="15" y="8" width="2" height="3" fill="#ffd780" />
        </g>
      )}
    </svg>
  );
}

/** Sprite pixel-art 24x18 untuk Gerbang Boss Tryout UTBK di tengah Peta Wilayah. */
export function PixelBossSprite({
  defeated = false,
  className = "h-12 w-16",
}: {
  defeated?: boolean;
  className?: string;
}) {
  const main = defeated ? "#2b8f96" : "#9f2b36";
  const dark = defeated ? "#17565f" : "#681922";
  const glow = "#ffd780";
  const blade = "#e8eef8";

  return (
    <svg
      viewBox="0 0 24 18"
      shapeRendering="crispEdges"
      className={className}
      aria-hidden="true"
    >
      {/* Alas gerbang */}
      <rect x="3" y="16" width="18" height="2" fill={dark} opacity="0.45" />
      {/* Pedang silang di belakang perisai */}
      <rect x="4" y="3" width="2" height="2" fill={blade} />
      <rect x="6" y="5" width="2" height="2" fill={blade} />
      <rect x="18" y="3" width="2" height="2" fill={blade} />
      <rect x="16" y="5" width="2" height="2" fill={blade} />
      <rect x="5" y="13" width="2" height="2" fill={glow} />
      <rect x="17" y="13" width="2" height="2" fill={glow} />
      {/* Mahkota Boss di atas */}
      <rect x="8" y="1" width="2" height="2" fill={glow} />
      <rect x="11" y="0" width="2" height="3" fill={glow} />
      <rect x="14" y="1" width="2" height="2" fill={glow} />
      <rect x="8" y="3" width="8" height="2" fill="#f5b841" />
      {/* Gerbang / Perisai Boss */}
      <rect x="6" y="5" width="12" height="9" fill={main} />
      <rect x="8" y="14" width="8" height="2" fill={dark} />
      <rect x="6" y="5" width="12" height="1" fill={glow} />
      <rect x="6" y="5" width="1" height="9" fill={dark} />
      <rect x="17" y="5" width="1" height="9" fill={dark} />
      {/* Inti kristal / lencana emas */}
      <rect x="10" y="7" width="4" height="5" fill="#141b3d" />
      <rect x="11" y="8" width="2" height="3" fill={glow} />
    </svg>
  );
}

/** Alias lama tetap diekspor agar Landing Page / AppShots tidak patah. */
export function PixelCastleSprite({
  allDone,
  className = "h-16 w-20 lg:h-[72px] lg:w-24",
}: {
  allDone: boolean;
  className?: string;
}) {
  return <PixelCampusSprite campus="itb" allDone={allDone} className={className} />;
}
