import { ROUTES } from "@/config";
import { useAuth } from "@/app/auth/AuthProvider";
import { appHref } from "@/app/hooks";

type Session = { loggedIn: false } | { loggedIn: true; continueHref: string };

/** Status login untuk landing page, diambil dari AuthProvider aplikasi (cek /api/auth/me). */
export function useSession(): Session {
  const { status, nextRoute } = useAuth();
  if (status === "authenticated") return { loggedIn: true, continueHref: appHref(nextRoute) };
  return { loggedIn: false };
}

export const loginHref = () => appHref(ROUTES.login);
export const registerHref = () => appHref(ROUTES.register);
