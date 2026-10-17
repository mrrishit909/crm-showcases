/**
 * A tiny sequence merge (RGA style) used ONLY by the in-page illustration. The real application uses Yjs.
 * Each character has a unique id (Lamport time + author) and remembers which character it was typed after, so two
 * people typing at once land in the same order on both replicas, and a character delivered twice is applied once.
 */
export type Author = 'O' | 'M';
export interface Ts { t: number; a: string }
export interface Ch { id: string; ts: Ts; after: string | null; ch: string; by: string }
export interface Replica { chars: Ch[]; clock: number }

const idOf = (ts: Ts) => `${ts.t}.${ts.a}`;
const greater = (x: Ts, y: Ts) => x.t > y.t || (x.t === y.t && x.a > y.a);

/** Integrate one character. Returns the same replica when the id is already known (duplicate delivery is ignored). */
export function integrate(r: Replica, c: Ch): Replica {
  if (r.chars.some((x) => x.id === c.id)) return r;
  const anchor = c.after === null ? -1 : r.chars.findIndex((x) => x.id === c.after);
  let i = anchor + 1;
  while (i < r.chars.length && greater(r.chars[i].ts, c.ts)) i++;
  const chars = [...r.chars.slice(0, i), c, ...r.chars.slice(i)];
  return { chars, clock: Math.max(r.clock, c.ts.t) };
}

/** Type one character after `after` (null = start of the text) as `by`. */
export function typeChar(r: Replica, after: string | null, ch: string, by: Author): { next: Replica; op: Ch } {
  const ts: Ts = { t: r.clock + 1, a: by };
  const op: Ch = { id: idOf(ts), ts, after, ch, by };
  return { next: integrate(r, op), op };
}

export const textOf = (r: Replica) => r.chars.map((c) => c.ch).join('');

export const SEED = 'Kickoff notes';
/** Both replicas start from the same saved text, typed once by the "server" (author S). */
export function seedReplica(): Replica {
  let r: Replica = { chars: [], clock: 0 };
  let after: string | null = null;
  for (const ch of SEED) {
    const ts: Ts = { t: r.clock + 1, a: 'S' };
    const op: Ch = { id: idOf(ts), ts, after, ch, by: 'S' };
    r = integrate(r, op);
    after = op.id;
  }
  return r;
}
