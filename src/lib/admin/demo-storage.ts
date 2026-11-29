import { createPersistentStore, type PersistentStore } from "@/lib/persistent-store";

/**
 * Browser-only "database" for the admin demo. Collections are seeded from static data and
 * persisted to localStorage so CRUD survives reloads. Nothing is sent anywhere.
 */
export interface DemoCollection<T extends { id: string }> {
  name: string;
  seed: T[];
  store: PersistentStore<T[]>;
  reset: () => void;
}

export interface DemoValue<T> {
  name: string;
  seed: T;
  store: PersistentStore<T>;
  reset: () => void;
}

const resetters: Array<() => void> = [];
const KEY_PREFIX = "amagi.admin.data.";
const VERSION = "v1";

export function createDemoCollection<T extends { id: string }>(name: string, seed: T[]): DemoCollection<T> {
  const store = createPersistentStore<T[]>(`${KEY_PREFIX}${name}.${VERSION}`, seed);
  const reset = () => store.set(seed);
  resetters.push(reset);
  return { name, seed, store, reset };
}

export function createDemoValue<T>(name: string, seed: T): DemoValue<T> {
  const store = createPersistentStore<T>(`${KEY_PREFIX}${name}.${VERSION}`, seed);
  const reset = () => store.set(seed);
  resetters.push(reset);
  return { name, seed, store, reset };
}

/** Restores every demo collection and value to its seed data. */
export function resetAllDemoData() {
  resetters.forEach((r) => r());
}

/** Next sequential id like "PRD-1021", based on the highest numeric suffix in the list. */
export function nextId(prefix: string, items: { id: string }[], start = 1000): string {
  const max = items.reduce((m, i) => {
    const n = Number(i.id.replace(/\D/g, ""));
    return Number.isFinite(n) && n > m ? n : m;
  }, start);
  return `${prefix}-${max + 1}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
