// What the friends remember about the player. Saved on this device only.
import { CAST, type Moment } from './cast.ts';

export interface Memory { fell: number; escaped: number }
export type MemoryBook = Record<string, Memory>;

export const recall = (book: MemoryBook, name: string): Memory => book[name] ?? { fell: 0, escaped: 0 };

export function remember(book: MemoryBook, name: string, what: keyof Memory): void {
  if (!CAST[name]) return;
  book[name] = { ...recall(book, name), [what]: recall(book, name)[what] + 1 };
}

const lastSaid = new Map<string, string>();

/** A line for this moment, never the same one twice in a row. */
export function pickLine(name: string, moment: Moment, book: MemoryBook, random: () => number = Math.random): string {
  const friend = CAST[name];
  if (!friend) return '';
  const { fell } = recall(book, name);
  const pool = moment === 'hello' && fell >= 3 && random() < 0.7 ? friend.grudge : friend.lines[moment];
  const fresh = pool.filter((l) => l !== lastSaid.get(name));
  const line = fresh[Math.floor(random() * fresh.length)] ?? pool[0];
  lastSaid.set(name, line);
  return line.replace('{n}', String(fell));
}
