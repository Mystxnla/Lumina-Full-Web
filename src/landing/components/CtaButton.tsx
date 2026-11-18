import { Button, IconArrow } from "@/lumina-ui";
import { loginHref, registerHref, useSession } from "@/landing/session";

/** Tombol navbar: Masuk dan Daftar, atau "Lanjutkan belajar" jika session aktif. */
export function AuthButtons({ compact }: { compact?: boolean }) {
  const session = useSession();
  if (session.loggedIn) {
    return (
      <Button href={session.continueHref} size="sm">
        Lanjutkan belajar
      </Button>
    );
  }
  return (
    <>
      <Button
        href={loginHref()}
        size="sm"
        icon="none"
        variant="ghost-light"
        className={compact ? "max-sm:hidden" : ""}
      >
        Masuk
      </Button>
      <Button href={registerHref()} size="sm">
        Daftar
      </Button>
    </>
  );
}

/** Tombol utama di hero dan bagian penutup. */
export function StartButton() {
  const session = useSession();
  return (
    <Button
      href={session.loggedIn ? session.continueHref : registerHref()}
      className="max-sm:pr-5 max-sm:text-base"
    >
      {session.loggedIn ? "Lanjutkan belajar" : "Mulai petualanganmu"}
      <IconArrow className="size-5 transition group-hover:translate-x-0.5" />
    </Button>
  );
}
