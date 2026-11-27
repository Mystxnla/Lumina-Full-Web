import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { ROUTES } from "@/config";
import { api, setUnauthorizedHandler } from "../api";
import type { SessionStatus, User } from "../types";

type AuthState = {
  status: SessionStatus;
  user: User | null;
  /** Rute sesuai progres (FR-1.2). */
  nextRoute: string;
  /** Pesan untuk layar Masuk, misalnya saat sesi habis. */
  notice: string | null;
  login: (email: string, password: string) => Promise<string>;
  adminLogin: (email: string, password: string) => Promise<string>;
  register: (name: string, email: string, password: string) => Promise<string>;
  logout: () => Promise<void>;
  /** Ambil ulang /api/auth/me setelah progres berubah (misalnya setelah pilih kampus). */
  refresh: () => Promise<void>;
  setUser: (user: User, nextRoute: string) => void;
  clearNotice: () => void;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SessionStatus>("checking");
  const [user, setUserState] = useState<User | null>(null);
  const [nextRoute, setNextRoute] = useState<string>(ROUTES.continueDefault);
  const [notice, setNotice] = useState<string | null>(null);

  const setUser = useCallback((u: User, route: string) => {
    setUserState(u);
    setNextRoute(route);
    setStatus("authenticated");
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await api.me();
      setUser(res.user, res.nextRoute);
    } catch {
      setUserState(null);
      setStatus("unauthenticated");
    }
  }, [setUser]);

  // FR-1.3: cek session saat aplikasi dibuka.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setUnauthorizedHandler((message) => {
      setUserState(null);
      setStatus("unauthenticated");
      setNotice(message);
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api.login(email, password);
      setNotice(null);
      setUser(res.user, res.nextRoute);
      return res.nextRoute;
    },
    [setUser],
  );

  const adminLogin = useCallback(
    async (email: string, password: string) => {
      const res = await api.adminLogin(email, password);
      setNotice(null);
      setUser(res.user, res.nextRoute);
      return res.nextRoute;
    },
    [setUser],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api.register(name, email, password);
      setNotice(null);
      setUser(res.user, res.nextRoute);
      return res.nextRoute;
    },
    [setUser],
  );

  const logout = useCallback(async () => {
    await api.logout().catch(() => {});
    setUserState(null);
    setStatus("unauthenticated");
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      nextRoute,
      notice,
      login,
      adminLogin,
      register,
      logout,
      refresh,
      setUser,
      clearNotice: () => setNotice(null),
    }),
    [status, user, nextRoute, notice, login, adminLogin, register, logout, refresh, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth harus dipakai di dalam AuthProvider");
  return ctx;
}
