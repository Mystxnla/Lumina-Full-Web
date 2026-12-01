import type { CSSProperties } from "react";
import { FourStar } from "@/lumina-ui";
import { useNavigate } from "react-router";
import { APP_NAME, ROUTES } from "@/config";
import PillNav from "./ui/PillNav";

export const NAV_LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#tentang", label: "Tentang" },
  { href: "#faq", label: "FAQ" },
];

const NAVY_PILL_STYLE = {
  "--pn-tile": "linear-gradient(180deg, #1b2859 0%, #111a3e 100%)",
  "--pn-tile-rim":
    "inset 0 0 0 1px rgba(148, 195, 242, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 10px -4px rgba(0, 0, 0, 0.65)",
  "--pn-edge": "rgba(148, 195, 242, 0.16)",
  "--pn-rim": "rgba(255, 255, 255, 0.1)",
} as CSSProperties;

export function Logo({ className = "", dark }: { className?: string; dark?: boolean }) {
  return (
    <span className={`flex items-center gap-2 ${className}`}>
      <FourStar size={18} className="text-gold" />
      <span
        className={`text-sm font-semibold tracking-[0.18em] uppercase ${
          dark ? "text-slate" : "text-white"
        }`}
      >
        {APP_NAME}
      </span>
    </span>
  );
}

export function Navbar() {
  const navigate = useNavigate();

  const authItems = [
    { label: "Masuk", href: ROUTES.login },
    { label: "Mulai Gratis", href: ROUTES.register },
  ];

  return (
    <header className="fixed inset-x-0 top-4 z-50 px-5">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3">
        <div className="flex flex-1 justify-start">
          <PillNav
            logo={<FourStar size={20} className="text-gold" />}
            logoAlt={`${APP_NAME}, ke atas halaman`}
            logoHref="#"
            items={NAV_LINKS}
            itemStyle="pill"
            hoverEffect="fill"
            indicator="dot"
            layout="split"
            surface="glass"
            size="md"
            barColor="rgba(13, 21, 52, 0.84)"
            highlightColor="#ffd780"
            highlightTextColor="#111834"
            textColor="#f4efe5"
            style={NAVY_PILL_STYLE}
            ariaLabel="Navigasi utama"
          />
        </div>

        <div className="shrink-0">
          <PillNav
            items={authItems}
            itemStyle="pill"
            hoverEffect="fill"
            indicator="none"
            layout="joined"
            surface="glass"
            size="md"
            collapse="never"
            barColor="rgba(13, 21, 52, 0.84)"
            highlightColor="#ffd780"
            highlightTextColor="#111834"
            textColor="#f4efe5"
            style={NAVY_PILL_STYLE}
            ariaLabel="Akun"
            onItemClick={(item: { href?: string }, _index: number, event: MouseEvent) => {
              if (item.href && item.href.startsWith("/")) {
                event.preventDefault();
                navigate(item.href);
              }
            }}
          />
        </div>
      </div>
    </header>
  );
}
