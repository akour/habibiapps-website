// Hum Studio sound engine: music rules, instruments, mixing, voice pitch tools and WAV export.
// Plain JavaScript with no browser APIs, so the same code runs in the page and in tests.
// Everything is rendered sample by sample into Float32Arrays (mono).

export const STEPS = 16;          // steps (16th notes) in one bar
export const BARS = 4;            // bars in one loop
export const LOOP = STEPS * BARS; // steps in one loop
export const ROWS = 15;           // tune grid rows (two octaves of the scale, plus the top note)
export const TAIL = 2.5;          // seconds of ring-out kept after a loop

export const SCALES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  hijaz: [0, 1, 4, 5, 7, 8, 10],
};

// Chord patterns, one chord per bar, written as scale steps (0 = home chord).
export const PROGS = {
  feelgood:  { major: [0, 4, 5, 3], minor: [0, 5, 2, 6], hijaz: [0, 1, 0, 6] },
  hopeful:   { major: [0, 3, 0, 4], minor: [5, 6, 0, 0], hijaz: [0, 3, 6, 0] },
  emotional: { major: [5, 3, 0, 4], minor: [0, 3, 6, 5], hijaz: [3, 1, 0, 0] },
  classic:   { major: [0, 5, 3, 4], minor: [0, 6, 5, 4], hijaz: [0, 1, 3, 1] },
  dramatic:  { major: [3, 4, 5, 5], minor: [5, 3, 0, 4], hijaz: [0, 6, 1, 0] },
};
export const PROG_IDS = Object.keys(PROGS);

// Drum patterns per kit: rows are [boom, clap, tick, shake]; "x" = hit, "o" = soft hit.
export const KITS = {
  pop: { swing: 0, beats: [
    ['x.......x.x.....', '....x.......x...', 'x.o.x.o.x.o.x.o.', '................'],
    ['x..x..x...x.....', '....x.......x...', 'xoxoxoxoxoxoxoxo', '..............o.'],
    ['x.........x.....', '........x.......', 'x.o.x.o.x.o.x.o.', '......o.......o.'],
    ['x...x...x...x...', '....x.......x..o', 'o.x.o.x.o.x.o.x.', 'oooooooooooooooo'],
  ] },
  lofi: { swing: 0.14, beats: [
    ['x.....x...x.....', '....x.......x...', 'x.o.x.o.x.o.x.o.', '..o.......o....o'],
    ['x..x......x..x..', '....x.......x...', 'x.o.x.o.x.o.x.o.', 'o...o...o...o...'],
    ['x.......xx......', '....x.......x.o.', 'xoxoxoxoxoxoxoxo', '................'],
    ['x.....x.x.......', '....x.......x...', 'x...x...x...x...', '..o...o...o...o.'],
  ] },
  dance: { swing: 0, beats: [
    ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', 'oooooooooooooooo'],
    ['x...x...x...x...', '....x..o....x...', '..x...x...x...xo', 'o.o.o.o.o.o.o.o.'],
    ['x...x...x...x.x.', '....x.......x...', '..x...x...x...x.', '................'],
    ['x...x...x...x...', '........x.......', 'o.x.o.x.o.x.o.x.', 'oooooooooooooooo'],
  ] },
  boombap: { swing: 0.18, beats: [
    ['x.......x.x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', '................'],
    ['x......x..x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', '.......o.......o'],
    ['x.x.......x..x..', '....x.......x...', 'xoxoxoxoxoxoxoxo', '................'],
    ['x.....x...x.....', '....x..o....x...', 'x.x.x.x.x.x.x.x.', '...o.......o....'],
  ] },
  desert: { swing: 0.06, beats: [
    ['x.x.....x.......', '......x.....x...', 'o.o.o.o.o.o.o.o.', '...o.......o..o.'],
    ['x.......x.......', '..x.x.....x.....', 'o.o.o.o.o.o.o.o.', '.o.....o.o.....o'],
    ['x.x.....x.x.....', '......x.....x.x.', 'oooooooooooooooo', '................'],
    ['x.....x.x.......', '...x......x.x...', 'o.o.o.o.o.o.o.o.', '.o.o.o.o.o.o.o.o'],
  ] },
};

// A vibe sets the key, speed and starting sounds. Every choice can be changed later.
export const VIBES = {
  happy:  { root: 0, scale: 'major', bpm: 104, kit: 'pop',     prog: 'feelgood',  chordSound: 'keys',  chordStyle: 'pulse', bass: 'bouncy', bassSound: 'deep',  lead: 'synth' },
  chill:  { root: 9, scale: 'minor', bpm: 84,  kit: 'lofi',    prog: 'feelgood',  chordSound: 'pad',   chordStyle: 'hold',  bass: 'long',   bassSound: 'deep',  lead: 'whistle' },
  dance:  { root: 5, scale: 'minor', bpm: 122, kit: 'dance',   prog: 'emotional', chordSound: 'pad',   chordStyle: 'pulse', bass: 'groove', bassSound: 'buzzy', lead: 'synth' },
  hiphop: { root: 2, scale: 'minor', bpm: 90,  kit: 'boombap', prog: 'dramatic',  chordSound: 'keys',  chordStyle: 'hold',  bass: 'groove', bassSound: 'deep',  lead: 'bells' },
  desert: { root: 2, scale: 'hijaz', bpm: 100, kit: 'desert',  prog: 'feelgood',  chordSound: 'pluck', chordStyle: 'arp',   bass: 'steady', bassSound: 'deep',  lead: 'whistle' },
};
export const VIBE_IDS = Object.keys(VIBES);

export const BASS_STYLES = {
  off: [],
  long: [[0, 16, 'r']],
  steady: [[0, 4, 'r'], [4, 4, 'r'], [8, 4, 'r'], [12, 4, 'r']],
  bouncy: [[0, 3, 'r'], [3, 1, 'r'], [6, 2, 'o'], [8, 3, 'r'], [11, 1, 'r'], [14, 2, 'f']],
  groove: [[0, 3, 'r'], [3, 3, 'r'], [6, 4, 'f'], [10, 2, 'r'], [12, 2, 'o'], [14, 2, 'f']],
};
export const BASS_IDS = Object.keys(BASS_STYLES);
export const CHORD_STYLES = ['hold', 'pulse', 'arp'];
export const CHORD_SOUNDS = ['keys', 'pad', 'pluck', 'bells'];
export const LEAD_SOUNDS = ['synth', 'whistle', 'bells', 'pluck'];
export const BASS_SOUNDS = ['deep', 'buzzy'];

// ---------- small helpers ----------
export function rng(seed) {
  let s = (seed >>> 0) || 0x9e3779b9;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const ftom = (f) => 69 + 12 * Math.log2(f / 440);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const stepSec = (bpm) => 60 / bpm / 4;
export const loopSec = (bpm) => stepSec(bpm) * LOOP;

export function scaleOf(song) { return SCALES[song.scale] || SCALES.major; }
// Lowest tune note: keeps every key in a singable range (G3 to F#4).
export function melodyBase(root) { return 55 + ((root - 7 + 12) % 12); }
export function rowMidi(song, row) {
  const sc = scaleOf(song);
  return melodyBase(song.root) + 12 * Math.floor(row / 7) + sc[row % 7];
}
// Pitch classes (0-11) of the chord built on a scale step.
export function chordPcs(song, deg) {
  const sc = scaleOf(song);
  return [0, 2, 4].map((k) => (song.root + sc[(deg + k) % 7] + 12) % 12);
}
export function progOf(song) {
  if (Array.isArray(song.chords.custom) && song.chords.custom.length === BARS) return song.chords.custom;
  const p = PROGS[song.chords.prog] || PROGS.feelgood;
  return p[song.scale] || p.major;
}
const NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export function chordName(song, deg) {
  const pcs = chordPcs(song, deg);
  const third = (pcs[1] - pcs[0] + 12) % 12, fifth = (pcs[2] - pcs[0] + 12) % 12;
  const kind = third === 4 ? (fifth === 8 ? '+' : '') : (fifth === 6 ? 'dim' : 'm');
  return NAMES[pcs[0]] + kind;
}
export function keyName(root, scale) { return NAMES[root] + ' ' + scale; }

// ---------- new songs ----------
export function newSong(vibeId = 'happy', seed = Date.now()) {
  const v = VIBES[vibeId] || VIBES.happy;
  const song = {
    v: 1, vibe: vibeId, root: v.root, scale: v.scale, bpm: v.bpm, seed: seed >>> 0,
    drums: { kit: v.kit, beat: 0, grid: patternGrid(v.kit, 0) },
    bass: { style: v.bass, sound: v.bassSound },
    chords: { prog: v.prog, sound: v.chordSound, style: v.chordStyle, custom: null },
    melody: { sound: v.lead, notes: [] },
    vocal: { on: true, tune: 'natural', echo: true, shift: 0, gain: 1 },
    mix: { drums: 0.8, bass: 0.8, chords: 0.7, melody: 0.75, vocal: 0.9 },
    arrange: { length: 'medium' },
  };
  song.melody.notes = makeMelody(song, seed);
  return song;
}
export function patternGrid(kit, beat) {
  const k = KITS[kit] || KITS.pop;
  const rows = k.beats[((beat % k.beats.length) + k.beats.length) % k.beats.length];
  return rows.map((r) => r.split('').map((c) => (c === 'x' ? 2 : c === 'o' ? 1 : 0)));
}
// Changing the vibe keeps the tune's shape, moved into the new key.
export function applyVibe(song, vibeId) {
  const v = VIBES[vibeId];
  if (!v) return song;
  const keepTune = song.melody.notes.length > 0;
  Object.assign(song, { vibe: vibeId, root: v.root, scale: v.scale, bpm: v.bpm });
  song.drums = { kit: v.kit, beat: 0, grid: patternGrid(v.kit, 0) };
  song.bass = { style: v.bass, sound: v.bassSound };
  song.chords = { prog: v.prog, sound: v.chordSound, style: v.chordStyle, custom: null };
  song.melody.sound = v.lead;
  if (!keepTune) song.melody.notes = makeMelody(song, song.seed);
  return song;
}

// A simple, singable tune: chord notes on strong beats, small steps in between, ending at home.
export function makeMelody(song, seed) {
  const r = rng(seed * 7919 + 13);
  const rhythms = [
    [[0, 2], [2, 2], [4, 4], [8, 2], [10, 2], [12, 4]],
    [[0, 3], [3, 3], [6, 2], [8, 4], [12, 2], [14, 2]],
    [[0, 4], [4, 2], [6, 2], [8, 6]],
    [[2, 2], [4, 2], [6, 2], [8, 2], [10, 2], [12, 4]],
    [[0, 2], [2, 1], [3, 3], [6, 2], [8, 2], [10, 6]],
  ];
  const prog = progOf(song);
  const sc = scaleOf(song);
  const motif = rhythms[Math.floor(r() * rhythms.length)];
  const notes = [];
  let row = 7 + Math.floor(r() * 3);
  for (let bar = 0; bar < BARS; bar++) {
    const rh = bar === 3 ? rhythms[2] : bar === 2 && r() < 0.5 ? rhythms[Math.floor(r() * rhythms.length)] : motif;
    const pcs = chordPcs(song, prog[bar]);
    rh.forEach(([s, l], i) => {
      const strong = s % 8 === 0;
      if (strong) {
        // nearest chord note to where the tune is now
        let best = row, bestD = 99;
        for (let cand = 3; cand <= 12; cand++) {
          const pc = (song.root + sc[cand % 7]) % 12;
          if (!pcs.includes(pc)) continue;
          const d = Math.abs(cand - row) + r() * 1.5;
          if (d < bestD) { bestD = d; best = cand; }
        }
        row = best;
      } else {
        const moves = [-2, -1, -1, 1, 1, 2, 0];
        row = clamp(row + moves[Math.floor(r() * moves.length)], 3, 12);
      }
      if (bar === 3 && i === rh.length - 1) row = row >= 10 ? 14 : 7; // land on home note
      notes.push({ s: bar * STEPS + s, r: row, l });
    });
  }
  return notes;
}

// ---------- sound making ----------
let noiseState = 1;
function noiseSeed(n) { noiseState = (n * 2654435761) >>> 0 || 1; }
function noise() {
  let s = noiseState; s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; noiseState = s;
  return s / 2147483648 - 1;
}
function polyblep(t, dt) {
  if (t < dt) { t /= dt; return t + t - t * t - 1; }
  if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; }
  return 0;
}
// State-variable lowpass (trapezoidal). set() once per block, run() per sample.
function lowpass() {
  let ic1 = 0, ic2 = 0, a1 = 0, a2 = 0, a3 = 0;
  return {
    set(fc, sr, res = 0) {
      const g = Math.tan(Math.PI * clamp(fc, 20, sr * 0.45) / sr), k = 2 - 2 * clamp(res, 0, 0.95);
      a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2;
    },
    run(x) {
      const v3 = x - ic2, v1 = a1 * ic1 + a2 * v3, v2 = ic2 + a2 * ic1 + a3 * v3;
      ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; return v2;
    },
  };
}
function highpass1(fc, sr) {
  const a = 1 / (1 + 2 * Math.PI * fc / sr); let y = 0, px = 0;
  return (x) => { y = a * (y + x - px); px = x; return y; };
}

// Drums: row 0 boom, 1 clap, 2 tick, 3 shake. Writes into out at sample i0.
export function drumHit(out, sr, i0, kit, row, vel, seed) {
  noiseSeed(seed + row * 977 + 1);
  const dec = (t, k) => Math.exp(-t * k);
  let len, f;
  if (row === 0) {
    const desert = kit === 'desert', soft = kit === 'lofi' || kit === 'boombap';
    len = Math.floor(sr * (kit === 'dance' ? 0.55 : 0.42));
    let ph = 0;
    for (let n = 0; n < len && i0 + n < out.length; n++) {
      const t = n / sr;
      const fr = desert ? 92 + 50 * dec(t, 22) : soft ? 52 + 95 * dec(t, 24) : 47 + 125 * dec(t, 30);
      ph += fr / sr;
      let y = Math.sin(2 * Math.PI * ph) * dec(t, desert ? 6.5 : kit === 'dance' ? 4.6 : 6.5);
      if (desert) y += 0.35 * Math.sin(4 * Math.PI * ph) * dec(t, 14);
      if (n < sr * 0.004) y += noise() * 0.4 * (1 - n / (sr * 0.004));
      if (soft) y = Math.tanh(y * 1.6) * 0.85;
      out[i0 + n] += y * vel * 0.95;
    }
    return;
  }
  if (row === 1) {
    len = Math.floor(sr * 0.3);
    const hp = highpass1(kit === 'lofi' ? 400 : 900, sr), lp = lowpass();
    lp.set(kit === 'lofi' ? 3500 : kit === 'desert' ? 9000 : 7000, sr);
    let ph = 0;
    for (let n = 0; n < len && i0 + n < out.length; n++) {
      const t = n / sr;
      let y;
      if (kit === 'dance') {
        const burst = (t < 0.01 ? dec(t, 300) : 0) + (t >= 0.01 && t < 0.02 ? dec(t - 0.01, 300) : 0) + (t >= 0.02 ? dec(t - 0.02, 15) : 0);
        y = lp.run(hp(noise())) * burst * 1.2;
      } else if (kit === 'desert') {
        ph += (680 + 120 * dec(t, 60)) / sr;
        y = Math.sin(2 * Math.PI * ph) * dec(t, 38) * 0.55 + lp.run(hp(noise())) * dec(t, 45) * 0.7;
      } else {
        ph += (190 + 40 * dec(t, 40)) / sr;
        y = Math.sin(2 * Math.PI * ph) * dec(t, 22) * 0.5 + lp.run(hp(noise())) * dec(t, kit === 'boombap' ? 15 : 18) * 0.85;
      }
      out[i0 + n] += y * vel * 0.8;
    }
    return;
  }
  if (row === 2) {
    const open = kit === 'dance';
    len = Math.floor(sr * (open ? 0.32 : 0.12));
    const hp = highpass1(kit === 'lofi' ? 5000 : 7000, sr);
    for (let n = 0; n < len && i0 + n < out.length; n++) {
      const t = n / sr;
      let y = hp(noise()) * dec(t, open ? 11 : 48);
      if (kit === 'desert') y += (Math.sin(2 * Math.PI * 6100 * t) + Math.sin(2 * Math.PI * 8300 * t)) * 0.18 * dec(t, 22);
      out[i0 + n] += y * vel * (kit === 'lofi' ? 0.3 : 0.38);
    }
    return;
  }
  // row 3: shaker (desert: small high drum)
  len = Math.floor(sr * 0.14);
  const hp = highpass1(4500, sr);
  let ph = 0;
  for (let n = 0; n < len && i0 + n < out.length; n++) {
    const t = n / sr;
    let y;
    if (kit === 'desert') { ph += 430 / sr; y = Math.sin(2 * Math.PI * ph) * dec(t, 34) * 0.6 + hp(noise()) * dec(t, 50) * 0.3; }
    else { const env = t < 0.012 ? t / 0.012 : dec(t - 0.012, 40); y = hp(noise()) * env * 0.42; }
    out[i0 + n] += y * vel * 0.7;
  }
}

// Pitched notes. kind: keys, pad, pluck, bells, synth, whistle, deep, buzzy.
export function toneNote(out, sr, i0, dur, midi, vel, kind, seed = 1) {
  const f = mtof(midi);
  const rel = kind === 'pad' ? 0.5 : kind === 'keys' ? 0.25 : kind === 'bells' ? 1.4 : kind === 'pluck' ? 0.9 : 0.09;
  const len = Math.min(out.length - i0, Math.floor(sr * (dur + rel)));
  if (len <= 0) return;
  const durN = dur * sr;
  const lp = lowpass();
  if (kind === 'pluck') {
    // Karplus-Strong string
    const N = Math.max(2, Math.round(sr / f));
    const buf = new Float32Array(N);
    noiseSeed(seed + midi * 31);
    let prev = 0;
    for (let i = 0; i < N; i++) { const x = noise(); buf[i] = 0.55 * x + 0.45 * prev; prev = buf[i]; }
    const damp = 0.996 - Math.max(0, (midi - 60)) * 0.0004;
    let p = 0;
    for (let n = 0; n < len; n++) {
      const a = buf[p], b = buf[(p + 1) % N];
      buf[p] = (a + b) * 0.5 * (n > durN ? 0.985 : damp);
      p = (p + 1) % N;
      out[i0 + n] += a * vel * 0.55;
    }
    return;
  }
  let ph = 0, ph2 = 0, ph3 = 0, mph = 0;
  for (let n = 0; n < len; n++) {
    const t = n / sr;
    const relEnv = n > durN ? Math.exp(-(n - durN) / sr / (rel * 0.35)) : 1;
    let y = 0, env = 1;
    switch (kind) {
      case 'keys': {
        ph += f / sr;
        env = Math.min(1, t / 0.004) * Math.exp(-t * 1.6);
        const w = 2 * Math.PI * ph;
        y = Math.sin(w) + 0.4 * Math.sin(2 * w) * Math.exp(-t * 3) + 0.18 * Math.sin(3 * w) * Math.exp(-t * 5) + 0.07 * Math.sin(5 * w) * Math.exp(-t * 9);
        y *= 0.32; break;
      }
      case 'pad': {
        if ((n & 15) === 0) lp.set(900 + 700 * Math.min(1, t / 0.6), sr, 0.2);
        const dt = f / sr;
        ph = (ph + dt * 1.004) % 1; ph2 = (ph2 + dt * 0.996) % 1; ph3 = (ph3 + dt * 0.5) % 1;
        const s = (2 * ph - 1 - polyblep(ph, dt * 1.004)) + (2 * ph2 - 1 - polyblep(ph2, dt * 0.996)) + 0.6 * (2 * ph3 - 1 - polyblep(ph3, dt * 0.5));
        env = Math.min(1, t / 0.28);
        y = lp.run(s) * 0.16; break;
      }
      case 'bells': {
        mph += (f * 3.5) / sr; ph += f / sr;
        y = Math.sin(2 * Math.PI * ph + 1.8 * Math.exp(-t * 2.5) * Math.sin(2 * Math.PI * mph));
        env = Math.min(1, t / 0.002) * Math.exp(-t * 1.7);
        y *= 0.3; break;
      }
      case 'synth': {
        const vib = 1 + (t > 0.25 ? 0.004 * Math.sin(2 * Math.PI * 5.5 * t) : 0);
        const dt = (f * vib) / sr;
        ph = (ph + dt) % 1; ph2 = (ph2 + dt * 1.003) % 1;
        const saw = 2 * ph - 1 - polyblep(ph, dt);
        let sq = (ph2 < 0.5 ? 1 : -1) + polyblep(ph2, dt) - polyblep((ph2 + 0.5) % 1, dt);
        if ((n & 15) === 0) lp.set(1200 + 2600 * Math.exp(-t * 4), sr, 0.3);
        env = Math.min(1, t / 0.008) * (0.75 + 0.25 * Math.exp(-t * 5));
        y = lp.run(0.6 * saw + 0.4 * sq) * 0.26; break;
      }
      case 'whistle': {
        const vib = 1 + (t > 0.18 ? 0.006 * Math.sin(2 * Math.PI * 5 * t) : 0);
        ph += (f * 2 * vib) / sr; // one octave up, like a whistle
        if ((n & 15) === 0) lp.set(3000, sr);
        env = Math.min(1, t / 0.035);
        y = (Math.sin(2 * Math.PI * ph) + 0.06 * Math.sin(4 * Math.PI * ph)) * 0.3 + lp.run(noise()) * 0.02;
        break;
      }
      case 'deep': {
        ph += f / sr; ph2 = (ph2 + f / sr) % 1;
        if ((n & 15) === 0) lp.set(420, sr);
        env = Math.min(1, t / 0.005) * (0.7 + 0.3 * Math.exp(-t * 6));
        y = Math.sin(2 * Math.PI * ph) * 0.55 + lp.run(2 * ph2 - 1) * 0.35;
        y *= 0.85; break;
      }
      case 'buzzy': {
        const dt = f / sr; ph = (ph + dt) % 1;
        if ((n & 15) === 0) lp.set(220 + 1500 * Math.exp(-t * 9), sr, 0.55);
        env = Math.min(1, t / 0.004) * (0.8 + 0.2 * Math.exp(-t * 4));
        y = Math.tanh(lp.run(2 * ph - 1 - polyblep(ph, dt)) * 1.6) * 0.5; break;
      }
      default: ph += f / sr; y = Math.sin(2 * Math.PI * ph) * 0.3;
    }
    out[i0 + n] += y * env * relEnv * vel;
  }
}

// ---------- parts ----------
function stepStart(song, sr, step) {
  const sw = (KITS[song.drums.kit] || KITS.pop).swing;
  const st = stepSec(song.bpm);
  return Math.round(sr * (step * st + (step % 2 === 1 ? sw * st : 0)));
}
function partLen(song, sr) { return Math.ceil(sr * (loopSec(song.bpm) + TAIL)); }

export function renderDrums(song, sr, rowsMask = [1, 1, 1, 1]) {
  const out = new Float32Array(partLen(song, sr));
  const g = song.drums.grid;
  const r = rng(song.seed + 101);
  for (let bar = 0; bar < BARS; bar++)
    for (let s = 0; s < STEPS; s++)
      for (let row = 0; row < 4; row++) {
        const v = g[row][s];
        if (!v || !rowsMask[row]) continue;
        const vel = (v === 2 ? 1 : 0.5) * (0.93 + r() * 0.1);
        drumHit(out, sr, stepStart(song, sr, bar * STEPS + s), song.drums.kit, row, vel, bar * 131 + s * 7);
      }
  return out;
}

function bassMidi(song, deg, kind) {
  const sc = scaleOf(song);
  const pc = (song.root + sc[deg % 7]) % 12;
  const root = 38 + ((pc - 2 + 12) % 12);
  if (kind === 'o') return root + 12;
  if (kind === 'f') { const fpc = (song.root + sc[(deg + 4) % 7]) % 12; const m = 38 + ((fpc - 2 + 12) % 12); return m < root ? m + 12 : m; }
  return root;
}
export function bassNotes(song) {
  const pat = BASS_STYLES[song.bass.style] || [];
  const prog = progOf(song), notes = [];
  for (let bar = 0; bar < BARS; bar++)
    for (const [s, l, k] of pat) notes.push({ s: bar * STEPS + s, l, m: bassMidi(song, prog[bar], k) });
  return notes;
}
export function renderBass(song, sr) {
  const out = new Float32Array(partLen(song, sr));
  const st = stepSec(song.bpm);
  for (const n of bassNotes(song)) toneNote(out, sr, stepStart(song, sr, n.s), n.l * st * 0.92, n.m, 0.9, song.bass.sound);
  return out;
}

export function voicing(pcs, center = 62) {
  return pcs.map((pc) => { let m = pc + 48; while (m < center - 6) m += 12; return m; }).sort((a, b) => a - b);
}
export function chordNotes(song) {
  const prog = progOf(song), notes = [];
  const pulse = [[0, 3], [3, 3], [6, 2], [8, 3], [11, 3], [14, 2]];
  for (let bar = 0; bar < BARS; bar++) {
    const v = voicing(chordPcs(song, prog[bar]));
    const b = bar * STEPS;
    if (song.chords.style === 'hold') v.forEach((m) => notes.push({ s: b, l: 16, m }));
    else if (song.chords.style === 'pulse') pulse.forEach(([s, l]) => v.forEach((m) => notes.push({ s: b + s, l, m })));
    else {
      const seq = [v[0], v[1], v[2], v[0] + 12, v[2], v[1], v[2], v[0] + 12];
      seq.forEach((m, i) => notes.push({ s: b + i * 2, l: 3, m }));
    }
  }
  return notes;
}
export function renderChords(song, sr) {
  const out = new Float32Array(partLen(song, sr));
  const st = stepSec(song.bpm);
  const vel = song.chords.style === 'arp' ? 0.8 : 0.55;
  chordNotes(song).forEach((n, i) => toneNote(out, sr, stepStart(song, sr, n.s), n.l * st * 0.95, n.m, vel, song.chords.sound, i + 1));
  return out;
}
export function renderMelody(song, sr) {
  const out = new Float32Array(partLen(song, sr));
  const st = stepSec(song.bpm);
  song.melody.notes.forEach((n, i) => toneNote(out, sr, stepStart(song, sr, n.s), n.l * st * 0.9, rowMidi(song, n.r), 0.85, song.melody.sound, i + 7));
  return out;
}
// Voice part: the take moved by the timing nudge, with an optional echo.
export function renderVocal(song, sr, take) {
  const out = new Float32Array(partLen(song, sr));
  if (!take) return out;
  const shift = Math.round((song.vocal.shift || 0) / 1000 * sr);
  const L = Math.min(take.length, Math.ceil(sr * loopSec(song.bpm)));
  for (let i = 0; i < L; i++) { const j = i - shift; if (j >= 0 && j < out.length) out[j] += take[i]; }
  if (song.vocal.echo) {
    const d = Math.round(stepSec(song.bpm) * 3 * sr); // echo after three steps
    const lp = lowpass(); lp.set(2500, sr);
    for (let i = d; i < out.length; i++) out[i] += lp.run(out[i - d]) * 0.32;
  }
  return out;
}

// Schroeder-style room reverb on a mono send.
function reverb(x, sr, wet = 0.2) {
  const sc = sr / 44100;
  const combs = [1116, 1188, 1277, 1356].map((d) => ({ b: new Float32Array(Math.round(d * sc)), i: 0, z: 0 }));
  const aps = [556, 441].map((d) => ({ b: new Float32Array(Math.round(d * sc)), i: 0 }));
  const y = new Float32Array(x.length);
  for (let n = 0; n < x.length; n++) {
    let s = 0;
    const inp = x[n] * 0.25;
    for (const c of combs) {
      const o = c.b[c.i]; c.z = o * 0.75 + c.z * 0.25; c.b[c.i] = inp + c.z * 0.8; c.i = (c.i + 1) % c.b.length; s += o;
    }
    for (const a of aps) { const o = a.b[a.i]; const v = s + o * 0.5; a.b[a.i] = v; a.i = (a.i + 1) % a.b.length; s = o - v * 0.5; }
    y[n] = s * wet;
  }
  return y;
}

// Renderer keeps finished parts and only remakes the part that changed.
export class Renderer {
  constructor(sr) { this.sr = sr; this.cache = new Map(); }
  part(name, song, take, takeId) {
    const s = song;
    const keyParts = {
      drums: [s.bpm, s.drums, s.seed],
      bass: [s.bpm, s.root, s.scale, s.bass, s.chords.prog, s.chords.custom, s.drums.kit],
      chords: [s.bpm, s.root, s.scale, s.chords, s.drums.kit],
      melody: [s.bpm, s.root, s.scale, s.melody, s.drums.kit],
      vocal: [s.bpm, s.vocal.shift, s.vocal.echo, takeId || 0, take ? take.length : 0],
    }[name];
    const key = name + JSON.stringify(keyParts);
    const hit = this.cache.get(name);
    if (hit && hit.key === key) return hit.buf;
    const sr = this.sr;
    const buf = name === 'drums' ? renderDrums(s, sr) : name === 'bass' ? renderBass(s, sr)
      : name === 'chords' ? renderChords(s, sr) : name === 'melody' ? renderMelody(s, sr) : renderVocal(s, sr, take);
    this.cache.set(name, { key, buf });
    return buf;
  }
  parts(song, take, takeId) {
    const p = {};
    for (const n of ['drums', 'bass', 'chords', 'melody', 'vocal']) p[n] = this.part(n, song, n === 'vocal' ? take : null, takeId);
    return p;
  }
}

const PART_GAIN = { drums: 0.9, bass: 0.75, chords: 0.6, melody: 0.55, vocal: 1.0 };
const SEND = { drums: 0.05, bass: 0, chords: 0.5, melody: 0.45, vocal: 0.45 };
function gainOf(song, name, mute) {
  if (mute && mute[name]) return 0;
  if (name === 'vocal' && !song.vocal.on) return 0;
  if (name === 'bass' && song.bass.style === 'off') return 0;
  return (song.mix[name] ?? 0.8) * PART_GAIN[name];
}
function master(x) { for (let i = 0; i < x.length; i++) x[i] = Math.tanh(x[i] * 0.95); return x; }

// One loop that repeats without a gap: ring-outs wrap to the start.
export function mixLoop(parts, song, sr, mute) {
  const L = Math.round(sr * loopSec(song.bpm));
  const dry = new Float32Array(L * 2), send = new Float32Array(L * 2);
  for (const name of Object.keys(parts)) {
    const g = gainOf(song, name, mute); if (!g) continue;
    const p = parts[name], sg = g * SEND[name];
    for (let i = 0; i < p.length; i++) {
      const v = p[i] * g;
      for (let k = 0; k < 2; k++) {
        const j = (i + k * L) % (L * 2);
        dry[j] += v; send[j] += p[i] * sg;
      }
    }
  }
  const rv = reverb(send, sr, 0.9);
  const out = new Float32Array(L);
  for (let i = 0; i < L; i++) out[i] = dry[L + i] + rv[L + i];
  return master(out);
}

export const LENGTHS = { short: 2, medium: 4, long: 6 };
// The whole song: a soft start (beat and chords), the full loop a few times, and a closing chord.
export function mixSong(parts, song, sr, mute) {
  const L = Math.round(sr * loopSec(song.bpm));
  const reps = LENGTHS[song.arrange.length] || 4;
  const end = renderEnding(song, sr);
  const total = L * (reps + 1) + end.length;
  const dry = new Float32Array(total), send = new Float32Array(total);
  const add = (name, buf, at, g) => {
    if (!g) return;
    const sg = g * SEND[name];
    for (let i = 0; i < buf.length && at + i < total; i++) { dry[at + i] += buf[i] * g; send[at + i] += buf[i] * sg; }
  };
  add('drums', parts.drums, 0, gainOf(song, 'drums', mute) * 0.8);
  add('chords', parts.chords, 0, gainOf(song, 'chords', mute));
  for (let k = 1; k <= reps; k++)
    for (const name of Object.keys(parts)) add(name, parts[name], k * L, gainOf(song, name, mute));
  for (let i = 0; i < end.length; i++) { const at = L * (reps + 1) + i; dry[at] += end[i]; send[at] += end[i] * 0.4; }
  const rv = reverb(send, sr, 0.9);
  for (let i = 0; i < total; i++) dry[i] += rv[i];
  // gentle fade on the last second
  const fade = Math.min(total, sr);
  for (let i = 0; i < fade; i++) dry[total - 1 - i] *= i / fade;
  return master(dry);
}
function renderEnding(song, sr) {
  const out = new Float32Array(Math.ceil(sr * 3.2));
  const deg = progOf(song)[0];
  if (gainOf(song, 'chords')) voicing(chordPcs(song, deg)).forEach((m, i) => toneNote(out, sr, 0, 2.2, m, 0.5 * gainOf(song, 'chords') / 0.6, song.chords.sound === 'pluck' ? 'keys' : song.chords.sound, i + 1));
  if (gainOf(song, 'bass')) toneNote(out, sr, 0, 1.6, bassMidi(song, deg, 'r'), 0.8 * gainOf(song, 'bass'), song.bass.sound);
  if (gainOf(song, 'drums')) drumHit(out, sr, 0, song.drums.kit, 0, gainOf(song, 'drums'), 5);
  if (gainOf(song, 'melody')) toneNote(out, sr, 0, 1.4, rowMidi(song, 7), 0.6 * gainOf(song, 'melody'), song.melody.sound, 3);
  return out;
}

// A single sound for tap previews.
export function previewDrum(song, sr, row) {
  const out = new Float32Array(Math.ceil(sr * 0.6));
  drumHit(out, sr, 0, song.drums.kit, row, 0.9, 3);
  return out;
}
export function previewTone(sr, midi, kind, dur = 0.35) {
  const out = new Float32Array(Math.ceil(sr * (dur + 1.5)));
  toneNote(out, sr, 0, dur, midi, 0.8, kind, 2);
  return out;
}
export function previewChord(song, sr, deg) {
  const out = new Float32Array(Math.ceil(sr * 2.2));
  voicing(chordPcs(song, deg)).forEach((m, i) => toneNote(out, sr, 0, 0.9, m, 0.55, song.chords.sound, i + 1));
  return out;
}

// ---------- voice tools ----------
export function resample(x, srIn, srOut) {
  if (srIn === srOut) return Float32Array.from(x);
  const n = Math.floor(x.length * srOut / srIn), y = new Float32Array(n), r = srIn / srOut;
  for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; }
  return y;
}
// Low-cut, peak-normalise and quiet the very start and end of a take.
export function cleanTake(x, sr) {
  const hp = highpass1(90, sr), y = new Float32Array(x.length);
  let peak = 0;
  for (let i = 0; i < x.length; i++) { y[i] = hp(x[i]); peak = Math.max(peak, Math.abs(y[i])); }
  const g = peak > 1e-4 ? 0.8 / peak : 1;
  const f = Math.floor(sr * 0.01);
  for (let i = 0; i < y.length; i++) y[i] *= g * Math.min(1, i / f, (y.length - 1 - i) / f);
  return y;
}

// Pitch per 10 ms frame (YIN on a 16 kHz copy). Returns f0 (0 = no clear pitch), rms and frame time.
export function pitchTrack(x, sr) {
  const ds = Math.max(1, Math.floor(sr / 16000));
  const sr2 = sr / ds;
  const n2 = Math.floor(x.length / ds), y = new Float32Array(n2);
  for (let i = 0; i < n2; i++) { let s = 0; for (let k = 0; k < ds; k++) s += x[i * ds + k]; y[i] = s / ds; }
  const hop = Math.round(sr2 * 0.01), W = Math.round(sr2 * 0.032);
  const tMin = Math.floor(sr2 / 900), tMax = Math.ceil(sr2 / 65);
  const frames = Math.max(0, Math.floor((n2 - W - tMax) / hop) + 1);
  const f0 = new Float32Array(frames), rms = new Float32Array(frames), clarity = new Float32Array(frames);
  const d = new Float32Array(tMax + 2);
  for (let fi = 0; fi < frames; fi++) {
    const o = fi * hop;
    let e = 0; for (let i = 0; i < W; i++) e += y[o + i] * y[o + i];
    rms[fi] = Math.sqrt(e / W);
    d[0] = 1; let run = 0;
    for (let tau = 1; tau <= tMax; tau++) {
      let s = 0;
      for (let i = 0; i < W; i++) { const v = y[o + i] - y[o + i + tau]; s += v * v; }
      run += s; d[tau] = run > 0 ? (s * tau) / run : 1;
    }
    let best = -1;
    for (let tau = tMin; tau <= tMax; tau++) {
      if (d[tau] < 0.15) { while (tau + 1 <= tMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
    }
    if (best < 0) { let m = 1; for (let tau = tMin; tau <= tMax; tau++) if (d[tau] < m) { m = d[tau]; best = tau; } if (m > 0.3) best = -1; }
    if (best > 0) {
      const a = d[best - 1], b = d[best], c = d[best + 1] ?? b;
      const den = a - 2 * b + c, shift = den ? 0.5 * (a - c) / den : 0;
      f0[fi] = sr2 / (best + clamp(shift, -1, 1));
      clarity[fi] = 1 - b;
    }
  }
  // drop very quiet frames
  const sorted = Array.from(rms).sort((p, q) => p - q);
  const loud = sorted[Math.floor(sorted.length * 0.95)] || 0;
  const gate = Math.max(0.004, loud * 0.12);
  for (let i = 0; i < frames; i++) if (rms[i] < gate) f0[i] = 0;
  return { f0, rms, clarity, hop: hop / sr2, offset: W / 2 / sr2 };
}

// Nearest note of the song's scale to a (fractional) MIDI pitch.
export function snapToScale(m, root, scale) {
  const sc = SCALES[scale] || SCALES.major;
  let best = Math.round(m), bd = 99;
  for (let k = Math.floor(m) - 2; k <= Math.ceil(m) + 2; k++) {
    if (!sc.includes(((k - root) % 12 + 12) % 12)) continue;
    const dd = Math.abs(k - m); if (dd < bd) { bd = dd; best = k; }
  }
  return best;
}

// Auto-tune: moves each sung moment onto the nearest note of the song's scale (pitch-synchronous overlap-add).
export const TUNE_MODES = { off: null, natural: { tau: 0.05, amt: 0.9 }, strong: { tau: 0.025, amt: 1 }, robot: { tau: 0, amt: 1 } };
export function tuneCurve(track, song, mode) {
  const cfg = TUNE_MODES[mode];
  const n = track.f0.length, ratio = new Float32Array(n).fill(1), target = new Float32Array(n);
  if (!cfg) return { ratio, target };
  let cur = 0, corr = 0;
  const a = cfg.tau > 0 ? Math.exp(-track.hop / cfg.tau) : 0;
  for (let i = 0; i < n; i++) {
    const f = track.f0[i];
    if (!f) { cur = 0; target[i] = 0; corr *= a; continue; }
    const m = ftom(f);
    if (!cur || Math.abs(m - cur) > 0.7) cur = snapToScale(m, song.root, song.scale);
    target[i] = cur;
    const want = (cur - m) * cfg.amt;
    corr = a * corr + (1 - a) * want;
    ratio[i] = Math.pow(2, corr / 12);
  }
  return { ratio, target };
}
export function psola(x, sr, track, ratioFrames) {
  const N = x.length, y = new Float32Array(N), wsum = new Float32Array(N);
  const frameAt = (t) => clamp(Math.floor((t / sr - track.offset) / track.hop), 0, track.f0.length - 1);
  const marks = [];
  let t = 0;
  while (t < N) {
    const fi = frameAt(t), f = track.f0.length ? track.f0[fi] : 0;
    const P = f ? sr / f : Math.round(sr * 0.006);
    marks.push({ t: Math.round(t), P: Math.round(P), v: !!f });
    let next = t + P;
    if (f) { // keep marks on waveform peaks so grains line up
      let bi = Math.round(next), bv = -Infinity;
      for (let k = Math.round(t + P * 0.8); k <= Math.round(t + P * 1.2) && k < N; k++) { const a = x[k]; if (a > bv) { bv = a; bi = k; } }
      next = Math.max(t + P * 0.8, bi);
    }
    t = next;
  }
  let ts = 0, k = 0;
  while (ts < N && marks.length) {
    while (k + 1 < marks.length && Math.abs(marks[k + 1].t - ts) <= Math.abs(marks[k].t - ts)) k++;
    const m = marks[k], P = m.P;
    const r = m.v ? ratioFrames[frameAt(ts)] || 1 : 1;
    const c = Math.round(ts);
    for (let j = -P; j <= P; j++) {
      const src = m.t + j, dst = c + j;
      if (src < 0 || src >= N || dst < 0 || dst >= N) continue;
      const w = 0.5 + 0.5 * Math.cos(Math.PI * j / P);
      y[dst] += x[src] * w; wsum[dst] += w;
    }
    ts += m.v ? P / r : P;
  }
  for (let i = 0; i < N; i++) y[i] = wsum[i] > 0.2 ? y[i] / wsum[i] : y[i] / 0.2;
  return y;
}
export function autotune(x, sr, song, mode, track) {
  if (!TUNE_MODES[mode]) return Float32Array.from(x);
  const tr = track || pitchTrack(x, sr);
  return psola(x, sr, tr, tuneCurve(tr, song, mode).ratio);
}

// ---------- humming to a song ----------
export function median(a) { if (!a.length) return 0; const s = [...a].sort((p, q) => p - q); return s[Math.floor(s.length / 2)]; }
// Finds the key, the notes on the step grid, and chords that fit them.
export function humToSong(x, sr, bpm, opts = {}) {
  const tr = pitchTrack(x, sr);
  const midi = Array.from(tr.f0, (f) => (f ? ftom(f) : 0));
  // 1. smooth tiny glitches
  const sm = midi.map((m, i) => { if (!m) return 0; const w = midi.slice(Math.max(0, i - 2), i + 3).filter(Boolean); return median(w); });
  const voiced = sm.filter(Boolean);
  if (voiced.length < 15) return { ok: false, reason: 'quiet' };
  // 2. people rarely hum exactly in tune with a piano: find their own tuning
  let cs = 0, sn = 0;
  for (const m of voiced) { const a = 2 * Math.PI * (m - Math.round(m)); cs += Math.cos(a); sn += Math.sin(a); }
  const tune = Math.atan2(sn, cs) / (2 * Math.PI);
  // 3. key: the scale that covers the most hummed time
  const w = new Float32Array(12);
  for (const m of voiced) w[((Math.round(m - tune) % 12) + 12) % 12] += 1;
  let best = { score: -1, root: 0, scale: 'major' };
  for (const scale of ['major', 'minor'])
    for (let root = 0; root < 12; root++) {
      const sc = SCALES[scale];
      let s = 0; for (const iv of sc) s += w[(root + iv) % 12];
      s += 0.6 * w[root] + 0.3 * w[(root + 7) % 12] + (scale === 'major' ? 0.01 : 0);
      if (s > best.score) best = { score: s, root, scale };
    }
  if (opts.key) best = { score: 0, root: opts.key.root, scale: opts.key.scale };
  const song = { root: best.root, scale: best.scale };
  // 4. notes on the 16-step grid
  const st = stepSec(bpm), steps = Math.min(LOOP, Math.floor((x.length / sr) / st));
  const stepInfo = [];
  for (let s = 0; s < steps; s++) {
    const a = Math.floor((s * st - tr.offset) / tr.hop), b = Math.floor(((s + 1) * st - tr.offset) / tr.hop);
    const fr = [], en = [];
    for (let i = Math.max(0, a); i < Math.min(sm.length, b); i++) { en.push(tr.rms[i]); if (sm[i]) fr.push(sm[i] - tune); }
    const total = Math.max(1, b - a);
    // loudness right around the start of the step, to spot a fresh note on the same pitch
    const c0 = Math.floor((s * st - 0.07 - tr.offset) / tr.hop), c1 = Math.floor((s * st + 0.05 - tr.offset) / tr.hop);
    let dip = Infinity; for (let i = Math.max(0, c0); i < Math.min(tr.rms.length, c1); i++) dip = Math.min(dip, tr.rms[i]);
    stepInfo.push({ on: fr.length / total >= 0.45, m: median(fr), e: en.length ? Math.max(...en) : 0, dip });
  }
  // fit everything into the tune grid's range by whole octaves
  const base = melodyBase(best.root);
  const ms = stepInfo.filter((s) => s.on).map((s) => s.m);
  let oct = 0, bestFit = -1;
  for (let k = -3; k <= 3; k++) {
    const fit = ms.filter((m) => m + 12 * k >= base - 0.5 && m + 12 * k <= base + 24.5).length - Math.abs(median(ms) + 12 * k - (base + 5)) * 0.01;
    if (fit > bestFit + 1e-6) { bestFit = fit; oct = k; }
  }
  const rowOf = (m) => {
    const snapped = snapToScale(m + 12 * oct, best.root, best.scale);
    const sc = SCALES[best.scale];
    let rel = snapped - base, octs = Math.floor(rel / 12), pc = ((rel % 12) + 12) % 12;
    let r = octs * 7 + sc.indexOf(pc);
    return clamp(r, 0, ROWS - 1);
  };
  const notes = [];
  let cur = null;
  stepInfo.forEach((s, i) => {
    if (!s.on) { cur = null; return; }
    const r = rowOf(s.m);
    const prev = stepInfo[i - 1];
    const newHit = prev && prev.on && s.dip < Math.min(prev.e, s.e) * 0.3; // volume dipped: a new note on the same pitch
    if (cur && cur.r === r && !newHit) { cur.l++; return; }
    cur = { s: i, r, l: 1 };
    notes.push(cur);
  });
  // very short blips between two longer notes are usually slides: fold them in
  const clean = notes.filter((n, i) => n.l > 1 || notes.length < 4 || !(notes[i - 1] && notes[i + 1] && notes[i - 1].s + notes[i - 1].l === n.s && n.s + 1 === notes[i + 1].s));
  const prog = fitChords({ root: best.root, scale: best.scale }, clean);
  return { ok: true, root: best.root, scale: best.scale, notes: clean, prog, tuneCents: Math.round(tune * 100), octave: oct, voicedFrames: voiced.length, track: tr };
}

// One chord per bar, picked so the tune's longest notes belong to it.
export function fitChords(song, notes) {
  const pool = song.scale === 'hijaz' ? [0, 1, 3, 6] : song.scale === 'minor' ? [0, 3, 4, 5, 2, 6] : [0, 3, 4, 5, 1, 2];
  const prior = { 0: 0.6, 3: 0.4, 4: 0.4, 5: 0.3, 1: 0.1, 2: 0.05, 6: 0.05 };
  const sc = scaleOf(song), base = melodyBase(song.root);
  const prog = [];
  for (let bar = 0; bar < BARS; bar++) {
    const inBar = notes.filter((n) => Math.floor(n.s / STEPS) === bar);
    let pick = bar === 0 ? 0 : prog[bar - 1], bestS = -1e9;
    for (const deg of pool) {
      const pcs = chordPcs(song, deg);
      let s = prior[deg] || 0;
      if (bar === 0 && deg === 0) s += 0.8;
      if (bar === 3 && (deg === 0 || deg === 4)) s += 0.3;
      if (bar > 0 && deg === prog[bar - 1]) s -= 0.4;
      for (const n of inBar) {
        const pc = (base + 12 * Math.floor(n.r / 7) + sc[n.r % 7]) % 12;
        const wgt = n.l * (n.s % 4 === 0 ? 1.5 : 1);
        s += pcs.includes(pc) ? (pc === pcs[0] ? 1.2 : 1) * wgt : -0.35 * wgt;
      }
      if (s > bestS) { bestS = s; pick = deg; }
    }
    prog.push(pick);
  }
  return prog;
}

// ---------- WAV ----------
export function wavBytes(x, sr) {
  const n = x.length, buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true);
  v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(clamp(x[i], -1, 1) * 32767), true);
  return new Uint8Array(buf);
}
