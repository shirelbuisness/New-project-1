// Anonymous events, stored on this device only. Nothing is sent anywhere.
// To add a real service later, change `record` here and nowhere else.
export type EventName =
  | 'session_start' | 'level_start' | 'level_win' | 'level_fail' | 'level_retry'
  | 'level_quit' | 'share_tapped' | 'link_opened';

const KEY = 'carrom-faces-events';
const MAX_EVENTS = 400;

export interface StoredEvent { name: EventName; at: number; level?: string; detail?: string }

export function record(name: EventName, level?: string, detail?: string): void {
  try {
    const events = readEvents();
    events.push({ name, at: Date.now(), level, detail });
    localStorage.setItem(KEY, JSON.stringify(events.slice(-MAX_EVENTS)));
  } catch { /* storage blocked: skip */ }
}

export function readEvents(): StoredEvent[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
