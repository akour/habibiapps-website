/* Trix (Jordan, Levant). Four players, five contracts per kingdom. */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  const CONTRACTS = {
    king: { name: 'King of Hearts', short: 'King' },
    queens: { name: 'Queens', short: 'Queens' },
    diamonds: { name: 'Diamonds', short: 'Diamonds' },
    collections: { name: 'Collections', short: 'Collections' },
    trix: { name: 'Trix', short: 'Trix' },
  };
  const isKH = (c) => c.s === 'H' && c.r === 13;

  function aiContract(hand, left) {
    const by = (s) => CG.bySuit(hand, s);
    const risk = {
      king: hand.some(isKH) ? (by('H').length >= 4 ? 30 : 70) : by('H').some((c) => c.r === 14) && by('H').length < 3 ? 25 : 12,
      queens: hand.filter((c) => c.r === 12).reduce((a, q) => a + (by(q.s).length <= 3 ? 22 : 12), 0) + 10,
      diamonds: by('D').filter((c) => c.r >= 10).length * 12 + (by('D').length > 4 ? 10 : 0) + 15,
      collections: hand.filter((c) => c.r >= 13).length * 14 + 10,
      trix: 60 - hand.filter((c) => c.r === 11).length * 28 - hand.filter((c) => c.r === 10 || c.r === 12).length * 6,
    };
    return left.slice().sort((a, b) => risk[a] - risk[b])[0];
  }

  CG.register({
    id: 'trix',
    title: 'Trix',
    blurb: 'Every player owns a kingdom of five contracts: King of Hearts, Queens, Diamonds, Collections and the Trix layout. Avoid penalty cards, then race to empty your hand.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const n = 4;
      const score = [0, 0, 0, 0];
      const len = await T.decide(0, { type: 'choice', prompt: 'How long a game?', options: [{ label: 'Short: 1 kingdom (5 deals)', value: 1, primary: true }, { label: 'Full: 4 kingdoms (20 deals)', value: 4 }] }, () => 1);
      let owner = Math.floor(CG.rnd() * 4);
      const board = (extra = '') => T.scores(CG.scoreTable(['Player', 'Score'], T.names.map((nm, i) => [nm, score[i]])) + extra);
      board();
      for (let k = 0; k < len; k++, owner = (owner + 1) % 4) {
        const left = Object.keys(CONTRACTS);
        while (left.length) {
          const deck = CG.shuffle(CG.deck());
          const hands = CG.dealHands(deck, 4, 13);
          CG.sortHand(hands[0]);
          T.bindHands(hands);
          T.clearBadges();
          T.badge(owner, 'Kingdom');
          T.side(`${T.names[owner]}'s kingdom<br>Choosing a contract…`);
          T.sound('shuffle');
          const c = await T.decide(owner, { type: 'choice', prompt: 'Your kingdom: choose the next contract', options: left.map((x) => ({ label: CONTRACTS[x].name, value: x })) }, () => aiContract(hands[owner], left));
          left.splice(left.indexOf(c), 1);
          T.side(`${T.names[owner]}'s kingdom<br><b>${CONTRACTS[c].name}</b><br><small>Left: ${left.map((x) => CONTRACTS[x].short).join(', ') || 'none'}</small>`);
          const gain = c === 'trix' ? await playTrix(T, hands, owner) : await playTricks(T, hands, owner, c);
          gain.forEach((g, i) => (score[i] += g));
          board();
          await T.summary(CONTRACTS[c].name, CG.scoreTable(['Player', 'This deal', 'Total'], T.names.map((nm, i) => [nm, (gain[i] > 0 ? '+' : '') + gain[i], score[i]])));
        }
      }
      const best = Math.max(...score);
      const winners = T.names.filter((_, i) => score[i] === best);
      return `<p>${winners.includes('You') ? 'You win!' : `${winners.join(' & ')} wins.`}</p>` + CG.scoreTable(['Player', 'Final'], T.names.map((nm, i) => [nm, score[i]]));
    },
  });

  async function playTricks(T, hands, owner, c) {
    const gain = [0, 0, 0, 0];
    const taken = [0, 0, 0, 0];
    const pen = {
      king: (x) => (isKH(x) ? 75 : x.s === 'H' && x.r === 14 ? 4 : 0),
      queens: (x) => (x.r === 12 ? 25 : x.r >= 13 ? 3 : 0),
      diamonds: (x) => (x.s === 'D' ? 10 : 0),
      collections: (x) => (x.r >= 13 ? 4 : 0),
    }[c];
    let leader = owner;
    let queens = 0, diamonds = 0;
    for (let t = 0; t < 13; t++) {
      const { winner, plays } = await CG.playTrick(T, hands, leader, {
        trump: null,
        legal: (p, plays) => {
          const h = hands[p];
          if (!plays.length) {
            if (c === 'king' || c === 'diamonds') {
              const s = c === 'king' ? 'H' : 'D';
              const non = h.filter((x) => x.s !== s);
              return non.length ? non : h.slice();
            }
            return h.slice();
          }
          const f = CG.follow(h, plays);
          if (c === 'king' && f.some(isKH) && f[0].s !== plays[0].card.s) return f.filter(isKH);
          return f;
        },
        prompt: (p, plays) => (!plays.length && (c === 'king' || c === 'diamonds') ? `Your lead (you may not lead ${c === 'king' ? 'hearts' : 'diamonds'} unless you have nothing else).` : plays.length ? 'Follow suit if you can.' : 'Your lead.'),
        ai: (p, plays, legal) => CG.trickAI({ p, legal, plays, trump: null, mode: 'lose', penalty: pen }),
      });
      const cards = plays.map((x) => x.card);
      taken[winner]++;
      if (c === 'king' && cards.some(isKH)) { gain[winner] -= 75; T.msg(`${winner === 0 ? 'You' : T.names[winner]} took the King of Hearts.`); await T.wait(900); break; }
      if (c === 'queens') { const q = cards.filter((x) => x.r === 12).length; gain[winner] -= 25 * q; queens += q; if (queens === 4) break; }
      if (c === 'diamonds') { const d = cards.filter((x) => x.s === 'D').length; gain[winner] -= 10 * d; diamonds += d; if (diamonds === 13) break; }
      if (c === 'collections') gain[winner] -= 15;
      T.badge(winner, `${taken[winner]} trick${taken[winner] > 1 ? 's' : ''}${gain[winner] ? ' · ' + gain[winner] : ''}`);
      leader = winner;
    }
    return gain;
  }

  async function playTrix(T, hands, owner) {
    const rows = { S: null, H: null, D: null, C: null }; // {lo, hi}
    const legalFor = (h) => h.filter((c) => {
      const r = rows[c.s];
      if (!r) return c.r === 11;
      return c.r === r.lo - 1 || c.r === r.hi + 1;
    });
    const draw = () => T.zone(`<div class="trix-rows">${CG.SUITS.map((s) => {
      const r = rows[s];
      if (!r) return `<div class="trix-row empty"><span class="suit-${s}">${S[s]}</span> waiting for J${S[s]}</div>`;
      const cs = CG.range(r.lo, r.hi).map((x) => ({ s, r: x, id: s + x }));
      return `<div class="trix-row">${CG.cardsHTML(cs, { cls: 'small stack' })}</div>`;
    }).join('')}</div>`);
    const order = [];
    const pts = [200, 150, 100, 50];
    const gain = [0, 0, 0, 0];
    draw();
    let p = owner;
    let guard = 0;
    while (order.length < 3 && guard++ < 400) {
      if (!hands[p].length) { p = (p + 1) % 4; continue; }
      const legal = legalFor(hands[p]);
      T.turn(p);
      if (!legal.length) {
        T.badge(p, 'Pass');
        if (p === T.human) { T.msg('No card fits. You pass.'); await T.wait(900); } else await T.wait(350);
      } else {
        const card = await T.decide(p, { type: 'card', options: legal, prompt: 'Play a Jack, or a card next to a row (one lower or one higher).' }, () => {
          // prefer cards that keep our own following cards playable
          const score = (c) => {
            const next = c.r <= 11 ? c.r - 1 : c.r + 1;
            const own = hands[p].some((x) => x.s === c.s && x.r === next) ? 3 : 0;
            return own + (c.r === 11 ? 1 : 0) + CG.rnd();
          };
          return legal.slice().sort((a, b) => score(b) - score(a))[0];
        });
        hands[p].splice(hands[p].indexOf(card), 1);
        const r = rows[card.s];
        if (!r) rows[card.s] = { lo: 11, hi: 11 };
        else if (card.r < r.lo) r.lo = card.r;
        else r.hi = card.r;
        T.badge(p, '');
        T.sound('card');
        T.render();
        draw();
        if (!hands[p].length) {
          gain[p] = pts[order.length];
          order.push(p);
          T.badge(p, `Out · +${gain[p]}`);
        }
      }
      p = (p + 1) % 4;
    }
    for (let i = 0; i < 4; i++) if (!order.includes(i)) { gain[i] = pts[3]; order.push(i); T.badge(i, `+${pts[3]}`); }
    T.zone('');
    return gain;
  }
})();
