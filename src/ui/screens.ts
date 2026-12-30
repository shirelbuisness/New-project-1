// Every screen outside the canvas: corner buttons, win and fail sheets, map,
// settings and the duel score. Each function only builds what it is told to.
import { adsAvailable } from '../ads/ads.ts';
import { TRICKS_PER_HINT } from '../rules/tricks.ts';
import { WORLDS } from '../levels/worlds.ts';
import { aimScore } from '../meta/aim.ts';
import type { HatName } from '../render/hats.ts';
import { drawRangoli } from '../render/rangoli.ts';
import { CAST } from '../characters/cast.ts';
import { metBy } from '../meta/names.ts';
import { recall, type MemoryBook } from '../characters/memory.ts';
import { FEATURES } from '../features.ts';
import { Character } from '../characters/character.ts';
import { drawDisc } from '../render/disc.ts';
import type { Duel, Side } from '../rules/duel.ts';
import { currentDailyStreak, isWorldFinished, RANGOLI_POINTS, rangoliPoints, WINS_FOR_SUPER } from '../rules/streaks.ts';
import { nextLevelId, type SaveData } from '../storage/storage.ts';
import { el, ICONS, starIcon, svg } from './dom.ts';

const root = document.getElementById('ui')!;
let sheet: HTMLElement | null = null;
let page: HTMLElement | null = null;
let bar: HTMLElement | null = null;
let muteButton: HTMLElement | null = null;

export function showCorners(muted: boolean, onMute: () => void, onMap: () => void): void {
  muteButton = el('button', { class: 'corner left', onclick: onMute });
  root.append(muteButton, el('button', { class: 'corner right', 'aria-label': 'Map', onclick: onMap }, svg(ICONS.map)));
  setMuteIcon(muted);
}

export function setMuteIcon(muted: boolean): void {
  if (!muteButton) return;
  muteButton.replaceChildren(svg(muted ? ICONS.muted : ICONS.sound));
  muteButton.setAttribute('aria-label', muted ? 'Turn sound on' : 'Mute');
}

let hintButton: HTMLButtonElement | null = null;

/** The gold arrow button; null hides it. */
export function showHintButton(left: number | null, onHint: () => void = () => undefined, video = false): void {
  hintButton?.remove();
  hintButton = null;
  if (left === null) return;
  // With no hints left, a video can buy one.
  const watch = left < 1 && video;
  hintButton = el('button', { class: 'hintbtn', onclick: onHint, disabled: left < 1 && !video }, watch ? 'Video: +1 hint' : `Hint ${left}`);
  root.append(hintButton);
}

export function hideSheet(): void { sheet?.remove(); sheet = null; }

export interface SheetButton { label: string; look?: 'big' | 'turquoise'; onclick: () => void }

export function showSheet(o: { title: string; text?: string; art?: Node; goal?: string; stars?: number; buttons: SheetButton[]; onStar?: (i: number) => void }): void {
  hideSheet();
  let stars: HTMLElement | null = null;
  if (o.stars !== undefined) {
    stars = el('div', { class: 'flystars', role: 'img', 'aria-label': `${o.stars} of 3 stars` });
    for (let i = 0; i < 3; i++) {
      const s = starIcon(i < o.stars, i < o.stars ? 'on' : '');
      s.style.animationDelay = `${0.15 + i * 0.22}s`;
      s.style.setProperty('--from', `${(i - 1) * 190}px`);
      stars.append(s);
      if (i < o.stars) window.setTimeout(() => o.onStar?.(i), 560 + i * 220);
    }
  }
  sheet = el('div', { class: 'sheet', role: 'dialog', 'aria-label': o.title }, stars,
    el('h2', {}, o.title), o.text && el('p', {}, o.text),
    (o.art || o.goal) && el('div', { class: 'goal' }, o.art, o.goal && el('p', {}, o.goal)),
    el('div', { class: 'actions' }, ...o.buttons.map((b) => el('button', { class: `btn ${b.look ?? ''}`, onclick: b.onclick }, b.label))));
  root.append(sheet);
}

export function toast(text: string, ms = 2600): void {
  root.querySelector('.toast')?.remove();
  const t = el('div', { class: 'toast', role: 'status' }, text);
  root.append(t);
  window.setTimeout(() => t.remove(), ms);
}

export function showDuelBar(duel: Duel | null): void {
  bar?.remove();
  bar = null;
  if (!duel) return;
  const side = (s: Side, name: string): HTMLElement =>
    el('div', { class: `side ${s} ${!duel.winner && duel.turn === s ? 'on' : ''}` },
      el('span', {}, name + (duel.queenOwner === s ? ' + queen' : '')), el('b', {}, String(duel.total(s))));
  bar = el('div', { class: 'duelbar' }, side('white', 'White'), side('black', 'Black'));
  root.append(bar);
}

export function closePage(): void { page?.remove(); page = null; }
export function isPageOpen(): boolean { return page !== null; }

function openPage(title: string, onClose: () => void, ...content: (HTMLElement | null)[]): void {
  const scroll = page?.dataset.title === title ? page.scrollTop : 0;
  closePage();
  page = el('div', { class: 'page', 'data-title': title }, el('div', { class: 'pagehead' }, el('h1', {}, title),
    el('button', { class: 'corner', 'aria-label': 'Close', onclick: onClose }, svg(ICONS.close))), ...content);
  root.append(page);
  page.scrollTop = scroll;
}

export interface MapActions {
  close(): void; play(level: number): void; daily(): void; duel(): void; settings(): void; memory: MemoryBook;
}

export function showMap(save: SaveData, today: number, lastLevel: number, a: MapActions): void {
  const next = nextLevelId(save, lastLevel);
  const streak = currentDailyStreak(save, today);
  const doneToday = save.daily.results[today] !== undefined;
  const toSuper = WINS_FOR_SUPER - save.winStreak;
  const worlds = WORLDS.filter((w) => w.first <= lastLevel).map((w) => {
    const index = WORLDS.indexOf(w);
    const points = rangoliPoints(save, index);
    const canvas = el('canvas', { width: 208, height: 208, role: 'img', 'aria-label': `Rangoli, ${points} of ${RANGOLI_POINTS}` });
    drawRangoli(canvas.getContext('2d')!, 208, index, points);
    const levels = el('div', { class: 'levels' });
    for (let id = w.first; id <= Math.min(w.last, lastLevel); id++) {
      const stars = save.stars[id] ?? 0;
      const dots = el('span', { class: 'dots' });
      if (stars) for (let i = 0; i < 3; i++) dots.append(starIcon(i < stars));
      levels.append(el('button', {
        class: `lv ${id === next && !stars ? 'next' : ''}`, disabled: id > next, 'aria-label': `Level ${id}, ${stars} stars`, onclick: () => a.play(id),
      }, String(id), stars > 0 && dots));
    }
    const missing = RANGOLI_POINTS - points;
    if (!FEATURES.rangoli) return el('section', { class: 'gang' }, el('h2', {}, w.name), levels);
    return el('section', { class: 'world' }, canvas,
      el('h2', {}, w.name, el('small', {}, missing ? `${missing} more ${missing === 1 ? 'star' : 'stars'} to finish the rangoli` : 'Rangoli complete!')), levels);
  });
  const aim = aimScore(save.aim);
  openPage('Map', a.close,
    el('p', { class: 'aim' }, aim === null ? 'Sharpen your aim' : `Sharpen your aim: ${aim}% of your last ${save.aim.length} shots pocketed`),
    el('p', { class: 'aim' }, `Trick shots: ${save.tricks}. Every ${TRICKS_PER_HINT} give you a hint`),
    el('div', { class: 'modes' },
      el('button', { class: 'mode play', onclick: () => a.play(next) }, `Play level ${next}`),
      FEATURES.daily && el('button', { class: 'mode', onclick: a.daily }, 'Daily challenge',
        el('small', {}, doneToday ? `Done today. Streak: ${streak}` : streak ? `Keep your streak of ${streak}` : 'New one every day')),
      FEATURES.duel && el('button', { class: 'mode', onclick: a.duel }, 'Duel', el('small', {}, '2 players, 1 phone')),
      el('button', { class: 'mode', onclick: a.settings }, 'Settings', el('small', {}, 'Sound, hats, privacy')),
      FEATURES.streaks && el('div', { class: 'mode' }, 'Super striker',
        el('small', {}, save.superReady ? 'Ready for the next level' : `${toSuper} more first-try wins`))),
    ...worlds, gang(a.memory, Math.max(0, ...Object.keys(save.stars).map(Number)) + 1));
}

function gang(book: MemoryBook, reached: number): HTMLElement {
  const met = metBy(reached);
  const left = Object.keys(CAST).length - met.length;
  return el('section', { class: 'gang' }, el('h2', {}, 'The gang'), ...met.map((name) => {
    const friend = CAST[name];
    const canvas = el('canvas', { width: 140, height: 156 });
    const ch = new Character();
    ch.blink = 0;
    const paint = canvas.getContext('2d')!;
    paint.fillStyle = '#19e0c4';
    paint.beginPath();
    paint.arc(70, 82, 66, 0, 7);
    paint.fill();
    drawDisc(paint, { skin: 'white', x: 66, y: 98, r: 34, ch, gear: friend.gear }, 40);
    const { fell, escaped } = recall(book, name);
    return el('div', { class: 'pal' }, canvas, el('div', {}, `${name}, ${friend.trait}`,
      el('small', {}, fell || escaped ? `Pocketed: ${fell}. Escaped: ${escaped}.` : 'Waiting to meet your striker.')));
  }), left > 0 && el('p', {}, `${left} more friends to meet.`));

}

const HATS: { hat: HatName; world: number }[] = WORLDS.map((w, i) => ({ hat: w.hat, world: i }));

export function showSettings(save: SaveData, a: {
  close(): void; sound(): void; vibration(): void; hat(h: HatName | null): void; data(): string;
}): void {
  const row = (label: string, on: boolean, onclick: () => void): HTMLElement =>
    el('button', { class: 'row', role: 'switch', 'aria-checked': String(on), onclick }, label, el('span', { class: 'switch' }));
  const hats = el('div', { class: 'hats' });
  for (const { hat, world } of [{ hat: null, world: -1 }, ...HATS] as { hat: HatName | null; world: number }[]) {
    const open = world < 0 || isWorldFinished(save, world);
    const canvas = el('canvas', { width: 148, height: 168 });
    const c = canvas.getContext('2d')!;
    const ch = new Character();
    ch.look = { x: 0, y: -0.3 };
    ch.blink = 0;
    drawDisc(c, { skin: 'striker', x: 74, y: 104, r: 40, ch, hat }, 40);
    const name = hat ? `${hat} hat, from ${WORLDS[world].name}` : 'No hat';
    hats.append(el('button', { 'aria-label': name, 'aria-pressed': String(save.hat === hat), disabled: !open, onclick: () => a.hat(hat) }, canvas));
  }
  openPage('Settings', a.close,
    row('Sound', !save.muted, a.sound),
    row('Vibration', save.vibration, a.vibration),
    el('div', { class: 'note', style: 'margin-bottom:12px' }, el('h2', {}, 'Hats'),
      el('p', {}, 'Finish the last level of a world to win its hat.'), hats),
    el('button', { class: 'row', onclick: () => void copyData(a.data()) }, 'Copy play data'),
    el('div', { class: 'note' }, el('h2', {}, 'Privacy'),
      el('p', {}, 'Your progress and simple play counts stay on this device. We do not collect or send them.'),
      adsAvailable() && el('p', {}, 'If you choose to watch a video, Google AdMob shows it and may collect information about your device.'),
      el('p', {}, 'Links you share contain only a level, a names set and a score. You choose who gets them.'),
      el('p', {}, 'The names on the discs are random. They are not taken from your contacts.')));
}

async function copyData(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    toast('Copied. Paste it to whoever asked you to test.');
  } catch {
    // Some in-app browsers block the clipboard: show the text to copy by hand.
    const box = el('textarea', { class: 'data', readonly: true, 'aria-label': 'Play data' });
    box.value = text;
    page?.append(box);
    box.select();
  }
}

/** The world's rangoli as it stands, for the winning screen. */
export function rangoliArt(save: SaveData, world: number): HTMLCanvasElement {
  const points = rangoliPoints(save, world);
  const canvas = el('canvas', { width: 192, height: 192, role: 'img', 'aria-label': `Rangoli, ${points} of ${RANGOLI_POINTS}` });
  drawRangoli(canvas.getContext('2d')!, 192, world, points);
  return canvas;
}
