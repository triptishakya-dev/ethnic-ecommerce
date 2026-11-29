/**
 * Tiny localStorage-backed external store for use with `useSyncExternalStore`.
 * Server snapshot is always `initial`, so SSR and first client render match;
 * React then re-renders with the stored value after hydration.
 */
export interface PersistentStore<T> {
  subscribe: (listener: () => void) => () => void;
  getSnapshot: () => T;
  getServerSnapshot: () => T;
  set: (next: T) => void;
}

export function createPersistentStore<T>(key: string, initial: T): PersistentStore<T> {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = initial;
  // Fallback when localStorage is unavailable (private mode, blocked storage).
  let memoryRaw: string | null = null;

  function readRaw(): string | null {
    try {
      return window.localStorage.getItem(key) ?? memoryRaw;
    } catch {
      return memoryRaw;
    }
  }

  function getSnapshot(): T {
    if (typeof window === "undefined") return initial;
    const raw = readRaw();
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      cachedValue = raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      cachedValue = initial;
    }
    return cachedValue;
  }

  function notify() {
    listeners.forEach((l) => l());
  }

  return {
    subscribe(listener) {
      listeners.add(listener);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key || e.key === null) listener();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", onStorage);
      };
    },
    getSnapshot,
    getServerSnapshot: () => initial,
    set(next) {
      const raw = JSON.stringify(next);
      memoryRaw = raw;
      try {
        window.localStorage.setItem(key, raw);
      } catch {
        /* storage unavailable — memory fallback is already set */
      }
      notify();
    },
  };
}
