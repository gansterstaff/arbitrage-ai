// Generic localStorage-backed observable store (browser-safe; SSR returns the fallback).
export function createLocalStore<T>(key: string, fallback: () => T) {
  const server = fallback();
  let cache: T | undefined;
  const subs = new Set<() => void>();
  const read = (): T => {
    if (cache !== undefined) return cache;
    if (typeof window === "undefined") return server;
    try {
      const raw = window.localStorage.getItem(key);
      cache = raw ? (JSON.parse(raw) as T) : server;
    } catch {
      cache = server;
    }
    return cache;
  };
  return {
    getSnapshot: read,
    getServerSnapshot: () => server,
    subscribe(cb: () => void) {
      subs.add(cb);
      return () => {
        subs.delete(cb);
      };
    },
    write(v: T) {
      cache = v;
      try {
        window.localStorage.setItem(key, JSON.stringify(v));
      } catch {
        /* quota */
      }
      subs.forEach((s) => s());
    },
    clear() {
      cache = server;
      try {
        window.localStorage.removeItem(key);
      } catch {
        /* ignore */
      }
      subs.forEach((s) => s());
    },
  };
}
