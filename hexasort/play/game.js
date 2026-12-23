(() => {
  const SAVE_KEY = "hexa-sort-v1";
  const AUDIO_KEY = "hexa-sort-audio";
  const PALETTE = [
    { name: "coral", top: "#e45b4c", side: "#b53b31", deep: "#7e2822", mark: "#ffd4ce" },
    { name: "amber", top: "#f0b429", side: "#c48912", deep: "#8a5e08", mark: "#ffe7a8" },
    { name: "teal", top: "#1aa89a", side: "#12786e", deep: "#0c524c", mark: "#baf0ea" },
    { name: "cobalt", top: "#3b6fe0", side: "#2a4eaa", deep: "#1c3578", mark: "#c9d6ff" },
    { name: "plum", top: "#8b4fc4", side: "#64358f", deep: "#452466", mark: "#e6d0f8" },
    { name: "ivory", top: "#f4ebd6", side: "#cfc3a6", deep: "#9a8e72", mark: "#fffdf6" },
    { name: "obsidian", top: "#3d4450", side: "#262b33", deep: "#14171c", mark: "#a7b0bd" },
  ];
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  const SQUASH = 0.74;
  const THICK = 7.2;
  const CLEAR_AT = 10;

  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const $ = (id) => document.getElementById(id);

  const save = loadSave();
  let muted = loadAudio();
  let mode = "levels";
  let level = save.level || 1;
  let coins = Number.isFinite(save.coins) ? save.coins : 40;
  let high = save.high || 0;
  let score = 0;
  let cleared = 0;
  let bestCombo = 0;
  let combo = 0;
  let goal = 40;
  let colorsN = 3;
  let radius = 2;
  let cells = new Map();
  let tray = [null, null, null];
  let busy = false;
  let booster = null;
  let swapPick = null;
  let drag = null;
  let hover = null;
  let particles = [];
  let flights = [];
  let shakeT = 0;
  let hintTimer = 0;
  let dpr = 1;
  let layout = { cx: 0, cy: 0, size: 28, trayY: 0, traySlots: [] };
  let audioCtx = null;
  let lastTs = 0;
  let settleWait = null;

  function loadSave() {
    try {
      const s = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (s && typeof s === "object") {
      return {
        level: Number.isFinite(s.level) ? s.level : 1,
        coins: Number.isFinite(s.coins) ? s.coins : 40,
        high: Number.isFinite(s.high) ? s.high : 0,
      };
    }
    } catch (e) {}
    return { level: 1, coins: 40, high: 0 };
  }
  function persist() {
    save.level = Math.max(save.level || 1, level);
    save.coins = coins;
    save.high = Math.max(save.high || 0, high, score);
    high = save.high;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }
  function loadAudio() {
    try { return localStorage.getItem(AUDIO_KEY) === "muted"; } catch (e) { return false; }
  }
  function persistAudio() {
    try { localStorage.setItem(AUDIO_KEY, muted ? "muted" : "on"); } catch (e) {}
  }

  function key(q, r) { return q + "," + r; }
  function parseKey(k) { const [q, r] = k.split(",").map(Number); return { q, r }; }
  function neighbors(q, r) { return DIRS.map(([dq, dr]) => ({ q: q + dq, r: r + dr })); }
  function hexDist(q, r) { return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2; }

  function levelSpec(n) {
    if (n <= 1) return { radius: 2, colors: 3, locks: 0, target: 36, seeds: 4 };
    if (n === 2) return { radius: 2, colors: 3, locks: 3, target: 48, seeds: 5 };
    if (n === 3) return { radius: 3, colors: 4, locks: 5, target: 70, seeds: 6 };
    if (n === 4) return { radius: 3, colors: 4, locks: 7, target: 88, seeds: 7 };
    if (n === 5) return { radius: 3, colors: 5, locks: 8, target: 108, seeds: 8 };
    return { radius: 3, colors: Math.min(6, 5 + Math.floor((n - 6) / 2)), locks: 9, target: 90 + n * 12, seeds: 8 };
  }

  function allHexes(rad) {
    const out = [];
    for (let q = -rad; q <= rad; q++) {
      for (let r = -rad; r <= rad; r++) {
        if (hexDist(q, r) <= rad) out.push({ q, r });
      }
    }
    return out;
  }

  function topRun(stack) {
    if (!stack || !stack.length) return { color: -1, count: 0 };
    const color = stack[stack.length - 1];
    let count = 0;
    for (let i = stack.length - 1; i >= 0 && stack[i] === color; i--) count++;
    return { color, count };
  }

  function rand(n) { return Math.floor(Math.random() * n); }
  function pickColor() { return rand(colorsN); }

  function makeStack(minH, maxH) {
    const h = minH + rand(maxH - minH + 1);
    const tiles = [];
    let color = pickColor();
    let run = 0;
    for (let i = 0; i < h; i++) {
      if (run >= 2 && Math.random() < 0.55) { color = pickColor(); run = 0; }
      tiles.push(color);
      run++;
    }
    return tiles;
  }

  function emptyCell() { return { stack: [], locked: false, unlockAt: 0 }; }

  function buildBoard() {
    const spec = mode === "endless"
      ? { radius: score > 400 ? 3 : 2, colors: Math.min(6, 3 + Math.floor(score / 180)), locks: score > 250 ? 4 : 0, target: 0, seeds: 5 }
      : levelSpec(level);
    radius = spec.radius;
    colorsN = spec.colors;
    goal = spec.target;
    cells = new Map();
    const hexes = allHexes(radius);
    hexes.forEach(({ q, r }) => cells.set(key(q, r), emptyCell()));
    const outer = hexes.filter((h) => hexDist(h.q, h.r) === radius);
    shuffle(outer);
    for (let i = 0; i < spec.locks && i < outer.length; i++) {
      const c = cells.get(key(outer[i].q, outer[i].r));
      c.locked = true;
      c.unlockAt = 12 + i * 10;
    }
    const open = hexes.filter((h) => !cells.get(key(h.q, h.r)).locked);
    shuffle(open);
    for (let i = 0; i < spec.seeds && i < open.length; i++) {
      cells.get(key(open[i].q, open[i].r)).stack = makeStack(2, 5);
    }
    tray = [makeStack(3, 6), makeStack(3, 6), makeStack(3, 6)];
  }

  function shuffle(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = rand(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function openEmpty() {
    const out = [];
    cells.forEach((c, k) => { if (!c.locked && c.stack.length === 0) out.push(k); });
    return out;
  }

  function canPlaceAny() {
    if (!tray.some(Boolean)) return openEmpty().length > 0;
    return tray.some(Boolean) && openEmpty().length > 0;
  }

  function maybeUnlock() {
    cells.forEach((c) => {
      if (c.locked && cleared >= c.unlockAt) c.locked = false;
    });
  }

  function refillTray() {
    if (tray.every((s) => !s)) {
      tray = [makeStack(3, 6), makeStack(3, 6), makeStack(3, 6)];
      sfx.whoosh();
    }
  }

  function startRun(keepScore) {
    score = keepScore ? score : 0;
    cleared = keepScore ? cleared : 0;
    bestCombo = keepScore ? bestCombo : 0;
    combo = 0;
    busy = false;
    booster = null;
    swapPick = null;
    drag = null;
    flights = [];
    particles = [];
    $("endOv").hidden = true;
    $("winOv").hidden = true;
    buildBoard();
    hud();
    persist();
    showHint();
  }

  function hud() {
    $("lvl").textContent = mode === "endless" ? "∞" : String(level);
    $("score").textContent = String(score);
    $("coins").textContent = String(coins);
    $("goal").textContent = mode === "endless" ? String(cleared) : cleared + "/" + goal;
    $("modeBtn").textContent = mode === "endless" ? "Levels" : "Endless";
    $("muteBtn").setAttribute("aria-pressed", muted ? "true" : "false");
    $("muteBtn").textContent = muted ? "🔇" : "♪";
    $("hammerBtn").disabled = coins < 40 || busy;
    $("swapBtn").disabled = coins < 50 || busy;
    $("refreshBtn").disabled = coins < 30 || busy;
    $("hammerBtn").classList.toggle("active", booster === "hammer");
    $("swapBtn").classList.toggle("active", booster === "swap");
  }

  function showHint() {
    $("hint").classList.remove("hide");
    clearTimeout(hintTimer);
    hintTimer = setTimeout(() => $("hint").classList.add("hide"), 4200);
  }

  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  const sfx = {
    click() { tone(420, 0.05, "triangle", 0.05); noise(0.03, 0.04); },
    drop() { tone(240, 0.07, "sine", 0.06); noise(0.04, 0.05); },
    tick(step) { tone(520 + step * 38, 0.07, "triangle", 0.055); tone(780 + step * 42, 0.05, "sine", 0.03); },
    chime(n) {
      const base = 523 + n * 40;
      tone(base, 0.22, "sine", 0.07);
      tone(base * 1.25, 0.26, "triangle", 0.04);
      tone(base * 1.5, 0.3, "sine", 0.03);
    },
    whoosh() { tone(180, 0.12, "sine", 0.03); },
    fail() { tone(140, 0.16, "sawtooth", 0.03); },
  };
  function tone(freq, dur, type, gain) {
    if (muted) return;
    const ac = ensureAudio();
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.value = gain;
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(); o.stop(ac.currentTime + dur);
  }
  function noise(dur, gain) {
    if (muted) return;
    const ac = ensureAudio();
    const n = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
    const d = n.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ac.createBufferSource();
    const g = ac.createGain();
    src.buffer = n; g.gain.value = gain;
    src.connect(g); g.connect(ac.destination);
    src.start();
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    layoutBoard();
  }

  function layoutBoard() {
    const w = innerWidth, h = innerHeight;
    const top = w < 720 ? 118 : 78, bottom = w < 720 ? 230 : 220;
    const availW = w - 24, availH = h - top - bottom;
    const span = radius * 2 + 1;
    const sizeW = availW / (span * Math.sqrt(3) + 1.2);
    const sizeH = availH / (span * 1.5 * SQUASH + 2.4);
    layout.size = Math.max(18, Math.min(42, sizeW, sizeH));
    layout.cx = w / 2;
    layout.cy = top + availH * 0.50;
    layout.trayY = h - 70;
    const slotW = Math.min(92, w / 4.2);
    layout.traySlots = [0, 1, 2].map((i) => ({
      x: w / 2 + (i - 1) * (slotW + 18),
      y: layout.trayY,
    }));
  }

  function hexToScreen(q, r) {
    const size = layout.size;
    return {
      x: layout.cx + size * Math.sqrt(3) * (q + r / 2),
      y: layout.cy + size * 1.5 * r * SQUASH,
    };
  }

  function screenToHex(x, y) {
    const size = layout.size;
    const px = x - layout.cx;
    const py = (y - layout.cy) / SQUASH;
    const q = (Math.sqrt(3) / 3 * px - 1 / 3 * py) / size;
    const r = (2 / 3 * py) / size;
    return cubeRound(q, r);
  }

  function cubeRound(q, r) {
    let x = q, z = r, y = -x - z;
    let rx = Math.round(x), ry = Math.round(y), rz = Math.round(z);
    const dx = Math.abs(rx - x), dy = Math.abs(ry - y), dz = Math.abs(rz - z);
    if (dx > dy && dx > dz) rx = -ry - rz;
    else if (dy > dz) ry = -rx - rz;
    else rz = -rx - ry;
    return { q: rx, r: rz };
  }

  function hexPath(cx, cy, size) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 180 * (60 * i - 30);
      const x = cx + size * Math.cos(a);
      const y = cy + size * Math.sin(a) * SQUASH;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawSocket(q, r, cell) {
    const p = hexToScreen(q, r);
    const size = layout.size * 0.92;
    ctx.save();
    ctx.fillStyle = "rgba(70, 52, 32, 0.16)";
    hexPath(p.x + 2, p.y + 7, size);
    ctx.fill();
    hexPath(p.x, p.y + 3, size);
    ctx.fillStyle = cell.locked ? "#b7aa93" : "#cbbba0";
    ctx.fill();
    hexPath(p.x, p.y, size * 0.86);
    ctx.fillStyle = cell.locked ? "#8f816c" : "#9d8b70";
    ctx.fill();
    if (cell.locked) {
      ctx.fillStyle = "rgba(36,48,56,0.55)";
      ctx.font = "700 12px Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("lock", p.x, p.y + 4);
    }
    if (hover && hover.q === q && hover.r === r && !cell.locked && cell.stack.length === 0) {
      hexPath(p.x, p.y, size);
      ctx.strokeStyle = "#fff6d8";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawTile(cx, cy, size, color, lift, alpha) {
    const pal = PALETTE[color];
    const y = cy - lift;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    hexPath(cx + 1.5, y + 5, size);
    ctx.fillStyle = "rgba(40, 28, 16, 0.18)";
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const a1 = Math.PI / 180 * (60 * i - 30);
      const a2 = Math.PI / 180 * (60 * ((i + 1) % 6) - 30);
      const x1 = cx + size * Math.cos(a1), y1 = y + size * Math.sin(a1) * SQUASH;
      const x2 = cx + size * Math.cos(a2), y2 = y + size * Math.sin(a2) * SQUASH;
      if ((y1 + y2) / 2 >= y - 1) {
        ctx.beginPath();
        ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
        ctx.lineTo(x2, y2 + THICK); ctx.lineTo(x1, y1 + THICK);
        ctx.closePath();
        ctx.fillStyle = i === 1 || i === 2 ? pal.deep : pal.side;
        ctx.fill();
      }
    }
    hexPath(cx, y, size);
    const g = ctx.createLinearGradient(cx - size, y - size, cx + size, y + size);
    g.addColorStop(0, lighten(pal.top, 0.18));
    g.addColorStop(0.55, pal.top);
    g.addColorStop(1, pal.side);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, y, size * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = pal.mark;
    ctx.globalAlpha = (alpha == null ? 1 : alpha) * 0.55;
    ctx.fill();
    ctx.restore();
  }

  function lighten(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const r = Math.min(255, ((n >> 16) & 255) + 255 * amt);
    const g = Math.min(255, ((n >> 8) & 255) + 255 * amt);
    const b = Math.min(255, (n & 255) + 255 * amt);
    return `rgb(${r | 0},${g | 0},${b | 0})`;
  }

  function drawStack(cx, cy, stack, size, ghost) {
    if (!stack || !stack.length) return;
    const maxDraw = Math.min(stack.length, 16);
    const start = stack.length - maxDraw;
    for (let i = start; i < stack.length; i++) {
      drawTile(cx, cy, size, stack[i], (i - start) * THICK, ghost ? 0.92 : 1);
    }
    if (stack.length > 1) {
      ctx.fillStyle = "rgba(36,48,56,0.7)";
      ctx.font = "800 11px Nunito, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(String(stack.length), cx, cy - (maxDraw - 1) * THICK - size * 0.55);
    }
  }

  function drawTray() {
    layout.traySlots.forEach((slot, i) => {
      ctx.save();
      hexPath(slot.x, slot.y + 10, layout.size * 0.78);
      ctx.fillStyle = "rgba(70,52,32,0.18)";
      ctx.fill();
      hexPath(slot.x, slot.y + 6, layout.size * 0.78);
      ctx.fillStyle = "#c4b394";
      ctx.fill();
      if (tray[i] && !(drag && drag.kind === "tray" && drag.index === i)) {
        drawStack(slot.x, slot.y, tray[i], layout.size * 0.72);
      }
      ctx.restore();
    });
  }

  function drawFlights() {
    flights.forEach((f) => {
      const t = f.t;
      const x = f.x0 + (f.x1 - f.x0) * t;
      const y = f.y0 + (f.y1 - f.y0) * t - Math.sin(Math.PI * t) * f.arc;
      drawTile(x, y, layout.size * 0.78, f.color, 0, 1);
    });
  }

  function drawParticles() {
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function draw() {
    const w = innerWidth, h = innerHeight;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#efe4cf");
    bg.addColorStop(0.45, "#e2d3b6");
    bg.addColorStop(1, "#d3c09e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.42, w * 0.42, h * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    const order = [...cells.entries()].sort((a, b) => {
      const A = parseKey(a[0]), B = parseKey(b[0]);
      return (A.q + A.r) - (B.q + B.r) || A.q - B.q;
    });
    order.forEach(([k, cell]) => {
      const { q, r } = parseKey(k);
      drawSocket(q, r, cell);
    });
    order.forEach(([k, cell]) => {
      if (!cell.stack.length) return;
      if (drag && drag.kind === "board" && drag.key === k) return;
      const { q, r } = parseKey(k);
      const p = hexToScreen(q, r);
      drawStack(p.x, p.y - 4, cell.stack, layout.size * 0.8);
    });
    drawTray();
    drawFlights();
    if (drag && drag.stack) {
      drawStack(drag.x, drag.y, drag.stack, layout.size * 0.82, true);
    }
    drawParticles();
  }

  function pointerPos(e) {
    const lift = e.pointerType === "touch" ? 58 : 10;
    return { x: e.clientX, y: e.clientY - lift, rawX: e.clientX, rawY: e.clientY };
  }

  function hitTray(x, y) {
    for (let i = 0; i < 3; i++) {
      const s = layout.traySlots[i];
      if (Math.hypot(x - s.x, y - s.y) < layout.size * 1.15) return i;
    }
    return -1;
  }

  function onDown(e) {
    if (busy || !$("endOv").hidden || !$("winOv").hidden) return;
    ensureAudio();
    canvas.setPointerCapture(e.pointerId);
    const p = pointerPos(e);
    if (booster === "hammer" || booster === "swap") {
      const hex = screenToHex(p.rawX, p.rawY);
      const k = key(hex.q, hex.r);
      const cell = cells.get(k);
      if (!cell || cell.locked || !cell.stack.length) return;
      if (booster === "hammer") {
        coins -= 40;
        burstAt(hex.q, hex.r, cell.stack);
        cell.stack = [];
        booster = null;
        sfx.drop();
        persist(); hud();
        checkEnd();
        return;
      }
      if (!swapPick) { swapPick = k; sfx.click(); return; }
      if (swapPick !== k) {
        const a = cells.get(swapPick), b = cell;
        const tmp = a.stack; a.stack = b.stack; b.stack = tmp;
        coins -= 50;
        booster = null; swapPick = null;
        sfx.drop(); persist(); hud();
        resolveBoard();
      }
      return;
    }
    const ti = hitTray(p.rawX, p.rawY);
    if (ti >= 0 && tray[ti]) {
      drag = { kind: "tray", index: ti, stack: tray[ti], x: p.x, y: p.y };
      sfx.click();
      $("hint").classList.add("hide");
    }
  }

  function onMove(e) {
    const p = pointerPos(e);
    if (drag) {
      drag.x = p.x; drag.y = p.y;
      const hex = screenToHex(p.x, p.y + (e.pointerType === "touch" ? 58 : 10));
      hover = cells.has(key(hex.q, hex.r)) ? hex : null;
    } else {
      const hex = screenToHex(e.clientX, e.clientY);
      hover = cells.has(key(hex.q, hex.r)) ? hex : null;
    }
  }

  function onUp(e) {
    if (!drag) { hover = null; return; }
    const p = pointerPos(e);
    const hex = screenToHex(p.x, p.y + (e.pointerType === "touch" ? 58 : 10));
    const k = key(hex.q, hex.r);
    const cell = cells.get(k);
    const moving = drag;
    drag = null; hover = null;
    if (moving.kind === "tray") {
      if (cell && !cell.locked && cell.stack.length === 0) {
        cell.stack = moving.stack.slice();
        tray[moving.index] = null;
        sfx.drop();
        springPlace(k);
        resolveBoard(k);
      } else {
        sfx.fail();
      }
    }
  }

  function springPlace(k) {
    const cell = cells.get(k);
    if (cell) cell.bounce = 1;
  }

  function groupsByTop() {
    const seen = new Set();
    const groups = [];
    cells.forEach((cell, k) => {
      if (cell.locked || !cell.stack.length || seen.has(k)) return;
      const color = topRun(cell.stack).color;
      const stack = [k];
      const group = [];
      seen.add(k);
      while (stack.length) {
        const cur = stack.pop();
        group.push(cur);
        const { q, r } = parseKey(cur);
        neighbors(q, r).forEach((n) => {
          const nk = key(n.q, n.r);
          const nc = cells.get(nk);
          if (!nc || nc.locked || !nc.stack.length || seen.has(nk)) return;
          if (topRun(nc.stack).color === color) { seen.add(nk); stack.push(nk); }
        });
      }
      if (group.length >= 2) groups.push(group);
    });
    return groups;
  }

  function chooseDest(group, prefer) {
    if (prefer && group.includes(prefer)) return prefer;
    return group.slice().sort((a, b) => cells.get(b).stack.length - cells.get(a).stack.length)[0];
  }

  async function resolveBoard(prefer) {
    busy = true; hud();
    combo = 0;
    let guard = 0;
    while (guard++ < 40) {
      const clearedNow = await clearTens();
      const groups = groupsByTop();
      if (!groups.length && !clearedNow) break;
      for (const group of groups) {
        await mergeGroup(group, prefer);
        prefer = null;
      }
    }
    maybeUnlock();
    refillTray();
    busy = false; hud(); persist();
    if (mode === "levels" && cleared >= goal) {
      $("winCopy").textContent = "Level " + level + " is done. Score " + score + ".";
      $("winOv").hidden = false;
      persist();
      return;
    }
    checkEnd();
  }

  function wait(ms) {
    if (window.HexaSort && window.HexaSort.skipAnims) return Promise.resolve();
    return new Promise((r) => setTimeout(r, ms));
  }

  async function mergeGroup(group, prefer) {
    const dest = chooseDest(group, prefer);
    const destCell = cells.get(dest);
    const color = topRun(destCell.stack).color;
    const sources = group.filter((k) => k !== dest);
    let step = 0;
    for (const src of sources) {
      const sc = cells.get(src);
      while (sc.stack.length && sc.stack[sc.stack.length - 1] === color) {
        sc.stack.pop();
        destCell.stack.push(color);
        step++;
        combo++;
        bestCombo = Math.max(bestCombo, combo);
        await flyTile(src, dest, color, step);
      }
    }
    score += step * 4;
    hud();
  }

  function flyTile(fromK, toK, color, step) {
    sfx.tick(step);
    if (window.HexaSort && window.HexaSort.skipAnims) return Promise.resolve();
    const a = parseKey(fromK), b = parseKey(toK);
    const p0 = hexToScreen(a.q, a.r);
    const p1 = hexToScreen(b.q, b.r);
    const flight = { x0: p0.x, y0: p0.y - 10, x1: p1.x, y1: p1.y - 18, t: 0, arc: 46, color };
    flights.push(flight);
    return new Promise((resolve) => {
      const start = performance.now();
      const dur = 180;
      const tick = (now) => {
        flight.t = Math.min(1, (now - start) / dur);
        if (flight.t < 1) requestAnimationFrame(tick);
        else {
          flights = flights.filter((f) => f !== flight);
          resolve();
        }
      };
      requestAnimationFrame(tick);
    });
  }

  async function clearTens() {
    let any = false;
    const jobs = [];
    cells.forEach((cell, k) => {
      const run = topRun(cell.stack);
      if (run.count >= CLEAR_AT) jobs.push({ k, run });
    });
    for (const job of jobs) {
      any = true;
      combo++;
      bestCombo = Math.max(bestCombo, combo);
      const cell = cells.get(job.k);
      const n = job.run.count;
      for (let i = 0; i < n; i++) {
        cell.stack.pop();
        sfx.tick(i + 1);
        await wait(45);
      }
      cleared += n;
      score += n * 12 + combo * 8;
      coins += 6 + combo;
      const { q, r } = parseKey(job.k);
      burstAt(q, r, Array(n).fill(job.run.color));
      floater(q, r, "+" + n);
      banner(combo > 1 ? "Combo x" + combo : "Clear");
      sfx.chime(combo);
      document.body.classList.add("shake");
      setTimeout(() => document.body.classList.remove("shake"), 280);
      hud();
      await wait(80);
    }
    return any;
  }

  function burstAt(q, r, stack) {
    const p = hexToScreen(q, r);
    (stack || []).forEach((color, i) => {
      const pal = PALETTE[color] || PALETTE[0];
      for (let n = 0; n < 3; n++) {
        particles.push({
          x: p.x, y: p.y - 8,
          vx: (Math.random() - 0.5) * 4.2,
          vy: -Math.random() * 3.4 - 0.6,
          s: 2 + Math.random() * 3,
          life: 1,
          color: pal.top,
        });
      }
    });
  }

  function floater(q, r, text) {
    const p = hexToScreen(q, r);
    const el = document.createElement("div");
    el.className = "floater";
    el.textContent = text;
    el.style.left = p.x + "px";
    el.style.top = p.y - 20 + "px";
    $("floaters").appendChild(el);
    setTimeout(() => el.remove(), 900);
  }

  function banner(text) {
    const el = $("banner");
    el.textContent = text;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
  }

  function checkEnd() {
    if (busy) return;
    if (mode === "levels" && cleared >= goal) return;
    if (!canPlaceAny()) {
      high = Math.max(high, score);
      persist();
      $("endTitle").textContent = mode === "endless" ? "Run over" : "Board full";
      $("endCopy").textContent = "No tray stack fits on an open hex.";
      $("endScore").textContent = String(score);
      $("endCombo").textContent = String(bestCombo);
      $("endCleared").textContent = String(cleared);
      $("endBest").textContent = String(high);
      $("endOv").hidden = false;
    }
  }

  function tick(ts) {
    const dt = Math.min(0.033, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    particles.forEach((p) => {
      p.x += p.vx; p.y += p.vy; p.vy += 8 * dt; p.life -= dt * 1.4;
    });
    particles = particles.filter((p) => p.life > 0);
    cells.forEach((c) => { if (c.bounce) c.bounce = Math.max(0, c.bounce - dt * 4); });
    draw();
    requestAnimationFrame(tick);
  }

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", () => { drag = null; hover = null; });
  window.addEventListener("resize", resize);

  $("muteBtn").addEventListener("click", () => {
    muted = !muted; persistAudio(); hud();
    if (!muted) { ensureAudio(); sfx.click(); }
  });
  $("modeBtn").addEventListener("click", () => {
    mode = mode === "endless" ? "levels" : "endless";
    startRun(false);
  });
  $("hammerBtn").addEventListener("click", () => {
    if (coins < 40 || busy) return;
    booster = booster === "hammer" ? null : "hammer";
    swapPick = null; hud();
  });
  $("swapBtn").addEventListener("click", () => {
    if (coins < 50 || busy) return;
    booster = booster === "swap" ? null : "swap";
    swapPick = null; hud();
  });
  $("refreshBtn").addEventListener("click", () => {
    if (coins < 30 || busy) return;
    coins -= 30;
    tray = [makeStack(3, 6), makeStack(3, 6), makeStack(3, 6)];
    persist(); hud(); sfx.whoosh(); checkEnd();
  });
  $("retryBtn").addEventListener("click", () => startRun(false));
  $("nextBtn").addEventListener("click", () => { level += 1; persist(); startRun(false); });
  $("endlessBtn").addEventListener("click", () => { mode = "endless"; startRun(false); });

  function snapshot() {
    const board = {};
    cells.forEach((c, k) => { board[k] = { stack: c.stack.slice(), locked: c.locked }; });
    return {
      mode, level, score, coins, high, cleared, goal, bestCombo, busy,
      tray: tray.map((s) => (s ? s.slice() : null)),
      board, empty: openEmpty(),
    };
  }

  window.HexaSort = {
    skipAnims: /[?&]fast=1/.test(location.search),
    getState: snapshot,
    idle: () => !busy,
    place(index, q, r) {
      const cell = cells.get(key(q, r));
      if (!tray[index] || !cell || cell.locked || cell.stack.length) return false;
      cell.stack = tray[index].slice();
      tray[index] = null;
      resolveBoard(key(q, r));
      return true;
    },
    setupCascade() {
      cells.forEach((c) => { c.stack = []; c.locked = false; });
      const a = cells.get(key(0, 0));
      const b = cells.get(key(1, 0));
      if (!a || !b) return false;
      a.stack = [1, 0, 0];
      b.stack = [2, 0];
      tray = [[0, 0], makeStack(3, 4), makeStack(3, 4)];
      hud();
      return true;
    },
    setupClear() {
      cells.forEach((c) => { c.stack = []; c.locked = false; });
      const a = cells.get(key(0, 0));
      if (!a) return false;
      a.stack = [0, 0, 0, 0, 0, 0, 0, 0];
      tray = [[0, 0], makeStack(3, 4), makeStack(3, 4)];
      hud();
      return true;
    },
    fillBoard() {
      cells.forEach((c) => { if (!c.locked) c.stack = [pickColor(), pickColor()]; });
      tray = [makeStack(3, 4), makeStack(3, 4), makeStack(3, 4)];
      hud(); checkEnd();
    },
    setCoins(n) { coins = n; persist(); hud(); },
    trayPoint(i) { return layout.traySlots[i]; },
    cellPoint(q, r) { return hexToScreen(q, r); },
  };

  resize();
  startRun(false);
  requestAnimationFrame(tick);
})();
