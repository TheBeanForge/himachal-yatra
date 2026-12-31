// Page content is kept in memory so pages are fast. Every save in the admin clears it, and so does a restart.
// If the database is unreachable, the last good copy is used, so the website stays up.
type Entry = { value?: unknown; until: number; gen: number; loading?: Promise<unknown> };
const g = globalThis as unknown as { hsCache?: { map: Map<string, Entry>; gen: number } };
const c = (g.hsCache ??= { map: new Map(), gen: 0 });
const TTL = 60_000;

export function cached<A extends (string | number)[], T>(name: string, fn: (...a: A) => Promise<T>) {
  return async (...a: A): Promise<T> => {
    const key = JSON.stringify([name, ...a]);
    const e = c.map.get(key);
    if (e && e.gen === c.gen) {
      if (e.loading) return e.loading as Promise<T>;
      if (e.until > Date.now()) return e.value as T;
    }
    const had = e && 'value' in e;
    const next: Entry = { until: 0, gen: c.gen, ...(had ? { value: e.value } : {}) };
    next.loading = fn(...a)
      .then(
        v => {
          next.value = v;
          next.until = Date.now() + TTL;
          return v;
        },
        err => {
          if (!had) {
            if (c.map.get(key) === next) c.map.delete(key);
            throw err;
          }
          console.error('Using saved copy of', name, err?.code ?? err);
          next.until = Date.now() + 5_000;
          return e.value;
        },
      )
      .finally(() => {
        next.loading = undefined;
      });
    if (c.map.size > 500) c.map.clear();
    c.map.set(key, next);
    return next.loading as Promise<T>;
  };
}

export const clearContent = () => {
  c.gen++;
};
