// Puts everything together: which level runs, what is saved, what is shared.
import './ui/style.css';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { adsAvailable, showRewardedAd } from './ads/ads.ts';
import { readEvents, record } from './analytics/analytics.ts';
import { CAST } from './characters/cast.ts';
import { pickLine, remember } from './characters/memory.ts';
import { FEATURES } from './features.ts';
import { Game } from './game.ts';
import { DUEL_BOARD } from './levels/duel-board.ts';
import { getLevel, LEVELS } from './levels/index.ts';
import type { LevelData } from './levels/types.ts';
import { WORLDS, worldOf } from './levels/worlds.ts';
import { dailyLevel, dailyResult } from './meta/daily.ts';
import { TRICKS_PER_HINT } from './rules/tricks.ts';
import { dayLabel, dayNumber } from './meta/day.ts';
import { NAME_SETS, namesForLevel } from './meta/names.ts';
import { atStake, loseHeart } from './meta/hearts.ts';
import { aimScore, noteShot } from './meta/aim.ts';
import { BONUS_AFTER, GIFT_EVERY, HINT_AFTER, SKIP_AFTER } from './meta/help.ts';
import { Duel } from './rules/duel.ts';
import type { Match } from './rules/match.ts';
import { currentDailyStreak, updateDailyStreak, updateWinStreak, NO_SUPER_LEVELS, RANGOLI_POINTS, rangoliPoints } from './rules/streaks.ts';
import { decodeLink, encodeLink, type GameLink } from './sharing/links.ts';
import { makePicture, shareText } from './sharing/share.ts';
import { Sound } from './sound/sound.ts';
import { loadSave, nextLevelId, writeSave } from './storage/storage.ts';
import * as ui from './ui/screens.ts';

type Session =
  | { kind: 'level'; level: LevelData; names: number; link: GameLink | null }
  | { kind: 'daily'; level: LevelData; names: number; day: number; link: GameLink | null }
  | { kind: 'duel'; level: LevelData; names: number; link: null };

const LAST_LEVEL = LEVELS[LEVELS.length - 1].id;
const save = loadSave();
const sound = new Sound();
sound.setMuted(save.muted);

let session: Session;
let failedHere = false;
let superNow = false;
let names: string[] = [];
let targetId: number | null = null;
/** Which way of praising came last, so it does not repeat. */
let praise = 0;

const todaysNames = (): number => dayNumber() % NAME_SETS;
const levelKey = (): string => (session.kind === 'daily' ? 'daily' : session.kind === 'duel' ? 'duel' : String(session.level.id));

const game = new Game(document.getElementById('game') as HTMLCanvasElement, sound, {
  onFirstShot() { save.seenTutorial = true; writeSave(save); },
  onShotEnd(hit) { save.aim = noteShot(save.aim, hit); writeSave(save); },
  onShot() {
    if (session.kind !== 'level' || save.atRisk !== null || !atStake(save, session.level.id)) return;
    save.atRisk = session.level.id;
    writeSave(save);
  },
  onTrick() {
    save.tricks++;
    if (save.tricks % TRICKS_PER_HINT === 0) {
      save.hints++;
      ui.toast(`${TRICKS_PER_HINT} trick shots! +1 hint`, 2200);
      offerHint();
    }
    writeSave(save);
  },
  onRemember(name, what) { remember(save.memory, name, what); writeSave(save); },
  onWin, onFail,
  onDuelChange(duel) { ui.showDuelBar(duel); if (duel.message) ui.toast(duel.message, 1900); },
  onDuelEnd(duel) {
    record('level_win', 'duel');
    ui.showDuelBar(null);
    ui.showSheet({
      title: duel.winner === 'tie' ? 'It is a tie!' : `${duel.winner === 'white' ? 'White' : 'Black'} wins!`,
      text: `White ${duel.total('white')}, Black ${duel.total('black')}`,
      buttons: [{ label: 'Rematch', look: 'big', onclick: startDuel }, { label: 'Map', onclick: openMap }],
    });
  },
});
game.vibration = save.vibration;

// ---------- Starting ----------

function begin(next: Session): void {
  session = next;
  failedHere = false;
  superNow = false;
  if (FEATURES.streaks && next.kind === 'level' && save.superReady && !NO_SUPER_LEVELS.includes(next.level.id)) {
    save.superReady = false;
    superNow = true;
    writeSave(save);
  }
  launch();
}

/** Starts (or restarts) the current session. */
function launch(): void {
  ui.hideSheet();
  ui.closePage();
  game.paused = false;
  // Leaving a level half way (restart, map, closing the game) costs a heart too.
  if (save.atRisk !== null) {
    const { restartAt } = loseHeart(save, save.atRisk);
    writeSave(save);
    ui.toast(restartAt ? 'Out of hearts! Back you go.' : 'That cost a heart', 2200);
    if (restartAt) { session = { kind: 'level', level: getLevel(restartAt), names: todaysNames(), link: null }; }
  }
  // A stuck player gets a golden arrow, and later one more shot.
  const failed = session.kind === 'level' ? save.fails[session.level.id] ?? 0 : 0;
  const bonus = failed >= BONUS_AFTER && session.level.shots > 0;
  const level = bonus ? { ...session.level, shots: session.level.shots + 1 } : session.level;
  // The queen keeps her crown to herself: friends are only on the other discs.
  const gang = namesForLevel(level.id, level.discs.filter((d) => d.type !== 'queen' && !d.baby).length);
  names = level.discs.map((d) => (d.type === 'queen' || d.baby ? '' : gang.shift() ?? ''));
  targetId = null;
  const beat = session.link?.score;
  const tutorial = session.kind === 'level' && level.id === 1 && !save.stars[1];
  game.start({
    say: (name, moment) => pickLine(name, moment, save.memory),
    struggling: (save.fails[level.id] ?? 0) >= 3,
    level, names, targetId, tutorial, superStriker: superNow, hat: save.hat,
    hearts: session.kind === 'level' ? save.hearts : null,
    label: session.kind === 'daily' ? 'Daily' : session.kind === 'duel' ? 'Duel' : String(level.id),
    intro: beat ? `Beat ${beat} ${beat === 1 ? 'shot' : 'shots'}!` : session.link?.kind === 'help' ? 'Your friend needs help!'
      : bonus ? 'One extra shot!' : failed >= HINT_AFTER ? 'Follow the gold arrow' : superNow ? 'Super striker!' : tutorial ? 'Pull back, then let go' : level.hint,
    coach: failed >= HINT_AFTER,
    world: session.kind === 'level' ? worldOf(level.id) : WORLDS[session.level.id % WORLDS.length],
  });
  ui.showDuelBar(null);
  offerHint();
  record('level_start', levelKey());
}

function offerHint(): void {
  ui.showHintButton(session.kind === 'duel' ? null : save.hints, () => {
    if (save.hints < 1) { void watchForHint(); return; }
    if (!game.showHint()) return;
    sound.tap();
    save.hints--;
    writeSave(save);
    offerHint();
  }, adsAvailable());
}

async function watchForHint(): Promise<void> {
  if (!(await showRewardedAd('hint'))) { ui.toast('No video right now. Try later'); return; }
  save.hints++;
  writeSave(save);
  offerHint();
}

function startLevel(id: number): void { begin({ kind: 'level', level: getLevel(id), names: todaysNames(), link: null }); }

async function startDaily(day = dayNumber(), link: GameLink | null = null): Promise<void> {
  const level = await dailyLevel(day);
  begin({ kind: 'daily', level, day, names: link?.names ?? day % NAME_SETS, link });
}

function startDuel(): void {
  session = { kind: 'duel', level: DUEL_BOARD, names: todaysNames(), link: null };
  launch();
  const duel = new Duel(game.match);
  game.setDuel(duel);
  ui.showDuelBar(duel);
}

function retry(): void {
  record('level_retry', levelKey());
  launch();
}

// ---------- Ending ----------

function onWin(m: Match, lastDisc: number): void {
  const { kind, level } = session;
  const stars = m.stars;
  record('level_win', levelKey(), `${stars} stars, ${m.shotsUsed} shots`);
  const notes: string[] = [];
  let art: Node | undefined, goal: string | undefined;
  const beat = session.link?.score;
  if (beat) {
    notes.push(m.shotsUsed < beat ? `You beat ${beat} ${beat === 1 ? 'shot' : 'shots'} with ${m.shotsUsed}!`
      : m.shotsUsed === beat ? `Same score: ${beat}` : `The score to beat was ${beat}. You needed ${m.shotsUsed}`);
  }
  if (kind === 'level') {
    const firstWin = !save.stars[level.id];
    const world = WORLDS.indexOf(worldOf(level.id));
    const before = rangoliPoints(save, world);
    save.stars[level.id] = Math.max(save.stars[level.id] ?? 0, stars);
    save.fails[level.id] = 0;
    delete save.skipped[level.id];
    save.atRisk = null;
    if (level.id === worldOf(level.id).last) save.hearts = 3;
    if (targetId !== null && m.fallen[0] === targetId && save.bonusDay[level.id] !== dayNumber()) {
      save.bonusDay[level.id] = dayNumber();
      save.bonus[world] = (save.bonus[world] ?? 0) + 1;
      notes.push("Today's target first: +1 rangoli point!");
    }
    if (FEATURES.streaks) updateWinStreak(save, true, !failedHere);
    if (firstWin && Object.keys(save.stars).length % GIFT_EVERY === 0) { save.hints++; notes.unshift('Gift: +1 hint!'); }
    if (level.id === WORLDS[world].last && !save.hat) { save.hat = WORLDS[world].hat; notes.push('New hat for your striker!'); }
    if (FEATURES.rangoli) {
      // Show what is being built, and how close the next reward is.
      const points = rangoliPoints(save, world);
      const done = before < RANGOLI_POINTS && points === RANGOLI_POINTS;
      if (done) save.hints++;
      const missing = RANGOLI_POINTS - points;
      const wins = GIFT_EVERY - (Object.keys(save.stars).length % GIFT_EVERY);
      art = ui.rangoliArt(save, world);
      goal = (done ? 'Rangoli complete! +1 hint' : missing ? `${missing} more ${missing === 1 ? 'star' : 'stars'} to finish this rangoli` : 'Rangoli complete!')
        + (level.id === LAST_LEVEL ? '' : `\nFree hint in ${wins} new ${wins === 1 ? 'level' : 'levels'}`);
    }
    const friend = names[lastDisc - 1];
    if (!notes.length && friend) notes.push(`${friend}: "${pickLine(friend, 'fell', save.memory)}"`);
  } else if (session.kind === 'daily') {
    if (session.day === dayNumber()) {
      updateDailyStreak(save, session.day);
      const best = save.daily.results[session.day];
      save.daily.results = { [session.day]: best ? Math.min(best, m.shotsUsed) : m.shotsUsed };
    }
    const streak = currentDailyStreak(save, dayNumber());
    if (session.day === dayNumber()) goal = `Come back tomorrow for day ${streak + 1} of your streak`;
    save.fails[0] = 0;
    if (!notes.length) notes.push(`Daily streak: ${streak}`);
  }
  writeSave(save);
  ui.showHintButton(null);
  const aim = aimScore(save.aim);
  if (aim !== null) notes.splice(1, 0, `Your aim: ${aim}%`);

  const titles = ['Everybody in!', 'What a shot!', 'They never saw it coming!', 'Clean board!'];
  praise = (praise + 1 + Math.floor(Math.random() * (titles.length - 1))) % titles.length;
  // The last one down may have no name (the queen): share a friend who fell.
  const shared = names[lastDisc - 1] ? lastDisc : m.fallen.find((id) => names[id - 1]) ?? lastDisc;
  const name = names[shared - 1];
  const last = kind === 'level' && level.id === LAST_LEVEL;
  ui.showSheet({
    title: last ? 'You finished every level!' : titles[praise], text: notes.slice(0, 2).map((n) => (/[.!?"%]$/.test(n) ? n : `${n}.`)).join(' '), stars,
    art, goal, onStar: (i) => sound.star(i),
    buttons: [
      kind === 'level' && !last ? { label: 'Next', look: 'big', onclick: goNext }
        : last && FEATURES.daily ? { label: 'Daily challenge', look: 'big', onclick: () => void startDaily() }
        : { label: 'Map', look: 'big', onclick: openMap },
      { label: name ? `Send to your ${name}` : 'Send to a friend', look: 'turquoise', onclick: () => void sendWin(m, shared, name ?? 'The Queen') },
    ],
  });
}

/** Moves on without stars. The level stays open on the map. */
function skip(id: number): void {
  sound.tap();
  record('level_quit', String(id), 'skipped');
  save.skipped[id] = true;
  writeSave(save);
  startLevel(id + 1);
}

function goNext(): void {
  sound.tap();
  const { level } = session;
  // Someone who came by a link continues from their own progress.
  const next = session.link ? nextLevelId(save, LAST_LEVEL) : level.id + 1;
  startLevel(next);
}

function onFail(m: Match, babyFell: boolean): void {
  ui.showHintButton(null);
  const key = session.kind === 'level' ? session.level.id : 0;
  save.fails[key] = (save.fails[key] ?? 0) + 1;
  failedHere = true;
  if (FEATURES.streaks && session.kind === 'level') updateWinStreak(save, false, false);
  // Kept in case the last heart goes and a video wins the progress back.
  const stars = { ...save.stars };
  const cost = session.kind === 'level' && atStake(save, key) ? loseHeart(save, key) : null;
  writeSave(save);
  record('level_fail', levelKey());
  if (cost?.restartAt) {
    outOfHearts(cost.restartAt, stars);
    return;
  }
  const buttons: ui.SheetButton[] = [{ label: 'Retry', look: 'big', onclick: retry }];
  if (save.fails[key] >= 3) buttons.push({ label: 'Ask a friend', look: 'turquoise', onclick: () => void askFriend() });
  if (session.kind === 'level' && save.fails[key] >= SKIP_AFTER && key < LAST_LEVEL) {
    buttons.push({ label: 'Skip this level', onclick: () => skip(key) });
  }
  ui.showSheet({
    title: babyFell ? 'Not the baby!' : 'Almost!',
    text: (babyFell ? 'The little one must stay on the board' : `Only ${m.remaining} left`)
      + (cost ? `. ${save.hearts === 1 ? 'Last heart!' : `${save.hearts} hearts left`}` : ''),
    buttons,
  });
}

function outOfHearts(from: number, stars: typeof save.stars): void {
  const buttons: ui.SheetButton[] = [{ label: 'Start again', look: 'big', onclick: () => startLevel(from) }];
  if (adsAvailable()) buttons.push({ label: 'Watch a video, keep your place', look: 'turquoise', onclick: () => void watchForHeart(stars) });
  ui.showSheet({ title: 'Out of hearts!', text: `Back to level ${from}. You get 3 new hearts.`, buttons });
}

/** Gives back the lost progress with one heart to go on with. */
async function watchForHeart(stars: typeof save.stars): Promise<void> {
  const level = session.level.id;
  if (!(await showRewardedAd('heart'))) { ui.toast('No video right now. Try later'); return; }
  // The player may have moved on while the video was loading.
  if (session.level.id !== level || game.match.status === 'playing') return;
  save.stars = stars;
  save.hearts = 1;
  writeSave(save);
  retry();
}

// ---------- Sharing ----------

// The address of the web version. The Android app has no address of its own,
// so set VITE_PUBLIC_URL when building it (needs hosting, see MORNING.md).
const baseUrl = (): string => import.meta.env.VITE_PUBLIC_URL || (Capacitor.isNativePlatform() ? '' : location.origin + location.pathname);
/** Empty when there is no web address yet: then only the text is shared. */
const linkTo = (link: GameLink): string => (baseUrl() ? encodeLink(baseUrl(), link) : '');
const play = (): GameLink['play'] => (session.kind === 'daily' ? { type: 'daily', day: session.day } : { type: 'level', id: session.level.id });

async function sendWin(m: Match, disc: number, name: string): Promise<void> {
  record('share_tapped', levelKey(), 'revenge');
  const url = linkTo({ kind: 'revenge', play: play(), names: session.names, score: m.shotsUsed });
  const text = session.kind === 'daily'
    ? `${dailyResult(dayLabel(session.day), m.shotsUsed, m.stars, currentDailyStreak(save, dayNumber()))}\n${url}`
    : `${name} fell in! 😂 Your turn\n${url}`;
  const d = m.discs[disc - 1];
  await shareText(text, session.kind === 'daily' ? null : await picture(d.type, name, !!d.king));
}

async function picture(...args: Parameters<typeof makePicture>): Promise<File | null> {
  // Pictures are only useful where the phone can share files.
  return typeof navigator.canShare === 'function' ? makePicture(...args) : null;
}

async function askFriend(): Promise<void> {
  record('share_tapped', levelKey(), 'help');
  const url = linkTo({ kind: 'help', play: play(), names: session.names });
  const where = session.kind === 'daily' ? "today's daily challenge" : `level ${session.level.id}`;
  await shareText(`These discs are laughing at me 😅 Can you beat ${where}?\n${url}`, null);
}

// ---------- Map and settings ----------

function openMap(): void {
  sound.tap();
  game.settle();
  if (!game.paused && game.match.status === 'playing' && game.match.shotsUsed > 0) record('level_quit', levelKey());
  game.pause();
  ui.showHintButton(null);
  ui.showMap(save, dayNumber(), LAST_LEVEL, {
    // Closing the map after a finished level moves on instead of getting stuck.
    close: () => { if (game.match.status === 'playing') resume(); else startLevel(nextLevelId(save, LAST_LEVEL)); },
    play: startLevel, daily: () => void startDaily(), duel: startDuel, settings: openSettings, memory: save.memory,
  });
}

function resume(): void {
  ui.closePage();
  game.paused = false;
  offerHint();
}

function openSettings(): void {
  ui.showSettings(save, {
    close: openMap,
    sound() { toggleMute(); openSettings(); },
    vibration() { save.vibration = game.vibration = !save.vibration; writeSave(save); openSettings(); },
    hat(h) { save.hat = h; writeSave(save); game.setHat(h); openSettings(); },
    data: () => JSON.stringify({ stars: save.stars, friends: save.memory, events: readEvents() }),
  });
}

function toggleMute(): void {
  save.muted = !save.muted;
  writeSave(save);
  sound.setMuted(save.muted);
  if (!save.muted) { sound.unlock(); sound.pause(false); sound.tap(); }
  ui.setMuteIcon(save.muted);
}

// ---------- Go ----------

document.addEventListener('visibilitychange', () => sound.pause(document.hidden));
// iOS ignores maximum-scale, so stop pinch zoom here too.
document.addEventListener('gesturestart', (e) => e.preventDefault());

ui.showCorners(save.muted, toggleMute, openMap);
record('session_start');
const link = decodeLink(location.search, LAST_LEVEL);
if (link) {
  record('link_opened', link.play.type === 'level' ? String(link.play.id) : 'daily', link.kind);
  // Clean the address, so a refresh continues normally.
  history.replaceState(null, '', location.pathname + location.hash);
}
if (link?.play.type === 'daily' && FEATURES.daily) await startDaily(link.play.day, link);
else if (link?.play.type === 'level') begin({ kind: 'level', level: getLevel(link.play.id), names: link.names, link });
else startLevel(nextLevelId(save, LAST_LEVEL));
game.run();
void document.fonts.load('800 20px "Baloo 2"');

if (Capacitor.isNativePlatform()) {
  // The phone's back button closes the map first, then leaves the app.
  void App.addListener('backButton', () => {
    if (!ui.isPageOpen()) void App.exitApp();
    else if (game.match.status === 'playing') resume();
    else startLevel(nextLevelId(save, LAST_LEVEL));
  });
}
if (import.meta.env.PROD && !Capacitor.isNativePlatform() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => void navigator.serviceWorker.register('./sw.js').catch(() => undefined));
}
// Lets the automated browser tests look inside.
if (location.hash === '#test') Object.assign(window, { carrom: { game, save, sound, startLevel, cast: CAST } });
