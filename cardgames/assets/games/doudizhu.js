/* Dou Dizhu, Fight the Landlord (China). Three players, 54 cards. The landlord plays alone against two farmers. */
(function () {
  const { CG } = window;
  const NAMES = { single: 'Single', pair: 'Pair', triple: 'Triple', triple1: 'Triple + 1', triple2: 'Triple + pair', straight: 'Straight', pairs: 'Pair sequence', plane: 'Airplane', plane1: 'Airplane + wings', plane2: 'Airplane + wings', four2: 'Four + two', four22: 'Four + two pairs', bomb: 'Bomb', rocket: 'Rocket' };

  function analyze(cs) {
    const n = cs.length;
    if (!n) return null;
    const cnt = {};
    cs.forEach((c) => (cnt[c.r] = (cnt[c.r] || 0) + 1));
    const ranks = Object.keys(cnt).map(Number).sort((a, b) => a - b);
    const by = (k) => ranks.filter((r) => cnt[r] === k);
    const consec = (rs) => rs.every((r, i) => i === 0 || r === rs[i - 1] + 1) && rs[rs.length - 1] <= 14;
    if (n === 1) return { type: 'single', main: ranks[0], len: 1 };
    if (n === 2 && cnt[16] && cnt[17]) return { type: 'rocket', main: 99, len: 1 };
    if (n === 2 && ranks.length === 1) return { type: 'pair', main: ranks[0], len: 1 };
    if (n === 3 && ranks.length === 1) return { type: 'triple', main: ranks[0], len: 1 };
    if (n === 4 && ranks.length === 1) return { type: 'bomb', main: ranks[0], len: 1 };
    if (n === 4 && by(3).length === 1) return { type: 'triple1', main: by(3)[0], len: 1 };
    if (n === 5 && by(3).length === 1 && by(2).length === 1) return { type: 'triple2', main: by(3)[0], len: 1 };
    if (n >= 5 && ranks.length === n && consec(ranks)) return { type: 'straight', main: ranks[0], len: n };
    if (n >= 6 && n % 2 === 0 && by(2).length === n / 2 && consec(ranks)) return { type: 'pairs', main: ranks[0], len: n / 2 };
    if (n === 6 && by(4).length === 1) return { type: 'four2', main: by(4)[0], len: 1 };
    if (n === 8 && by(4).length === 1 && by(2).length === 2) return { type: 'four22', main: by(4)[0], len: 1 };
    const trip = ranks.filter((r) => cnt[r] >= 3 && r <= 14);
    for (let k = Math.floor(n / 3); k >= 2; k--) {
      for (let i = 0; i + k <= trip.length; i++) {
        const seq = trip.slice(i, i + k);
        if (!consec(seq)) continue;
        const rest = n - 3 * k;
        if (rest === 0) return { type: 'plane', main: seq[0], len: k };
        if (rest === k) return { type: 'plane1', main: seq[0], len: k };
        if (rest === 2 * k) {
          const left = Object.assign({}, cnt);
          seq.forEach((r) => (left[r] -= 3));
          if (Object.values(left).every((v) => v === 0 || v === 2 || v === 4)) return { type: 'plane2', main: seq[0], len: k };
        }
      }
    }
    return null;
  }
  function beats(c, prev) {
    if (!c) return false;
    if (!prev) return true;
    if (c.type === 'rocket') return true;
    if (prev.type === 'rocket') return false;
    if (c.type === 'bomb' && prev.type !== 'bomb') return true;
    return c.type === prev.type && c.len === prev.len && c.main > prev.main;
  }
  function gen(hand) {
    const g = {};
    hand.forEach((c) => (g[c.r] = g[c.r] || []).push(c));
    const ranks = Object.keys(g).map(Number).sort((a, b) => a - b);
    const out = [];
    const kick = (excl, k, size) => {
      const pool = ranks.filter((r) => !excl.includes(r) && g[r].length >= size && !(size === 1 && r >= 16 && g[16] && g[17])).sort((a, b) => (g[a].length === size ? 0 : 1) - (g[b].length === size ? 0 : 1) || a - b);
      return pool.length < k ? null : pool.slice(0, k).flatMap((r) => g[r].slice(0, size));
    };
    for (const r of ranks) {
      const cs = g[r];
      out.push([cs[0]]);
      if (cs.length >= 2) out.push(cs.slice(0, 2));
      if (cs.length >= 3) {
        out.push(cs.slice(0, 3));
        const k1 = kick([r], 1, 1); if (k1) out.push(cs.slice(0, 3).concat(k1));
        const k2 = kick([r], 1, 2); if (k2) out.push(cs.slice(0, 3).concat(k2));
      }
      if (cs.length === 4) {
        out.push(cs.slice());
        const k = kick([r], 2, 1); if (k) out.push(cs.concat(k));
      }
    }
    if (g[16] && g[17]) out.push([g[16][0], g[17][0]]);
    const has = (r, k) => g[r] && g[r].length >= k;
    for (let L = 5; L <= 12; L++) for (let s = 3; s + L - 1 <= 14; s++) { const rs = CG.range(s, s + L - 1); if (rs.every((r) => has(r, 1))) out.push(rs.map((r) => g[r][0])); }
    for (let L = 3; L <= 10; L++) for (let s = 3; s + L - 1 <= 14; s++) { const rs = CG.range(s, s + L - 1); if (rs.every((r) => has(r, 2))) out.push(rs.flatMap((r) => g[r].slice(0, 2))); }
    for (let k = 2; k <= 6; k++) for (let s = 3; s + k - 1 <= 14; s++) {
      const rs = CG.range(s, s + k - 1);
      if (!rs.every((r) => has(r, 3))) continue;
      const body = rs.flatMap((r) => g[r].slice(0, 3));
      out.push(body);
      const w1 = kick(rs, k, 1); if (w1) out.push(body.concat(w1));
      const w2 = kick(rs, k, 2); if (w2) out.push(body.concat(w2));
    }
    return out.filter((m) => analyze(m));
  }
  function chooseAI(hand, prev, ctx) {
    const moves = gen(hand).map((m) => ({ m, a: analyze(m) })).filter((x) => beats(x.a, prev));
    if (!moves.length) return null;
    const whole = moves.find((x) => x.m.length === hand.length);
    if (whole) return whole.m;
    const cnt = {};
    hand.forEach((c) => (cnt[c.r] = (cnt[c.r] || 0) + 1));
    const splitPen = (m) => {
      const used = {};
      m.forEach((c) => (used[c.r] = (used[c.r] || 0) + 1));
      return Object.keys(used).reduce((a, r) => a + (used[r] < cnt[r] ? (cnt[r] === 4 ? 12 : 4) : 0), 0);
    };
    const danger = ctx.oppMin <= 2;
    const cost = (x) => {
      let c = x.a.main + splitPen(x.m);
      if (x.a.type === 'bomb' || x.a.type === 'rocket') c += danger || hand.length <= 6 ? 5 : 60;
      if (!prev) c -= x.m.length * 2.5;
      if (x.m.some((y) => y.r >= 15) && hand.length > 6 && !danger) c += 8;
      return c;
    };
    if (prev && ctx.partnerLed && !danger) return null;
    if (prev && !danger && prev.main >= 14 && !ctx.oppLed) return null;
    moves.sort((a, b) => cost(a) - cost(b));
    // with a farmer about to go out, lead high singles rather than low ones
    if (!prev && danger && moves[0].a.type === 'single') {
      const nonSingle = moves.find((x) => x.a.type !== 'single');
      if (nonSingle) return nonSingle.m;
      return moves.filter((x) => x.a.type === 'single').sort((a, b) => b.a.main - a.a.main)[0].m;
    }
    return moves[0].m;
  }

  CG.register({
    id: 'dou-dizhu',
    title: 'Dou Dizhu',
    blurb: 'Fight the Landlord: bid to become the landlord and play alone against two farmers, or team up as a farmer to stop them. Shed singles, pairs, straights, airplanes and bombs.',
    seats: ['S', 'E', 'W'],
    names: ['You', 'Wei', 'Mei'],
    analyze,
    beats,
    gen,
    async play(T) {
      const score = [0, 0, 0];
      const rounds = 5;
      const board = (r) => T.scores(CG.scoreTable(['Player', 'Points'], T.names.map((nm, i) => [nm, score[i]])) + `<small>Round ${r} of ${rounds}</small>`);
      for (let round = 1; round <= rounds; round++) {
        board(round);
        let hands, kitty, bid = 0, landlord = -1;
        while (landlord < 0) {
          const deck = CG.shuffle(CG.deck({ ranks: CG.range(3, 15), jokers: 2 }));
          hands = CG.dealHands(deck, 3, 17);
          kitty = deck.splice(0, 3);
          hands[0].sort((a, b) => b.r - a.r);
          T.bindHands(hands);
          T.clearBadges();
          T.side('Bidding for landlord');
          T.zone(`<div class="ddz-kitty">${kitty.map(() => CG.cardHTML(null, { back: true, cls: 'small' })).join('')}</div>`);
          T.sound('shuffle');
          const first = Math.floor(CG.rnd() * 3);
          bid = 0;
          for (let i = 0; i < 3 && bid < 3; i++) {
            const p = (first + i) % 3;
            const opts = [{ label: 'Pass', value: 0 }].concat([1, 2, 3].filter((b) => b > bid).map((b) => ({ label: `${b} point${b > 1 ? 's' : ''}`, value: b })));
            const b = await T.decide(p, { type: 'choice', prompt: 'Bid to be the landlord (you play alone for these stakes):', options: opts }, () => {
              const h = hands[p];
              const cnt = {};
              h.forEach((c) => (cnt[c.r] = (cnt[c.r] || 0) + 1));
              let s = h.filter((c) => c.r >= 15).length * 1.2 + (cnt[16] ? 1 : 0) + (cnt[17] ? 1.5 : 0) + Object.values(cnt).filter((v) => v === 4).length * 2 + (cnt[14] || 0) * 0.4;
              const want = s >= 7 ? 3 : s >= 5 ? 2 : s >= 3.5 ? 1 : 0;
              return want > bid ? want : 0;
            });
            T.badge(p, b ? `Bid ${b}` : 'Pass');
            if (b) { bid = b; landlord = p; }
          }
          if (landlord < 0) { T.msg('Nobody bid. Redealing.'); await T.wait(1300); }
        }
        hands[landlord].push(...kitty);
        hands[0].sort((a, b) => b.r - a.r);
        T.render();
        T.clearBadges();
        T.badge(landlord, 'Landlord');
        T.side(`Landlord: ${T.names[landlord]} · stake ${bid}`);
        T.zone(`<div class="ddz-kitty"><small>Landlord's 3 cards</small>${CG.cardsHTML(kitty, { cls: 'small' })}</div>`);
        await T.wait(1500);
        let mult = 1;
        const played = [0, 0, 0];
        let last = null; // {p, cards, a}
        let p = landlord;
        let passes = 0;
        let winner = -1;
        let guard = 0;
        const show = () => T.zone(last ? `<div class="ddz-last"><small>${T.names[last.p]}: ${NAMES[last.a.type]}</small>${CG.cardsHTML(last.cards)}</div>` : `<div class="ddz-last"><small>${T.names[p]} leads</small></div>`);
        while (winner < 0 && guard++ < 400) {
          if (last && last.p === p) { last = null; passes = 0; }
          show();
          T.turn(p);
          const prev = last ? last.a : null;
          const isFarmer = (q) => q !== landlord;
          const ctx = {
            partnerLed: last && isFarmer(p) && isFarmer(last.p) && last.p !== p,
            oppLed: last && (isFarmer(p) ? last.p === landlord : true),
            oppMin: Math.min(...[0, 1, 2].filter((q) => q !== p && (isFarmer(p) ? q === landlord : true)).map((q) => hands[q].length)),
          };
          const move = await T.decide(p, {
            type: 'cards',
            prompt: prev ? `Beat the ${NAMES[prev.type].toLowerCase()} with the same kind of combination, higher, or pass.` : 'Your lead: play any combination.',
            canPass: !!prev,
            validate: (sel) => {
              const a = analyze(sel);
              if (!a) return 'That is not a valid combination.';
              if (!beats(a, prev)) return prev ? 'That does not beat the cards on the table.' : 'Not allowed.';
              return true;
            },
          }, () => chooseAI(hands[p], prev, ctx));
          if (!move) {
            T.badge(p, 'Pass');
            passes++;
          } else {
            const a = analyze(move);
            for (const c of move) hands[p].splice(hands[p].indexOf(c), 1);
            if (a.type === 'bomb' || a.type === 'rocket') { mult *= 2; T.msg(`${NAMES[a.type]}! Stakes double.`); T.sound('win'); }
            else T.sound('card');
            last = { p, cards: move, a };
            played[p]++;
            passes = 0;
            T.badge(p, p === landlord ? 'Landlord' : '');
            if (p === landlord) T.badge(p, 'Landlord');
            T.render();
            show();
            if (!hands[p].length) winner = p;
          }
          p = (p + 1) % 3;
        }
        T.turn(-1);
        const lw = winner === landlord;
        const spring = lw ? played.every((x, i) => i === landlord || x === 0) : played[landlord] === 1;
        if (spring) mult *= 2;
        const unit = bid * mult;
        const gain = [0, 1, 2].map((q) => (q === landlord ? (lw ? 2 * unit : -2 * unit) : lw ? -unit : unit));
        gain.forEach((g, i) => (score[i] += g));
        board(round);
        const youWon = (landlord === 0) === lw;
        await T.summary(lw ? `The landlord (${T.names[landlord]}) wins` : 'The farmers win', `<p>${youWon ? 'You are on the winning side.' : 'You are on the losing side.'} Stake ${bid} × ${mult}${spring ? ' (spring!)' : ''}</p>` + CG.scoreTable(['Player', 'Round', 'Total'], T.names.map((nm, i) => [nm + (i === landlord ? ' (L)' : ''), (gain[i] > 0 ? '+' : '') + gain[i], score[i]])));
      }
      const best = Math.max(...score);
      const w = T.names.filter((_, i) => score[i] === best);
      return `<p>${w.includes('You') ? 'You win the match!' : `${w.join(' & ')} wins the match.`}</p>` + CG.scoreTable(['Player', 'Final'], T.names.map((nm, i) => [nm, score[i]]));
    },
  });
})();
