type CacheEntry<T = unknown> = {
  data: T;
  updatedAt: number;
};

const store = new Map<string, CacheEntry>();
const inflight = new Map<string, Promise<unknown>>();
const listeners = new Map<string, Set<() => void>>();

export const DEFAULT_STALE_MS = 60_000; // 1 menit fresh sebelum background revalidate
export const DEFAULT_MAX_AGE_MS = 10 * 60_000; // 10 menit maksimum di memori

function notify(key: string) {
  const subs = listeners.get(key);
  if (!subs) return;
  for (const fn of subs) fn();
}

export function subscribeCache(key: string, fn: () => void) {
  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(fn);
  return () => {
    set?.delete(fn);
    if (set?.size === 0) listeners.delete(key);
  };
}

export function getCached<T>(key: string, maxAgeMs = DEFAULT_MAX_AGE_MS): CacheEntry<T> | null {
  const entry = store.get(key) as CacheEntry<T> | undefined;
  if (!entry) return null;
  if (Date.now() - entry.updatedAt > maxAgeMs) {
    store.delete(key);
    return null;
  }
  return entry;
}

export function isFresh(entry: CacheEntry | null, staleTimeMs = DEFAULT_STALE_MS): boolean {
  if (!entry) return false;
  return Date.now() - entry.updatedAt < staleTimeMs;
}

export function setCached<T>(key: string, data: T) {
  store.set(key, { data, updatedAt: Date.now() });
  notify(key);
}

/**
 * Fetch dengan deduplikasi request yang sedang berjalan (in-flight)
 * dan penyimpanan hasil ke cache memori.
 */
export function fetchWithCache<T>(key: string, fetcher: () => Promise<T>): Promise<T> {
  const existing = inflight.get(key) as Promise<T> | undefined;
  if (existing) return existing;

  const p = fetcher()
    .then((data) => {
      setCached(key, data);
      return data;
    })
    .finally(() => {
      if (inflight.get(key) === p) inflight.delete(key);
    });

  inflight.set(key, p);
  return p;
}

/** Prefetch sunyi di latar belakang (hanya jika belum ada data fresh di cache). */
export function prefetchCache<T>(
  key: string,
  fetcher: () => Promise<T>,
  staleTimeMs = DEFAULT_STALE_MS,
) {
  const cached = getCached<T>(key);
  if (isFresh(cached, staleTimeMs) || inflight.has(key)) return;
  void fetchWithCache(key, fetcher).catch(() => {
    /* abaikan error prefetch */
  });
}

/** Hapus entri cache berdasarkan prefix key (mis. "chapter:" atau "map"). */
export function invalidateCache(prefixes: string[]) {
  for (const key of Array.from(store.keys())) {
    if (prefixes.some((p) => key === p || key.startsWith(p))) {
      store.delete(key);
    }
  }
}

/** Kosongkan seluruh cache (dipanggil saat login/logout/register/401). */
export function clearCache() {
  store.clear();
  inflight.clear();
}
