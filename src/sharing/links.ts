// A link holds only: what to play, which names set, and the score to beat.
// No personal data, and nothing about who sent it.
import { NAME_SETS } from '../meta/names.ts';

export type LinkKind = 'revenge' | 'help';

export interface GameLink {
  kind: LinkKind;
  /** A level number, or a day number for a daily challenge. */
  play: { type: 'level'; id: number } | { type: 'daily'; day: number };
  names: number;
  /** Shots the sender needed. Only in revenge links. */
  score?: number;
}

export function encodeLink(base: string, link: GameLink): string {
  const q = new URLSearchParams();
  if (link.play.type === 'level') q.set('l', String(link.play.id));
  else q.set('d', String(link.play.day));
  q.set('n', String(link.names));
  if (link.kind === 'revenge' && link.score !== undefined) q.set('s', String(link.score));
  if (link.kind === 'help') q.set('h', '1');
  return `${base}?${q}`;
}

/** Returns null for anything broken or made up, so a bad link is harmless. */
export function decodeLink(search: string, lastLevel: number): GameLink | null {
  const q = new URLSearchParams(search);
  const int = (key: string, min: number, max: number): number | null => {
    const raw = q.get(key);
    if (raw === null || !/^\d{1,6}$/.test(raw)) return null;
    const n = Number(raw);
    return n >= min && n <= max ? n : null;
  };
  const level = int('l', 1, lastLevel);
  const day = int('d', 1, 99999);
  const names = int('n', 0, NAME_SETS - 1);
  if (names === null) return null;
  const play: GameLink['play'] | null = level !== null ? { type: 'level', id: level }
    : day !== null ? { type: 'daily', day } : null;
  if (!play) return null;
  if (q.get('h') === '1') return { kind: 'help', play, names };
  const score = int('s', 1, 99);
  return score === null ? null : { kind: 'revenge', play, names, score };
}
