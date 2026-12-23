(() => {
  const FRUITS = [
    { name: "Cherry", r: 16, fill: ["#ff8a96", "#d7263d", "#8d1424"], leaf: "#3f8a45", score: 1 },
    { name: "Strawberry", r: 21, fill: ["#ff9aa4", "#e23b4a", "#9d1d2c"], leaf: "#3f8a45", score: 3 },
    { name: "Grape", r: 26, fill: ["#c9a0ea", "#7b4bb3", "#4b2a78"], leaf: "#4d8a3a", score: 6 },
    { name: "Clementine", r: 32, fill: ["#ffd08a", "#f08a24", "#b85a10"], leaf: "#3f8a45", score: 10 },
    { name: "Orange", r: 38, fill: ["#ffd27a", "#f4a024", "#c46a0c"], leaf: "#3f8a45", score: 15 },
    { name: "Apple", r: 45, fill: ["#ff9a8a", "#d64545", "#8d2424"], leaf: "#3f8a45", score: 21 },
    { name: "Pear", r: 52, fill: ["#e8f08a", "#b7c93a", "#7a8a1c"], leaf: "#3f8a45", score: 28 },
    { name: "Peach", r: 60, fill: ["#ffd2b0", "#f0a06a", "#c46a3a"], leaf: "#3f8a45", score: 36 },
    { name: "Pineapple", r: 69, fill: ["#ffe38a", "#e0b43a", "#a67a18"], leaf: "#3f8a45", score: 45 },
    { name: "Melon", r: 79, fill: ["#d8f0a0", "#8fbf4a", "#4f7a22"], leaf: "#2f6a32", score: 55 },
    { name: "Giant Watermelon", r: 92, fill: ["#8fd46a", "#3d9a4a", "#1f5a28"], leaf: "#2f6a32", score: 66 },
  ];
  const STORE = { best: "melondrop-best", fruit: "melondrop-highest", mute: "melondrop-mute" };
  const W = 420, H = 640;
  const BOX = { l: 28, r: 392, floor: 612, top: 18 };
  const DANGER_Y = 118;
  const DROP_Y = 62;
  const DROP_COOLDOWN = 350;
  const OVERFLOW_MS = 2500;
  const GRAVITY = 2100;
  const SUBSTEPS = 6;
  const SOLVER_ITERS = 5;

  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const nextCanvas = document.getElementById("nextCanvas");
  const nextCtx = nextCanvas.getContext("2d");
  const legendCanvas = document.getElementById("legendCanvas");
  const legendCtx = legendCanvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const muteBtn = document.getElementById("muteBtn");
  const shakeBtn = document.getElementById("shakeBtn");
  const popBtn = document.getElementById("popBtn");
  const warnEl = document.getElementById("warn");
  const overEl = document.getElementById("over");
  const overScore = document.getElementById("overScore");
  const overBest = document.getElementById("overBest");
  const overFruit = document.getElementById("overFruit");
  const fxLayer = document.getElementById("fxLayer");
  const hintEl = document.getElementById("hint");

  const state = {
    fruits: [],
    particles: [],
    nextTier: 0,
    holdTier: 0,
    aimX: W / 2,
    dropping: false,
    lastDrop: 0,
    score: 0,
    best: Number(localStorage.getItem(STORE.best) || 0),
    highest: Number(localStorage.getItem(STORE.fruit) || 0),
    combo: 0,
    comboUntil: 0,
    muted: localStorage.getItem(STORE.mute) === "1",
    over: false,
    overflow: 0,
    shakeReadyAt: 0,
    pops: 1,
    shake: 0,
    uid: 1,
    now: 0,
    pointerDown: false,
  };

  let audioCtx = null;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pickDropTier = () => Math.floor(Math.random() * 5);

  function persist() {
    if (state.score > state.best) {
      state.best = state.score;
      localStorage.setItem(STORE.best, String(state.best));
    }
    localStorage.setItem(STORE.fruit, String(state.highest));
    localStorage.setItem(STORE.mute, state.muted ? "1" : "0");
  }

  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }

  function tone({ freq = 440, dur = 0.12, type = "sine", gain = 0.08, slide = 0, delay = 0 }) {
    if (state.muted) return;
    const ac = ensureAudio();
    const t0 = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noiseThud(vol = 0.05) {
    if (state.muted) return;
    const ac = ensureAudio();
    const n = ac.createBuffer(1, ac.sampleRate * 0.08, ac.sampleRate);
    const data = n.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    const f = ac.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 420;
    src.buffer = n;
    g.gain.value = vol;
    src.connect(f).connect(g).connect(ac.destination);
    src.start();
  }

  const sfx = {
    drop() { tone({ freq: 280, dur: 0.09, type: "triangle", gain: 0.06, slide: -80 }); },
    bounce(speed) { if (speed > 80) noiseThud(clamp(speed / 4000, 0.02, 0.07)); },
    merge(tier, combo) {
      const base = 420 + tier * 38 + combo * 28;
      tone({ freq: base, dur: 0.14, type: "sine", gain: 0.08, slide: 90 });
      tone({ freq: base * 1.5, dur: 0.16, type: "triangle", gain: 0.04, delay: 0.03 });
    },
    fanfare() {
      [523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 0.28, type: "triangle", gain: 0.07, delay: i * 0.09 }));
    },
    pop() { tone({ freq: 180, dur: 0.1, type: "square", gain: 0.03, slide: -60 }); },
    over() { tone({ freq: 220, dur: 0.4, type: "sawtooth", gain: 0.04, slide: -120 }); },
  };

  function makeFruit(tier, x, y, extra = {}) {
    const spec = FRUITS[tier];
    return {
      id: state.uid++,
      tier,
      x, y,
      vx: extra.vx || 0,
      vy: extra.vy || 0,
      r: spec.r,
      mass: spec.r * spec.r,
      invMass: 1 / (spec.r * spec.r),
      angle: extra.angle || rand(-0.2, 0.2),
      omega: extra.omega || 0,
      sleep: 0,
      squash: 0,
      mood: 0,
      born: state.now,
      overflow: 0,
      held: !!extra.held,
    };
  }

  function resetGame() {
    state.fruits = [];
    state.particles = [];
    state.holdTier = pickDropTier();
    state.nextTier = pickDropTier();
    state.aimX = W / 2;
    state.score = 0;
    state.combo = 0;
    state.over = false;
    state.overflow = 0;
    state.shakeReadyAt = 0;
    state.pops = 1;
    state.lastDrop = 0;
    overEl.classList.remove("show");
    warnEl.classList.remove("show");
    hintEl.textContent = "Drag to aim, then release to drop.";
    updateHud();
    drawNext();
  }

  function updateHud() {
    scoreEl.textContent = String(state.score);
    bestEl.textContent = String(state.best);
    muteBtn.setAttribute("aria-pressed", state.muted ? "true" : "false");
    muteBtn.textContent = state.muted ? "🔇" : "🔊";
    const shakeLeft = Math.max(0, state.shakeReadyAt - state.now);
    shakeBtn.disabled = state.over || shakeLeft > 0;
    shakeBtn.querySelector("small").textContent = shakeLeft > 0 ? Math.ceil(shakeLeft / 1000) + "s" : "Ready";
    popBtn.disabled = state.over || state.pops <= 0;
    popBtn.querySelector("small").textContent = state.pops + " left";
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    canvas.style.width = rect.width + "px";
    canvas.style.height = rect.height + "px";
    nextCanvas.width = 140; nextCanvas.height = 140;
    legendCanvas.width = 180; legendCanvas.height = 462;
    drawNext();
    drawLegend();
  }

  function viewMetrics() {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / W, rect.height / H);
    return {
      rect,
      scale,
      ox: (rect.width - W * scale) / 2,
      oy: (rect.height - H * scale) / 2,
    };
  }

  function worldFromEvent(ev) {
    const view = viewMetrics();
    const x = (ev.clientX - view.rect.left - view.ox) / view.scale;
    return clamp(x, BOX.l + FRUITS[state.holdTier].r + 2, BOX.r - FRUITS[state.holdTier].r - 2);
  }

  function dropFruit() {
    if (state.over) return;
    const t = performance.now();
    if (t - state.lastDrop < DROP_COOLDOWN) return;
    state.lastDrop = t;
    const fruit = makeFruit(state.holdTier, state.aimX, DROP_Y, { vy: 40 });
    state.fruits.push(fruit);
    state.holdTier = state.nextTier;
    state.nextTier = pickDropTier();
    sfx.drop();
    drawNext();
    hintEl.textContent = "Match two of the same fruit to merge.";
  }

  function spawnBurst(x, y, color, n = 10) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2);
      const s = rand(40, 180);
      state.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40,
        life: rand(0.35, 0.7), max: 0.7, r: rand(2, 5), color,
      });
    }
  }

  function floatScore(x, y, text) {
    const view = viewMetrics();
    const el = document.createElement("div");
    el.className = "pop";
    el.textContent = text;
    el.style.left = view.ox + x * view.scale + "px";
    el.style.top = view.oy + y * view.scale + "px";
    fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 800);
  }

  function addScore(tier, x, y) {
    const now = state.now;
    state.combo = now < state.comboUntil ? state.combo + 1 : 1;
    state.comboUntil = now + 900;
    const gained = FRUITS[tier].score * state.combo;
    state.score += gained;
    if (tier > state.highest) state.highest = tier;
    persist();
    floatScore(x, y, "+" + gained + (state.combo > 1 ? "  x" + state.combo : ""));
    if (state.score > 0 && state.score % 400 < gained) state.pops = Math.min(3, state.pops + 1);
    if (tier >= 9) sfx.fanfare();
    if (tier >= 8) state.shake = Math.max(state.shake, 8 + tier);
  }

  function tryMerges() {
    const used = new Set();
    const born = [];
    for (let i = 0; i < state.fruits.length; i++) {
      const a = state.fruits[i];
      if (used.has(a.id) || a.held) continue;
      for (let j = i + 1; j < state.fruits.length; j++) {
        const b = state.fruits[j];
        if (used.has(b.id) || b.held || a.tier !== b.tier) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > a.r + b.r + 1.2) continue;
        used.add(a.id); used.add(b.id);
        const mx = (a.x * a.mass + b.x * b.mass) / (a.mass + b.mass);
        const my = (a.y * a.mass + b.y * b.mass) / (a.mass + b.mass);
        spawnBurst(mx, my, FRUITS[a.tier].fill[1], 12);
        sfx.merge(a.tier, state.combo);
        a.mood = 1; b.mood = 1;
        if (a.tier >= FRUITS.length - 1) {
          addScore(a.tier, mx, my);
          spawnBurst(mx, my, "#f6e27a", 22);
          sfx.fanfare();
        } else {
          const next = makeFruit(a.tier + 1, mx, my, {
            vx: (a.vx + b.vx) * 0.25 + rand(-30, 30),
            vy: Math.min(a.vy, b.vy) * 0.2 - 80,
          });
          next.squash = 1;
          next.mood = 1;
          born.push(next);
          addScore(a.tier + 1, mx, my);
        }
        break;
      }
    }
    if (used.size) {
      state.fruits = state.fruits.filter((f) => !used.has(f.id)).concat(born);
    }
  }

  function collideWalls(f) {
    if (f.x - f.r < BOX.l) {
      f.x = BOX.l + f.r;
      if (f.vx < 0) { sfx.bounce(-f.vx); f.vx *= -0.18; f.squash = Math.max(f.squash, 0.35); }
      f.omega += f.vy * 0.002;
    }
    if (f.x + f.r > BOX.r) {
      f.x = BOX.r - f.r;
      if (f.vx > 0) { sfx.bounce(f.vx); f.vx *= -0.18; f.squash = Math.max(f.squash, 0.35); }
      f.omega -= f.vy * 0.002;
    }
    if (f.y + f.r > BOX.floor) {
      f.y = BOX.floor - f.r;
      if (f.vy > 40) { sfx.bounce(f.vy); f.squash = Math.max(f.squash, clamp(f.vy / 900, 0.2, 0.7)); }
      f.vy *= -0.12;
      f.vx *= 0.86;
      f.omega += f.vx * 0.01;
      if (Math.abs(f.vy) < 28) f.vy = 0;
    }
    if (f.y - f.r < BOX.top && f.vy < 0) {
      f.y = BOX.top + f.r;
      f.vy *= -0.1;
    }
  }

  function collidePair(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y;
    let dist = Math.hypot(dx, dy);
    const min = a.r + b.r;
    if (dist >= min) return;
    if (dist < 0.0001) dist = 0.0001;
    const nx = dx / dist, ny = dy / dist;
    const overlap = min - dist;
    const inv = a.invMass + b.invMass;
    a.x -= nx * overlap * (a.invMass / inv);
    a.y -= ny * overlap * (a.invMass / inv);
    b.x += nx * overlap * (b.invMass / inv);
    b.y += ny * overlap * (b.invMass / inv);
    const rvx = b.vx - a.vx, rvy = b.vy - a.vy;
    const velN = rvx * nx + rvy * ny;
    if (velN > 0) return;
    const e = 0.08;
    const j = -(1 + e) * velN / inv;
    const ix = j * nx, iy = j * ny;
    a.vx -= ix * a.invMass; a.vy -= iy * a.invMass;
    b.vx += ix * b.invMass; b.vy += iy * b.invMass;
    const tx = -ny, ty = nx;
    const velT = rvx * tx + rvy * ty;
    const jt = clamp(-velT / inv, -j * 0.35, j * 0.35);
    a.vx -= jt * tx * a.invMass; a.vy -= jt * ty * a.invMass;
    b.vx += jt * tx * b.invMass; b.vy += jt * ty * b.invMass;
    a.omega -= jt * 0.02; b.omega += jt * 0.02;
    if (Math.abs(velN) > 90) {
      sfx.bounce(Math.abs(velN));
      a.squash = Math.max(a.squash, 0.28);
      b.squash = Math.max(b.squash, 0.28);
    }
    a.sleep = 0; b.sleep = 0;
  }

  function stepPhysics(dt) {
    const h = dt / SUBSTEPS;
    for (let s = 0; s < SUBSTEPS; s++) {
      for (const f of state.fruits) {
        f.vy += GRAVITY * h;
        f.vx *= 0.999;
        f.x += f.vx * h;
        f.y += f.vy * h;
        f.angle += f.omega * h;
        f.omega *= 0.98;
      }
      for (let k = 0; k < SOLVER_ITERS; k++) {
        for (const f of state.fruits) collideWalls(f);
        for (let i = 0; i < state.fruits.length; i++) {
          for (let j = i + 1; j < state.fruits.length; j++) collidePair(state.fruits[i], state.fruits[j]);
        }
      }
    }
    for (const f of state.fruits) {
      const speed = Math.hypot(f.vx, f.vy);
      if (speed < 12 && Math.abs(f.omega) < 0.4) {
        f.sleep += dt;
        if (f.sleep > 0.18) { f.vx *= 0.4; f.vy *= 0.4; f.omega *= 0.4; }
      } else f.sleep = 0;
      f.squash *= Math.pow(0.04, dt);
      f.mood *= Math.pow(0.08, dt);
    }
  }

  function checkOverflow(dt) {
    let worst = 0;
    for (const f of state.fruits) {
      const settled = f.sleep > 0.12 || (state.now - f.born > 700 && Math.hypot(f.vx, f.vy) < 40);
      if (settled && f.y - f.r < DANGER_Y) f.overflow += dt * 1000;
      else f.overflow = 0;
      worst = Math.max(worst, f.overflow);
    }
    state.overflow = worst;
    if (worst > 0) {
      const left = Math.max(0, (OVERFLOW_MS - worst) / 1000);
      warnEl.classList.add("show");
      warnEl.textContent = "Danger  " + left.toFixed(1) + "s";
    } else warnEl.classList.remove("show");
    if (worst >= OVERFLOW_MS) endGame();
  }

  function endGame() {
    if (state.over) return;
    state.over = true;
    persist();
    sfx.over();
    overScore.textContent = String(state.score);
    overBest.textContent = String(state.best);
    overFruit.textContent = FRUITS[state.highest].name;
    overEl.classList.add("show");
    warnEl.classList.remove("show");
  }

  function doShake() {
    if (state.over || state.now < state.shakeReadyAt) return;
    state.shakeReadyAt = state.now + 10000;
    state.shake = 10;
    for (const f of state.fruits) {
      f.vx += rand(-90, 90);
      f.vy -= rand(20, 80);
      f.sleep = 0;
    }
    sfx.pop();
  }

  function doPop() {
    if (state.over || state.pops <= 0) return;
    const small = state.fruits.filter((f) => f.tier <= 2).sort((a, b) => a.tier - b.tier || a.y - b.y)[0]
      || state.fruits.slice().sort((a, b) => a.r - b.r)[0];
    if (!small) return;
    state.pops -= 1;
    spawnBurst(small.x, small.y, FRUITS[small.tier].fill[1], 14);
    state.fruits = state.fruits.filter((f) => f.id !== small.id);
    sfx.pop();
  }

  function drawFruit(c, fruit, x, y, scale = 1, ghost = false) {
    const spec = FRUITS[fruit.tier];
    const r = spec.r * scale;
    const squash = fruit.squash || 0;
    c.save();
    c.translate(x, y);
    c.rotate(fruit.angle || 0);
    c.scale(1 + squash * 0.18, 1 - squash * 0.16);
    c.globalAlpha = ghost ? 0.92 : 1;
    c.beginPath();
    c.ellipse(0, r * 0.78, r * 0.72, r * 0.18, 0, 0, Math.PI * 2);
    c.fillStyle = "rgba(60, 36, 16, .18)";
    c.fill();
    const g = c.createRadialGradient(-r * 0.32, -r * 0.38, r * 0.1, 0, 0, r);
    g.addColorStop(0, spec.fill[0]);
    g.addColorStop(0.55, spec.fill[1]);
    g.addColorStop(1, spec.fill[2]);
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    if (fruit.tier === 10) {
      c.strokeStyle = "rgba(18, 78, 28, .55)";
      c.lineWidth = Math.max(2.4, r * 0.07);
      for (let i = -3; i <= 3; i++) {
        c.beginPath();
        c.moveTo(i * r * 0.2, -r * 0.86);
        c.quadraticCurveTo(i * r * 0.28, 0, i * r * 0.2, r * 0.86);
        c.stroke();
      }
    }
    if (fruit.tier === 9) {
      c.strokeStyle = "rgba(70, 110, 28, .28)";
      c.lineWidth = 1.2;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.16, 0, Math.PI * 2);
        c.stroke();
      }
    }
    if (fruit.tier === 8) {
      c.strokeStyle = "rgba(140, 90, 20, .28)";
      c.lineWidth = 1.4;
      for (let i = -2; i <= 2; i++) {
        c.beginPath();
        c.moveTo(-r * 0.7, i * r * 0.22);
        c.lineTo(r * 0.7, i * r * 0.22 + r * 0.18);
        c.stroke();
      }
    }
    if (fruit.tier === 1) {
      c.fillStyle = "rgba(255, 230, 140, .7)";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        c.beginPath();
        c.arc(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.4, r * 0.06, 0, Math.PI * 2);
        c.fill();
      }
    }
    c.beginPath();
    c.ellipse(-r * 0.28, -r * 0.34, r * 0.22, r * 0.12, -0.6, 0, Math.PI * 2);
    c.fillStyle = "rgba(255,255,255,.55)";
    c.fill();
    c.fillStyle = spec.leaf;
    c.beginPath();
    c.ellipse(r * 0.08, -r * 0.92, r * 0.22, r * 0.1, -0.5, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = "#5a3a1c";
    c.lineWidth = Math.max(1.5, r * 0.06);
    c.beginPath();
    c.moveTo(0, -r * 0.78);
    c.quadraticCurveTo(r * 0.08, -r * 1.05, r * 0.02, -r * 1.18);
    c.stroke();
    const eyeY = r * 0.02;
    const blink = fruit.mood > 0.4;
    c.fillStyle = "#2a2118";
    if (blink) {
      c.lineWidth = Math.max(1.6, r * 0.07);
      c.strokeStyle = "#2a2118";
      c.beginPath(); c.moveTo(-r * 0.28, eyeY); c.quadraticCurveTo(-r * 0.18, eyeY + r * 0.1, -r * 0.08, eyeY); c.stroke();
      c.beginPath(); c.moveTo(r * 0.08, eyeY); c.quadraticCurveTo(r * 0.18, eyeY + r * 0.1, r * 0.28, eyeY); c.stroke();
    } else {
      c.beginPath(); c.ellipse(-r * 0.2, eyeY, r * 0.08, r * 0.11, 0, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(r * 0.2, eyeY, r * 0.08, r * 0.11, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#fff";
      c.beginPath(); c.arc(-r * 0.17, eyeY - r * 0.04, r * 0.03, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(r * 0.23, eyeY - r * 0.04, r * 0.03, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = "rgba(232, 110, 110, .45)";
    c.beginPath(); c.ellipse(-r * 0.34, r * 0.16, r * 0.1, r * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.ellipse(r * 0.34, r * 0.16, r * 0.1, r * 0.06, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#2a2118";
    c.lineWidth = Math.max(1.5, r * 0.06);
    c.beginPath();
    c.arc(0, r * 0.16, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
    c.restore();
  }

  function drawBox() {
    ctx.save();
    const wood = ctx.createLinearGradient(0, 0, W, H);
    wood.addColorStop(0, "#d7a56a");
    wood.addColorStop(0.5, "#b57a42");
    wood.addColorStop(1, "#8a5428");
    ctx.fillStyle = wood;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f4e4c4";
    roundRect(ctx, BOX.l - 10, BOX.top, BOX.r - BOX.l + 20, BOX.floor - BOX.top + 12, 18);
    ctx.fill();
    const glass = ctx.createLinearGradient(0, BOX.top, 0, BOX.floor);
    glass.addColorStop(0, "rgba(255,255,255,.38)");
    glass.addColorStop(0.2, "rgba(255,248,230,.12)");
    glass.addColorStop(1, "rgba(180, 130, 70, .08)");
    ctx.fillStyle = glass;
    roundRect(ctx, BOX.l - 10, BOX.top, BOX.r - BOX.l + 20, BOX.floor - BOX.top + 12, 18);
    ctx.fill();
    ctx.strokeStyle = state.overflow > 0 ? "#d6453d" : "rgba(90, 58, 28, .55)";
    ctx.lineWidth = state.overflow > 0 ? 3 : 2;
    ctx.setLineDash([8, 7]);
    ctx.beginPath();
    ctx.moveTo(BOX.l, DANGER_Y);
    ctx.lineTo(BOX.r, DANGER_Y);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawAim() {
    if (state.over) return;
    const spec = FRUITS[state.holdTier];
    ctx.save();
    ctx.strokeStyle = "rgba(42, 33, 24, .35)";
    ctx.setLineDash([5, 6]);
    ctx.beginPath();
    ctx.moveTo(state.aimX, DROP_Y + spec.r);
    ctx.lineTo(state.aimX, BOX.floor);
    ctx.stroke();
    ctx.setLineDash([]);
    drawFruit(ctx, { tier: state.holdTier, angle: 0, squash: 0, mood: 0 }, state.aimX, DROP_Y, 1, true);
    ctx.restore();
  }

  function drawNext() {
    nextCtx.clearRect(0, 0, 140, 140);
    nextCtx.fillStyle = "#fff8ea";
    nextCtx.fillRect(0, 0, 140, 140);
    drawFruit(nextCtx, { tier: state.nextTier, angle: 0, squash: 0, mood: 0 }, 70, 78, 0.72);
  }

  function drawLegend() {
    legendCtx.clearRect(0, 0, 180, 462);
    legendCtx.fillStyle = "#fff8ea";
    legendCtx.fillRect(0, 0, 180, 462);
    FRUITS.forEach((f, i) => {
      const y = 24 + i * 40;
      drawFruit(legendCtx, { tier: i, angle: 0, squash: 0, mood: 0 }, 28, y, 16 / f.r);
      legendCtx.fillStyle = "#2a2118";
      legendCtx.font = "800 15px Nunito, sans-serif";
      legendCtx.fillText(f.name.replace("Giant ", ""), 52, y + 5);
    });
  }

  function render() {
    const dpr = canvas.width / canvas.clientWidth || 1;
    const cssW = canvas.clientWidth, cssH = canvas.clientHeight;
    const scale = Math.min(cssW / W, cssH / H);
    const ox = (cssW - W * scale) / 2;
    const oy = (cssH - H * scale) / 2;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.fillStyle = "#c9955a";
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * ox, dpr * oy);
    ctx.save();
    if (state.shake > 0.2) ctx.translate(rand(-state.shake, state.shake), rand(-state.shake, state.shake) * 0.4);
    drawBox();
    const ordered = state.fruits.slice().sort((a, b) => a.y - b.y);
    for (const f of ordered) drawFruit(ctx, f, f.x, f.y);
    for (const p of state.particles) {
      ctx.globalAlpha = clamp(p.life / p.max, 0, 1);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    drawAim();
    ctx.restore();
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    state.now = now;
    if (!state.over) {
      stepPhysics(dt);
      tryMerges();
      checkOverflow(dt);
    }
    for (const p of state.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 420 * dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    state.shake *= Math.pow(0.02, dt);
    updateHud();
    render();
    requestAnimationFrame(loop);
  }

  function onPointer(ev) {
    if (state.over) return;
    state.aimX = worldFromEvent(ev);
  }

  canvas.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    canvas.setPointerCapture(ev.pointerId);
    state.pointerDown = true;
    ensureAudio();
    onPointer(ev);
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (!state.pointerDown && ev.pointerType === "mouse") onPointer(ev);
    else if (state.pointerDown) onPointer(ev);
  });
  canvas.addEventListener("pointerup", (ev) => {
    if (!state.pointerDown) return;
    state.pointerDown = false;
    onPointer(ev);
    dropFruit();
  });
  canvas.addEventListener("pointercancel", () => { state.pointerDown = false; });

  muteBtn.addEventListener("click", () => {
    state.muted = !state.muted;
    persist();
    updateHud();
  });
  shakeBtn.addEventListener("click", doShake);
  popBtn.addEventListener("click", doPop);
  document.getElementById("playAgain").addEventListener("click", resetGame);
  window.addEventListener("resize", resize);

  window.__melonDrop = {
    state,
    dropAt(x) { state.aimX = clamp(x, BOX.l + 20, BOX.r - 20); state.lastDrop = 0; dropFruit(); },
    reset: resetGame,
    fruits: () => state.fruits.map((f) => ({ tier: f.tier, x: f.x, y: f.y, r: f.r })),
  };

  resetGame();
  resize();
  bestEl.textContent = String(state.best);
  requestAnimationFrame(loop);
})();
