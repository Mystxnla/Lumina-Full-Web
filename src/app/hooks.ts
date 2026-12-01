import { useCallback, useEffect, useRef, useState } from "react";
import {
  DEFAULT_STALE_MS,
  fetchWithCache,
  getCached,
  isFresh,
  setCached,
  subscribeCache,
} from "./api/cache";

export type UseApiOptions = {
  /** Kunci cache SWR di memori. Jika diisi, pindah halaman menampilkan data instan dari cache. */
  cacheKey?: string | null;
  /** Durasi data dianggap segar sebelum revalidasi sunyi di latar belakang (default 60 detik). */
  staleTimeMs?: number;
};

/** Memanggil API saat layar dibuka, dengan dukungan SWR cache, loading, error, dan coba lagi. */
export function useApi<T>(
  fn: () => Promise<T>,
  deps: unknown[] = [],
  options?: UseApiOptions,
) {
  const cacheKey = options?.cacheKey ?? null;
  const staleTimeMs = options?.staleTimeMs ?? DEFAULT_STALE_MS;

  const initialEntry = cacheKey ? getCached<T>(cacheKey) : null;
  const [data, setDataState] = useState<T | null>(initialEntry ? initialEntry.data : null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(!initialEntry);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const keyRef = useRef(cacheKey);
  keyRef.current = cacheKey;

  const setData = useCallback<React.Dispatch<React.SetStateAction<T | null>>>((updater) => {
    setDataState((prev) => {
      const next = typeof updater === "function" ? (updater as (p: T | null) => T | null)(prev) : updater;
      if (keyRef.current && next !== null) {
        setCached(keyRef.current, next);
      }
      return next;
    });
  }, []);

  const load = useCallback(async (opts?: { force?: boolean; silent?: boolean }) => {
    const key = keyRef.current;
    const silent = opts?.silent ?? false;
    if (!silent) {
      setLoading(true);
      setError(null);
    }
    try {
      const result = key
        ? await fetchWithCache(key, () => fnRef.current())
        : await fnRef.current();
      setDataState(result);
      setError(null);
    } catch (e) {
      if (!silent) {
        setError(e instanceof Error ? e.message : "Terjadi kesalahan.");
      }
    } finally {
      if (!silent) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!cacheKey) {
      void load();
      return;
    }

    const cached = getCached<T>(cacheKey);
    if (cached) {
      setDataState(cached.data);
      setError(null);
      setLoading(false);
      if (!isFresh(cached, staleTimeMs)) {
        void load({ silent: true });
      }
    } else {
      void load();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, cacheKey]);

  useEffect(() => {
    if (!cacheKey) return;
    return subscribeCache(cacheKey, () => {
      const latest = getCached<T>(cacheKey);
      if (latest) {
        setDataState(latest.data);
      }
    });
  }, [cacheKey]);

  const reload = useCallback(() => load({ force: true, silent: false }), [load]);

  return { data, error, loading, reload, setData };
}

/** Alamat absolut yang tetap benar jika situs di-deploy di sub-path. */
export function appHref(path: string) {
  return `${import.meta.env.BASE_URL.replace(/\/$/, "")}${path}`;
}

/** Gagal dengan pesan yang jelas jika respons melewati batas waktu. */
export function withTimeout<T>(p: Promise<T>, ms: number, message: string) {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);
}
