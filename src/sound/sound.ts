// All sounds are made from scratch with the Web Audio API: no files and no
// licences. Voices are soft, round tones that slide up and down.
type Ctx = AudioContext | OfflineAudioContext;

const rand = (a: number, b: number): number => a + Math.random() * (b - a);

interface Voice {
  /** Pitch over time: [seconds, Hz] pairs. */
  pitch: [number, number][];
  volume: number;
  length: number;
  wobble?: number;
}

export class Sound {
  muted = false;
  private ctx: Ctx | null = null;
  private out: AudioNode | null = null;
  private noise: AudioBuffer | null = null;
  private squealNodes: { osc: OscillatorNode; gain: GainNode; lfo: OscillatorNode } | null = null;
  private lastPick = new Map<string, number>();

  /** Must be called from a touch: browsers block audio before that. */
  unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.attach(new Ctor());
    }
    if (this.ctx instanceof AudioContext && this.ctx.state !== 'running') void this.ctx.resume();
  }

  /** Connects to a sound output. Tests pass an OfflineAudioContext. */
  attach(ctx: Ctx): void {
    this.ctx = ctx;
    const comp = ctx.createDynamicsCompressor();
    const master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(comp).connect(ctx.destination);
    this.out = master;
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.squeal(0);
  }

  /** Stops audio while the app is in the background. */
  pause(paused: boolean): void {
    this.squeal(0);
    if (!(this.ctx instanceof AudioContext)) return;
    if (paused) void this.ctx.suspend();
    else if (!this.muted) void this.ctx.resume();
  }

  /** Picks a version that is never the same as the last one. */
  private pick(key: string, count: number): number {
    let n = Math.floor(Math.random() * count);
    if (n === this.lastPick.get(key)) n = (n + 1) % count;
    this.lastPick.set(key, n);
    return n;
  }

  private tone(freq: number, to: number, length: number, volume: number, type: OscillatorType = 'sine', delay = 0): void {
    if (this.muted || !this.ctx || !this.out) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + length + 0.02);
  }

  private hiss(freq: number, to: number, q: number, length: number, volume: number, delay = 0, attack = 0.004): void {
    if (this.muted || !this.ctx || !this.out || !this.noise) return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noise;
    s.loop = true;
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(to, t + length);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + length);
    s.connect(f).connect(g).connect(this.out);
    s.start(t, Math.random() * 0.5);
    s.stop(t + length + 0.02);
  }

  private voice(v: Voice, delay = 0): void {
    if (this.muted || !this.ctx || !this.out) return;
    const ctx = this.ctx;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'triangle';
    v.pitch.forEach(([at, hz], i) => i ? o.frequency.exponentialRampToValueAtTime(hz, t + at) : o.frequency.setValueAtTime(hz, t));
    if (v.wobble) {
      const lfo = ctx.createOscillator(), depth = ctx.createGain();
      lfo.frequency.value = 7;
      depth.gain.value = v.wobble * 0.5;
      lfo.connect(depth).connect(o.frequency);
      lfo.start(t);
      lfo.stop(t + v.length + 0.05);
    }
    // Takes the edge off.
    f.type = 'lowpass';
    f.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v.volume * 0.6, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + v.length);
    o.connect(f).connect(g).connect(this.out);
    o.start(t);
    o.stop(t + v.length + 0.05);
  }

  // Each disc has its own pitch `p` (about 0.8 to 1.3), so voices differ.

  clack(strength: number): void {
    const k = Math.min(1, strength);
    if (k < 0.03) return;
    // A wooden knock, not a sharp click.
    const f = rand(520, 640);
    this.tone(f, f * 0.8, 0.07, 0.45 * k);
    this.tone(f * 2.7, f * 2.5, 0.025, 0.1 * k);
    this.hiss(1400, 900, 1.5, 0.02, 0.2 * k);
  }

  thud(strength: number): void {
    const k = Math.min(1, strength);
    if (k < 0.05) return;
    this.tone(rand(170, 210), 90, 0.1, 0.5 * k);
    this.hiss(500, 260, 1, 0.05, 0.35 * k);
  }

  launch(power: number): void {
    this.tone(170 + power * 140, 60, 0.16, 0.4, 'triangle');
    this.hiss(700, 2400 + power * 1800, 0.9, 0.18, 0.12 + 0.2 * power);
  }

  hm(p = 1): void {
    const up = [1.35, 1.6, 1.2][this.pick('hm', 3)];
    this.voice({ pitch: [[0, 210 * p], [0.1, 195 * p], [0.3, 210 * p * up]], volume: 0.35, length: 0.32 });
  }

  gasp(p = 1): void {
    this.hiss(700 * p, 2400 * p, 2, 0.24, 0.5, 0, 0.12);
    this.voice({ pitch: [[0, 420 * p], [0.16, 640 * p * rand(0.95, 1.1)]], volume: 0.22, length: 0.2 }, 0.03);
  }

  /** The rising panic squeal. Call every frame with 0 to 1; 0 is silence. */
  squeal(level: number, p = 1): void {
    const ctx = this.ctx;
    if (!ctx || !this.out) return;
    if (level <= 0 || this.muted) {
      if (!this.squealNodes) return;
      const { osc, gain, lfo } = this.squealNodes;
      const t = ctx.currentTime;
      gain.gain.cancelScheduledValues(t);
      gain.gain.setTargetAtTime(0, t, 0.02);
      osc.stop(t + 0.15);
      lfo.stop(t + 0.15);
      this.squealNodes = null;
      return;
    }
    if (!this.squealNodes) {
      const osc = ctx.createOscillator(), gain = ctx.createGain(), lfo = ctx.createOscillator(), depth = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 420 * p;
      lfo.frequency.value = 7;
      depth.gain.value = 9;
      gain.gain.value = 0;
      lfo.connect(depth).connect(osc.frequency);
      osc.connect(gain).connect(this.out);
      osc.start();
      lfo.start();
      this.squealNodes = { osc, gain, lfo };
    }
    const t = ctx.currentTime;
    this.squealNodes.osc.frequency.setTargetAtTime((420 + 260 * level) * p, t, 0.05);
    this.squealNodes.gain.gain.setTargetAtTime(0.015 + 0.04 * level, t, 0.05);
  }

  waaah(p = 1): void {
    const n = this.pick('waaah', 3);
    const top = [760, 880, 660][n] * p;
    const len = [0.8, 0.7, 0.9][n];
    this.voice({
      pitch: [[0, top * 0.8], [0.09, top], [len, top * 0.24]],
      volume: 0.5, length: len, wobble: 28,
    });
    this.tone(rand(300, 360), 70, 0.22, 0.35, 'sine', len * 0.85);
  }

  giggle(p = 1, delay = 0): void {
    const n = this.pick('giggle', 3);
    const count = [4, 5, 3][n];
    for (let i = 0; i < count; i++) {
      const f = [520, 600, 450][n] * p * (1 - i * 0.05) * rand(0.97, 1.03);
      this.voice({ pitch: [[0, f * 1.12], [0.08, f * 0.85]], volume: 0.3, length: 0.09 }, delay + i * 0.115);
    }
  }

  phew(p = 1): void {
    this.hiss(2600 * p, 700 * p, 1.6, 0.5, 0.4, 0, 0.05);
    this.voice({ pitch: [[0, 430 * p], [0.35, 210 * p]], volume: 0.2, length: 0.36 }, 0.05);
  }

  snore(p = 1): void {
    this.voice({ pitch: [[0, 85 * p], [0.6, 95 * p]], volume: 0.16, length: 0.65, wobble: 9 });
  }

  wake(p = 1): void {
    this.voice({ pitch: [[0, 260 * p], [0.12, 620 * p], [0.3, 420 * p]], volume: 0.35, length: 0.32 });
  }

  boing(): void {
    this.tone(220, 620, 0.16, 0.35, 'triangle');
    this.tone(620, 300, 0.12, 0.2, 'triangle', 0.15);
  }

  pop(step = 0): void {
    const f = 520 * 2 ** ([0, 4, 7, 12, 16][Math.min(4, step)] / 12);
    this.tone(f, f * 1.5, 0.14, 0.4, 'triangle');
    this.tone(f * 2, f * 2.02, 0.32, 0.16, 'sine', 0.05);
  }

  star(i: number): void {
    const f = [784, 988, 1319][i] ?? 784;
    this.tone(f, f, 0.4, 0.3, 'triangle');
    this.tone(f * 2, f * 2, 0.3, 0.12);
  }

  win(): void {
    [523, 659, 784, 1047].forEach((f, i) => {
      this.tone(f, f, 0.34, 0.3, 'triangle', i * 0.1);
      this.tone(f / 2, f / 2, 0.3, 0.16, 'square', i * 0.1);
    });
  }

  lose(): void {
    [392, 370, 349, 262].forEach((f, i) => this.tone(f, f * 0.96, i === 3 ? 0.5 : 0.2, 0.28, 'triangle', i * 0.17));
  }

  tap(): void { this.tone(640, 420, 0.06, 0.25, 'triangle'); }
}
