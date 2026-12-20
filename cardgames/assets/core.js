/* Habibi Apps Card Games: shared engine.
   One card renderer, one table, shared trick-taking helpers and AI.
   Every game in /cardgames/ is built on this file. */
(function (G) {
  'use strict';
  const CG = (G.CG = G.CG || {});
  CG.games = CG.games || {};
  CG.register = (g) => (CG.games[g.id] = g);
  CG.ABORT = { abort: true };

  const SUITS = ['S', 'H', 'D', 'C'];
  const SYM = { S: '♠', H: '♥', D: '♦', C: '♣', ci: '●', tr: '▲', cr: '✚', sq: '■', st: '★', W: '✱', J: '★' };
  const SUIT_NAME = { S: 'spades', H: 'hearts', D: 'diamonds', C: 'clubs', ci: 'circles', tr: 'triangles', cr: 'crosses', sq: 'squares', st: 'stars', W: 'Whot' };
  const RED = { H: 1, D: 1 };
  CG.SUITS = SUITS;
  CG.SYM = SYM;
  CG.SUIT_NAME = SUIT_NAME;

  CG.rankLabel = (r) => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A', 15: '2', 1: 'A' }[r] || String(r));
  CG.deck = (o = {}) => {
    const ranks = o.ranks || [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    const suits = o.suits || SUITS;
    const d = [];
    for (const s of suits) for (const r of ranks) d.push({ s, r, id: s + r });
    for (let i = 0; i < (o.jokers || 0); i++) d.push({ s: 'J', r: 16 + i, id: 'J' + i });
    return d;
  };
  CG.rnd = Math.random;
  CG.shuffle = (a) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(CG.rnd() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  CG.dealHands = (deck, n, count) => {
    const hands = Array.from({ length: n }, () => []);
    for (let i = 0; i < count * n; i++) hands[i % n].push(deck.pop());
    return hands;
  };
  CG.name = (c) => (c.s === 'J' ? (c.r === 17 ? 'Big Joker' : 'Small Joker') : (c.label || CG.rankLabel(c.r)) + SYM[c.s]);
  CG.bySuit = (hand, s) => hand.filter((c) => c.s === s);
  CG.sortHand = (hand, o = {}) => {
    const order = o.suitOrder || ['S', 'H', 'C', 'D', 'J'];
    const val = o.val || ((c) => c.r);
    const t = o.trump;
    const si = (s) => (s === t ? -1 : order.indexOf(s));
    return hand.sort((a, b) => si(a.s) - si(b.s) || val(b) - val(a));
  };
  CG.longestSuit = (hand, suits = SUITS) => {
    let best = suits[0], bl = -1, bs = -1;
    for (const s of suits) {
      const cs = CG.bySuit(hand, s);
      const str = cs.reduce((a, c) => a + c.r, 0);
      if (cs.length > bl || (cs.length === bl && str > bs)) { best = s; bl = cs.length; bs = str; }
    }
    return best;
  };
  /* 'You call' vs 'Wei calls' */
  // Arabic pages load ar.js first; TR translates shown text there and changes nothing elsewhere.
  const TR = (s) => (window.CG_AR ? window.CG_AR.tr(s) : s);
  CG.tr = TR;
  CG.v = (T, p, verb, you) => (p === T.human ? `You ${you || verb.replace(/s$/, '')}` : `${T.names[p]} ${verb}`);
  CG.range = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; };

  /* ---------- card rendering (shared by every game) ---------- */
  CG.cardHTML = (c, o = {}) => {
    const cls = o.cls || '';
    if (!c || o.back) return `<div class="cg-card back ${cls}"></div>`;
    const id = `data-id="${c.id}"`;
    if (c.s === 'J') {
      return `<div class="cg-card joker ${c.r === 17 ? 'red' : 'black'} ${cls}" ${id}><span class="cg-tl">J<i>★</i></span><span class="cg-pip"><b>JOKER</b>★</span><span class="cg-br">J<i>★</i></span></div>`;
    }
    const whot = !SUITS.includes(c.s);
    const rl = c.label || (whot ? String(c.r) : CG.rankLabel(c.r));
    const sym = SYM[c.s];
    const face = !whot && c.r >= 11 && c.r <= 13;
    const colour = whot ? 'whot' : RED[c.s] ? 'red' : 'black';
    const centre = whot && c.s === 'W' ? '<b>WHOT</b>' : face ? `<b>${rl}</b>${sym}` : sym;
    return `<div class="cg-card ${colour}${face ? ' face' : ''} ${cls}" ${id}><span class="cg-tl">${rl}<i>${sym}</i></span><span class="cg-pip">${centre}</span><span class="cg-br">${rl}<i>${sym}</i></span></div>`;
  };
  CG.cardsHTML = (cards, o = {}) => `<div class="cg-row ${o.cls || ''}">${cards.map((c) => CG.cardHTML(c, o)).join('')}</div>`;

  /* ---------- trick-taking helpers ---------- */
  CG.follow = (hand, plays) => {
    if (!plays.length) return hand.slice();
    const f = hand.filter((c) => c.s === plays[0].card.s);
    return f.length ? f : hand.slice();
  };
  CG.beats = (c, b, lead, trump, rank) => {
    if (c.s === b.s) return rank(c) > rank(b);
    if (trump && c.s === trump && b.s !== trump) return true;
    return false;
  };
  CG.trickWinner = (plays, o = {}) => {
    const rank = o.rank || ((c) => c.r);
    let best = plays[0];
    for (const pl of plays.slice(1)) if (CG.beats(pl.card, best.card, plays[0].card.s, o.trump, rank)) best = pl;
    return best.p;
  };

  /* Shared trick AI.
     mode 'win': try to take tricks (and points), help partner.
     mode 'lose': duck tricks, dump penalty cards. */
  CG.trickAI = (o) => {
    const { legal, plays, trump, p } = o;
    const rank = o.rank || ((c) => c.r);
    const pts = o.points || (() => 0);
    const pen = o.penalty || (() => 0);
    const teamOf = o.teamOf;
    const n = o.n || 4;
    const isT = (c) => trump && c.s === trump;
    const cost = (c) => rank(c) + (isT(c) ? 50 : 0) + pts(c) * 30;
    const low = (cs) => cs.slice().sort((a, b) => cost(a) - cost(b))[0];
    const high = (cs) => cs.slice().sort((a, b) => rank(b) - rank(a))[0];
    if (legal.length === 1) return legal[0];

    if (o.mode === 'lose') {
      if (!plays.length) {
        const safe = legal.filter((c) => !pen(c));
        return low(safe.length ? safe : legal);
      }
      const w = plays.find((x) => x.p === CG.trickWinner(plays, { trump, rank })).card;
      const lead = plays[0].card.s;
      const following = legal[0].s === lead && legal.every((c) => c.s === lead);
      if (following) {
        const under = legal.filter((c) => !CG.beats(c, w, lead, trump, rank));
        if (under.length) return high(under);
        return plays.length === n - 1 ? high(legal) : low(legal);
      }
      const dumps = legal.filter((c) => pen(c) > 0 && !CG.beats(c, w, lead, trump, rank));
      if (dumps.length) return dumps.sort((a, b) => pen(b) - pen(a) || rank(b) - rank(a))[0];
      const nonwin = legal.filter((c) => !CG.beats(c, w, lead, trump, rank));
      return high(nonwin.length ? nonwin : legal);
    }

    // mode win
    if (!plays.length) {
      const nonT = legal.filter((c) => !isT(c));
      const pool = nonT.length ? nonT : legal;
      const top = pool.filter((c) => rank(c) >= (o.topRank || 14) && !pts(c));
      if (top.length) return top[0];
      if (o.leadTrump && !nonT.length) return high(legal);
      // lead low from longest suit
      const bySuit = {};
      for (const c of pool) (bySuit[c.s] = bySuit[c.s] || []).push(c);
      const longest = Object.values(bySuit).sort((a, b) => b.length - a.length)[0];
      const noPts = longest.filter((c) => !pts(c));
      return low(noPts.length ? noPts : longest);
    }
    const winner = CG.trickWinner(plays, { trump, rank });
    const w = plays.find((x) => x.p === winner).card;
    const lead = plays[0].card.s;
    const partnerWins = teamOf && teamOf(winner) === teamOf(p);
    const last = plays.length === n - 1;
    const winners = legal.filter((c) => CG.beats(c, w, lead, trump, rank));
    if (partnerWins && (last || rank(w) >= (o.topRank || 14) - 1 || isT(w))) {
      const feed = legal.filter((c) => pts(c) && !CG.beats(c, w, lead, trump, rank));
      if (feed.length) return feed[0];
      return low(legal);
    }
    if (partnerWins && !winners.length) {
      const feed = legal.filter((c) => pts(c));
      if (feed.length && last) return feed[0];
      return low(legal);
    }
    if (winners.length) {
      if (partnerWins) return low(legal);
      const trickPts = plays.reduce((a, x) => a + pts(x.card), 0);
      const sorted = winners.slice().sort((a, b) => cost(a) - cost(b));
      // with points on the table, win safely with the highest of the suit when not last
      if (!last && trickPts && sorted.some((c) => !isT(c))) return high(sorted.filter((c) => !isT(c)));
      return sorted[0];
    }
    const noPts = legal.filter((c) => !pts(c));
    return low(noPts.length ? noPts : legal);
  };

  /* Rough number of tricks a 13-card hand should take. */
  CG.estTricks = (hand, trump) => {
    let t = 0;
    const tl = trump ? CG.bySuit(hand, trump).length : 0;
    for (const s of SUITS) {
      const cs = CG.bySuit(hand, s).map((c) => c.r).sort((a, b) => b - a);
      const len = cs.length;
      if (s === trump) {
        t += cs.filter((r) => r >= 12).length * 0.9 + Math.max(0, len - 3) * 0.85;
      } else {
        if (cs.includes(14)) t += 1;
        if (cs.includes(13) && len >= 2) t += 0.7;
        if (cs.includes(12) && len >= 3 && (cs.includes(14) || cs.includes(13))) t += 0.35;
        if (trump && tl >= 3 && len <= 1) t += (2 - len) * 0.45;
      }
    }
    return t;
  };

  /* Plays one trick on any table. hands: array of arrays. */
  CG.playTrick = async (T, hands, leader, o) => {
    const plays = [];
    const order = o.order || ((i) => (leader + i) % hands.length);
    const players = o.players || hands.map((_, i) => order(i));
    T.trick(plays);
    for (const p of players) {
      const legal = o.legal(p, plays);
      T.turn(p);
      const card = await T.decide(p, { type: 'card', options: legal, prompt: o.prompt ? o.prompt(p, plays) : plays.length ? 'Your turn: follow suit if you can.' : 'Your lead: play any card.' }, () => o.ai(p, plays, legal));
      hands[p].splice(hands[p].indexOf(card), 1);
      plays.push({ p, card });
      if (o.onPlay) o.onPlay(p, card, plays);
      T.render();
      T.trick(plays);
      T.sound('card');
      if (o.stop && o.stop(plays)) break;
    }
    T.turn(-1);
    const winner = o.winner ? o.winner(plays) : CG.trickWinner(plays, o);
    await T.wait(850);
    T.collect(winner);
    await T.wait(250);
    T.trick([]);
    return { winner, plays };
  };

  CG.scoreTable = (heads, rows) =>
    `<table class="cg-score"><tr>${heads.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</table>`;

  /* ---------- the table (browser) ---------- */
  const POS = { S: 'S', N: 'N', E: 'E', W: 'W' };
  class Table {
    constructor(root, game, opts = {}) {
      this.root = root;
      this.game = game;
      this.n = game.seats.length;
      this.seats = game.seats;
      this.names = (game.names || ['You', 'Omar', 'Lina', 'Sami']).slice(0, this.n);
      this.human = 0;
      this.hands = Array.from({ length: this.n }, () => []);
      this.dead = false;
      this.speed = opts.speed || 1;
      this.muted = opts.muted || false;
      this.handOpts = {};
      this._build();
    }
    isHuman(p) { return p === this.human; }
    _build() {
      const seatHTML = this.seats
        .map((pos, i) => (i === this.human ? '' : `<div class="cg-seat pos-${pos}" data-p="${i}"><div class="cg-mini"></div><div class="cg-name">${TR(this.names[i])} <span class="cg-badge"></span></div></div>`))
        .join('');
      this.root.innerHTML = `<div class="cg-table seats-${this.n}">
        <div class="cg-side"></div><div class="cg-scores"></div>
        ${seatHTML}
        <div class="cg-center"><div class="cg-trick"></div><div class="cg-zone"></div></div>
        <div class="cg-me"><div class="cg-name">${TR(this.names[0])} <span class="cg-badge" data-p="0"></span></div>
          <div class="cg-msg" aria-live="polite"></div>
          <div class="cg-hand"></div><div class="cg-actions"></div></div>
        <div class="cg-modal" hidden><div class="cg-modal-box"></div></div>
      </div>`;
      const q = (s) => this.root.querySelector(s);
      this.el = { side: q('.cg-side'), scores: q('.cg-scores'), trick: q('.cg-trick'), zone: q('.cg-zone'), msgEl: q('.cg-msg'), hand: q('.cg-hand'), actions: q('.cg-actions'), modal: q('.cg-modal'), box: q('.cg-modal-box'), table: q('.cg-table') };
    }
    seatEl(p) { return p === this.human ? this.root.querySelector('.cg-me') : this.root.querySelector(`.cg-seat[data-p="${p}"]`); }
    bindHands(h, opts) { this.hands = h; this.handOpts = opts || {}; this.render(); }
    render(sel) {
      if (this.dead) return;
      for (let p = 0; p < this.n; p++) {
        if (p === this.human) continue;
        const el = this.seatEl(p).querySelector('.cg-mini');
        const k = (this.hands[p] || []).length;
        if (this.handOpts.open && this.handOpts.open(p)) el.innerHTML = CG.cardsHTML(this.hands[p], { cls: 'small' });
        else el.innerHTML = `<div class="cg-fan">${'<div class="cg-card back tiny"></div>'.repeat(Math.min(k, 8))}</div><span class="cg-count">${k}</span>`;
      }
      this._renderHand(sel);
    }
    _renderHand(state) {
      const h = this.hands[this.human] || [];
      const st = state || {};
      this.el.hand.innerHTML = h
        .map((c) => {
          let cls = '';
          if (st.legal) cls += st.legal.has(c.id) ? ' playable' : ' dim';
          if (st.selected && st.selected.has(c.id)) cls += ' selected';
          return CG.cardHTML(c, { cls });
        })
        .join('');
      this._fit();
    }
    _fit() {
      const cards = this.el.hand.children.length;
      if (!cards) return;
      const w = this.el.hand.clientWidth || 600;
      const cw = this.el.hand.firstElementChild.offsetWidth || 64;
      const ov = cards > 1 ? Math.min(6, (w - cw) / (cards - 1) - cw) : 0;
      this.el.hand.style.setProperty('--ov', ov + 'px');
    }
    msg(t) { if (!this.dead) this.el.msgEl.innerHTML = TR(t || ''); }
    side(html) { if (!this.dead) this.el.side.innerHTML = TR(html || ''); }
    scores(html) { if (!this.dead) this.el.scores.innerHTML = TR(html || ''); }
    zone(html) { if (!this.dead) this.el.zone.innerHTML = html || ''; }
    badge(p, t) {
      if (this.dead) return;
      const el = p === this.human ? this.root.querySelector('.cg-me .cg-badge') : this.seatEl(p).querySelector('.cg-badge');
      el.textContent = TR(t || '');
    }
    clearBadges() { for (let p = 0; p < this.n; p++) this.badge(p, ''); }
    turn(p) {
      if (this.dead) return;
      this.root.querySelectorAll('.cg-seat, .cg-me').forEach((e) => e.classList.remove('active'));
      if (p >= 0) this.seatEl(p).classList.add('active');
    }
    trick(plays) {
      if (this.dead) return;
      this.el.trick.innerHTML = plays.map((x) => `<div class="cg-slot at-${this.seats[x.p]}">${CG.cardHTML(x.card)}</div>`).join('');
    }
    collect(p) {
      if (this.dead) return;
      this.el.trick.classList.add('to-' + this.seats[p]);
      setTimeout(() => this.el.trick.classList.remove('to-' + this.seats[p]), 300);
    }
    sound(kind) {
      if (this.muted || this.dead) return;
      try {
        const A = (CG._ac = CG._ac || new (G.AudioContext || G.webkitAudioContext)());
        const t = A.currentTime;
        const o = A.createOscillator(), g = A.createGain();
        const f = { card: 320, win: 660, lose: 180, shuffle: 240 }[kind] || 300;
        o.type = kind === 'card' ? 'triangle' : 'sine';
        o.frequency.setValueAtTime(f, t);
        o.frequency.exponentialRampToValueAtTime(f * (kind === 'lose' ? 0.6 : 1.6), t + 0.08);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'card' ? 0.07 : 0.3));
        o.connect(g).connect(A.destination);
        o.start(t);
        o.stop(t + 0.32);
      } catch (e) { /* audio is optional */ }
    }
    wait(ms) {
      return new Promise((res, rej) => setTimeout(() => (this.dead ? rej(CG.ABORT) : res()), ms / this.speed));
    }
    _alive() { if (this.dead) throw CG.ABORT; }
    async decide(p, spec, ai) {
      this._alive();
      if (!this.isHuman(p)) {
        await this.wait(spec.type === 'card' ? 520 : 650);
        return ai();
      }
      this.turn(p);
      if (spec.type === 'card') return this._pickCard(spec);
      if (spec.type === 'cards') return this._pickCards(spec, ai);
      return this._choice(spec);
    }
    _buttons(list, onClick) {
      this.el.actions.innerHTML = list.map((b, i) => `<button type="button" class="cg-btn${b.primary ? ' primary' : ''}" data-i="${i}" ${b.disabled ? 'disabled' : ''}>${TR(b.label)}</button>`).join('');
      this.el.actions.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => onClick(list[+btn.dataset.i])));
    }
    _clearActions() { this.el.actions.innerHTML = ''; }
    _pickCard(spec) {
      return new Promise((res) => {
        const legal = new Set(spec.options.map((c) => c.id));
        this.msg(spec.prompt || 'Your turn');
        this._renderHand({ legal });
        const done = (v) => { this.el.hand.onclick = null; this._clearActions(); this._renderHand(); this.msg(''); res(v); };
        this.el.hand.onclick = (e) => {
          const el = e.target.closest('.cg-card');
          if (!el || !legal.has(el.dataset.id)) return;
          done(spec.options.find((c) => c.id === el.dataset.id));
        };
        if (spec.buttons) this._buttons(spec.buttons, (b) => done(b.value));
        else this._clearActions();
      });
    }
    _pickCards(spec, ai) {
      return new Promise((res) => {
        const sel = new Set();
        const hand = () => this.hands[this.human];
        const legal = spec.selectable ? new Set(spec.selectable.map((c) => c.id)) : null;
        this.msg(spec.prompt || 'Select cards');
        const draw = () => this._renderHand({ selected: sel, legal: legal || new Set(hand().map((c) => c.id)) });
        draw();
        const chosen = () => hand().filter((c) => sel.has(c.id));
        const done = (v) => { this.el.hand.onclick = null; this._clearActions(); this._renderHand(); this.msg(''); res(v); };
        this.el.hand.onclick = (e) => {
          const el = e.target.closest('.cg-card');
          if (!el || (legal && !legal.has(el.dataset.id))) return;
          sel.has(el.dataset.id) ? sel.delete(el.dataset.id) : sel.add(el.dataset.id);
          if (spec.max && sel.size > spec.max) sel.delete([...sel][0]);
          draw();
        };
        const btns = [{ label: spec.playLabel || 'Play', primary: true, act: 'play' }];
        if (spec.canPass) btns.push({ label: spec.passLabel || 'Pass', act: 'pass' });
        if (ai && spec.hint !== false) btns.push({ label: 'Hint', act: 'hint' });
        this._buttons(btns, (b) => {
          if (b.act === 'pass') return done(null);
          if (b.act === 'hint') {
            const h = ai();
            sel.clear();
            if (h) h.forEach((c) => sel.add(c.id));
            else this.msg('Hint: pass this turn.');
            return draw();
          }
          const v = spec.validate(chosen());
          if (v === true) done(chosen());
          else this.msg(`<span class="cg-err">${v || 'That move is not allowed.'}</span> ${spec.prompt || ''}`);
        });
      });
    }
    _choice(spec) {
      return new Promise((res) => {
        this.msg(spec.prompt || 'Choose');
        this._buttons(spec.options.map((o) => ({ label: o.label, disabled: o.disabled, value: o.value, primary: o.primary })), (b) => {
          this._clearActions();
          this.msg('');
          res(b.value);
        });
      });
    }
    summary(title, html, btn = 'Continue') {
      this._alive();
      return new Promise((res) => {
        this.el.box.innerHTML = `<h3>${TR(title)}</h3><div class="cg-sum">${TR(html)}</div><button type="button" class="cg-btn primary">${TR(btn)}</button>`;
        this.el.modal.hidden = false;
        this.el.box.querySelector('button').onclick = () => { this.el.modal.hidden = true; res(); };
      });
    }
    destroy() { this.dead = true; }
  }
  CG.Table = Table;

  /* Soft background music for the card tables: slow, quiet chords made in the browser
     (no audio files). Starts only after a tap, pauses while the tab is hidden. */
  CG.music = (() => {
    const CH = [[220, 277.18, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [196, 246.94, 329.63]];
    let ac = null, bus = null, timer = 0, on = false, i = 0;
    const chord = () => {
      if (!ac || document.hidden) return;
      const t = ac.currentTime;
      CH[i++ % CH.length].forEach((f, k) => {
        const o = ac.createOscillator(), g = ac.createGain();
        o.type = k ? 'sine' : 'triangle';
        o.frequency.value = k ? f : f / 2;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(k ? 0.014 : 0.02, t + 1.4);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 4.6);
        o.connect(g).connect(bus);
        o.start(t);
        o.stop(t + 4.7);
      });
    };
    return {
      get on() { return on; },
      start() {
        if (on) return;
        try {
          ac = CG._ac = CG._ac || new (G.AudioContext || G.webkitAudioContext)();
          if (ac.state === 'suspended') ac.resume();
          if (!bus) {
            bus = ac.createBiquadFilter();
            bus.type = 'lowpass';
            bus.frequency.value = 1400;
            bus.connect(ac.destination);
          }
          on = true;
          chord();
          timer = setInterval(chord, 4000);
        } catch (e) { /* audio is optional */ }
      },
      stop() { on = false; clearInterval(timer); },
    };
  })();

  /* Mounts a game into a page element with start / new game controls. */
  CG.mount = (root, id) => {
    const game = CG.games[id];
    let T = null;
    const prefs = (() => { try { return JSON.parse(localStorage.getItem('cg-prefs') || '{}'); } catch (e) { return {}; } })();
    const save = () => { try { localStorage.setItem('cg-prefs', JSON.stringify(prefs)); } catch (e) { /* ignore */ } };
    // The shared Habibi Apps controls (Full screen, Neon Night, Music, Sound) when they have loaded; the old ones otherwise.
    const shared = !!(G.HB && G.HB.controls);
    root.innerHTML = `<div class="cg-bar"><button type="button" class="cg-btn small" data-a="new">${TR('New game')}</button>
      <label class="cg-tog"><input type="checkbox" data-a="fast" ${prefs.fast ? 'checked' : ''}> ${TR('Fast')}</label>
      ${shared ? '' : `<label class="cg-tog"><input type="checkbox" data-a="sound" ${prefs.muted ? '' : 'checked'}> ${TR('Sound')}</label>
      <button type="button" class="cg-btn small" data-a="full" aria-pressed="false">${TR('⛶ Full screen')}</button>`}</div><div class="cg-stage"></div>`;
    const stage = root.querySelector('.cg-stage');
    const start = async () => {
      if (shared && prefs.music !== false) CG.music.start();
      if (T) T.destroy();
      T = new Table(stage, game, { speed: prefs.fast ? 2.2 : 1, muted: !!prefs.muted });
      const me = T;
      try {
        while (!me.dead) {
          const result = await game.play(me);
          me.sound('win');
          await me.summary('Game over', result || '', 'Play again');
        }
      } catch (e) {
        if (e !== CG.ABORT) { console.error(e); me.msg('Something went wrong. Press New game to restart.'); }
      }
    };
    const intro = () => {
      stage.innerHTML = `<div class="cg-intro"><div class="cg-intro-cards">${CG.cardHTML({ s: 'S', r: 14, id: 'x1' })}${CG.cardHTML({ s: 'H', r: 13, id: 'x2' })}${CG.cardHTML(null, { back: true })}</div>
        <p>${TR(game.blurb || '')}</p><button type="button" class="cg-btn primary big">${TR(`Play ${game.title}`)}</button></div>`;
      stage.querySelector('button').onclick = start;
    };
    root.querySelector('[data-a="new"]').onclick = start;
    root.querySelector('[data-a="fast"]').onchange = (e) => { prefs.fast = e.target.checked; save(); if (T) T.speed = prefs.fast ? 2.2 : 1; };
    if (shared) {
      G.HB.controls(root.querySelector('.cg-bar'), {
        full: root,
        onFull: () => T && !T.dead && T._fit(),
        music: { on: prefs.music !== false, set: (on) => { prefs.music = on; save(); if (on) CG.music.start(); else CG.music.stop(); } },
        sound: { on: !prefs.muted, set: (on) => { prefs.muted = !on; save(); if (T) T.muted = prefs.muted; } },
      });
      G.addEventListener('resize', () => T && !T.dead && T._fit());
      intro();
      return;
    }
    root.querySelector('[data-a="sound"]').onchange = (e) => { prefs.muted = !e.target.checked; save(); if (T) T.muted = prefs.muted; };
    // Full screen: the real Fullscreen API where it exists, a fixed full-window mode elsewhere (iPhone Safari).
    const fullBtn = root.querySelector('[data-a="full"]');
    const isFull = () => root.classList.contains('cg-full');
    const setFull = (on) => {
      root.classList.toggle('cg-full', on);
      document.documentElement.classList.toggle('cg-noscroll', on);
      fullBtn.textContent = TR(on ? '✕ Exit full screen' : '⛶ Full screen');
      fullBtn.setAttribute('aria-pressed', String(on));
      setTimeout(() => T && !T.dead && T._fit(), 60);
    };
    fullBtn.onclick = async () => {
      if (isFull()) {
        if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (e) { /* ignore */ } }
        setFull(false);
        return;
      }
      setFull(true);
      if (root.requestFullscreen) { try { await root.requestFullscreen({ navigationUI: 'hide' }); } catch (e) { /* stays in full-window mode */ } }
    };
    document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && isFull()) setFull(false); });
    G.addEventListener('resize', () => T && !T.dead && T._fit());
    intro();
  };

  G.addEventListener && G.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-cardgame]').forEach((el) => CG.mount(el, el.dataset.cardgame));
  });
})(typeof window !== 'undefined' ? window : globalThis);
