/* Whot (Nigeria). Match the shape or the number. Special cards: 1 Hold On, 2 Pick Two, 5 Pick Three, 8 Suspension, 14 General Market, 20 Whot (call a shape). */
(function () {
  const { CG } = window;
  const SHAPES = ['ci', 'tr', 'cr', 'sq', 'st'];
  const NUMS = {
    ci: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    tr: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
    cr: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    sq: [1, 2, 3, 5, 7, 10, 11, 13, 14],
    st: [1, 2, 3, 4, 5, 7, 8],
  };
  const whotDeck = () => {
    const d = [];
    for (const s of SHAPES) for (const r of NUMS[s]) d.push({ s, r, id: s + r });
    for (let i = 0; i < 5; i++) d.push({ s: 'W', r: 20, id: 'W20_' + i });
    return d;
  };
  const special = (c) => [1, 2, 5, 8, 14, 20].includes(c.r);
  const value = (c) => (c.s === 'st' ? c.r * 2 : c.r);
  CG.register({
    id: 'whot',
    title: 'Whot',
    blurb: 'Match the shape or the number on the pile. Hit the next player with Pick Two, freeze them with Suspension, or play Whot and call any shape. First to empty their hand wins.',
    seats: ['S', 'W', 'N', 'E'],
    names: ['You', 'Tunde', 'Ngozi', 'Emeka'],
    async play(T) {
      let market = CG.shuffle(whotDeck());
      const hands = CG.dealHands(market, 4, 5);
      let pile = [];
      do { const c = market.pop(); pile.push(c); if (special(c)) { market.unshift(pile.pop()); } } while (!pile.length);
      let called = null;
      const sort = () => hands[0].sort((a, b) => SHAPES.concat('W').indexOf(a.s) - SHAPES.concat('W').indexOf(b.s) || a.r - b.r);
      sort();
      T.bindHands(hands);
      T.clearBadges();
      T.sound('shuffle');
      const top = () => pile[pile.length - 1];
      const draw = (p, k) => {
        let got = 0;
        for (let i = 0; i < k; i++) {
          if (!market.length) {
            const keep = pile.pop();
            market = CG.shuffle(pile);
            pile = [keep];
          }
          if (!market.length) break;
          hands[p].push(market.pop());
          got++;
        }
        if (p === 0) sort();
        return got;
      };
      const showPile = () => {
        const t = top();
        T.zone(`<div class="whot-pile"><div class="whot-market">${CG.cardHTML(null, { back: true })}<span>Market ${market.length}</span></div><div>${CG.cardHTML(t)}${called ? `<span class="whot-call">Called: ${CG.SYM[called]} ${CG.SUIT_NAME[called]}</span>` : ''}</div></div>`);
      };
      const fits = (c) => {
        if (c.s === 'W') return true;
        const t = top();
        if (t.s === 'W') return called ? c.s === called : true;
        return c.s === t.s || c.r === t.r;
      };
      let p = Math.floor(CG.rnd() * 4);
      let winner = -1;
      let guard = 0;
      while (winner < 0 && guard++ < 600) {
        showPile();
        T.render();
        const legal = hands[p].filter(fits);
        const nextP = (p + 1) % 4;
        const card = await T.decide(p, {
          type: 'card',
          options: legal,
          prompt: legal.length ? 'Match the shape or number, or go to market.' : 'Nothing matches. Go to market.',
          buttons: [{ label: 'Go to market', value: 'market' }],
        }, () => {
          if (!legal.length) return 'market';
          const counts = {};
          hands[p].forEach((c) => (counts[c.s] = (counts[c.s] || 0) + 1));
          const nextFew = hands[nextP].length <= 2;
          const sc = (c) => {
            if (c.s === 'W') return legal.length === 1 ? 50 : -20;
            let v = (counts[c.s] || 0) * 2 + c.r / 10;
            if ((c.r === 2 || c.r === 5) && nextFew) v += 30;
            if (c.r === 1 || c.r === 14) v += 6;
            if (c.r === 8 && nextFew) v += 20;
            return v;
          };
          return legal.slice().sort((a, b) => sc(b) - sc(a))[0];
        });
        if (card === 'market') {
          draw(p, 1);
          T.badge(p, 'Went to market');
          T.sound('card');
          if (!market.length && pile.length <= 1) break;
          p = nextP;
          continue;
        }
        hands[p].splice(hands[p].indexOf(card), 1);
        pile.push(card);
        called = null;
        T.badge(p, hands[p].length === 1 ? 'Last card!' : '');
        T.sound('card');
        if (!hands[p].length) { winner = p; showPile(); T.render(); break; }
        let next = nextP;
        if (card.r === 20) {
          showPile();
          called = await T.decide(p, { type: 'choice', prompt: 'Whot! Call the shape the next player must play:', options: SHAPES.map((s) => ({ label: `${CG.SYM[s]} ${CG.SUIT_NAME[s]}`, value: s })) }, () => {
            const counts = {};
            hands[p].filter((c) => c.s !== 'W').forEach((c) => (counts[c.s] = (counts[c.s] || 0) + 1));
            return Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || 'ci';
          });
          T.msg(`${CG.v(T, p, 'calls')} ${CG.SUIT_NAME[called]}.`);
        } else if (card.r === 1) { next = p; T.msg(`Hold on: ${CG.v(T, p, 'plays', 'play')} again.`); }
        else if (card.r === 2 || card.r === 5) {
          const k = card.r === 2 ? 2 : 3;
          draw(nextP, k);
          T.badge(nextP, `Picked ${k}`);
          T.msg(`${CG.v(T, nextP, 'picks', 'pick')} ${k} and ${nextP === 0 ? 'miss' : 'misses'} a turn.`);
          next = (nextP + 1) % 4;
        } else if (card.r === 8) { T.badge(nextP, 'Suspended'); T.msg(`Suspension: ${CG.v(T, nextP, 'misses', 'miss')} a turn.`); next = (nextP + 1) % 4; }
        else if (card.r === 14) {
          for (let q = 0; q < 4; q++) if (q !== p) draw(q, 1);
          T.msg(`General market: everyone else picks one. ${CG.v(T, p, 'plays', 'play')} again.`);
          next = p;
        }
        T.render();
        await T.wait(p === 0 ? 300 : 200);
        p = next;
      }
      if (winner < 0) {
        const totals = hands.map((h) => h.reduce((a, c) => a + value(c), 0));
        winner = totals.indexOf(Math.min(...totals));
        return `<p>The market ran dry. Lowest card total wins: ${winner === 0 ? 'you!' : T.names[winner]}.</p>` + CG.scoreTable(['Player', 'Card total'], T.names.map((nm, i) => [nm, totals[i]]));
      }
      return `<p>${winner === 0 ? 'Check up! You win!' : `${T.names[winner]} says check up and wins.`}</p>` + CG.scoreTable(['Player', 'Cards left'], T.names.map((nm, i) => [nm, hands[i].length]));
    },
  });
})();
