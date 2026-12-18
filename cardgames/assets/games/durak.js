/* Durak (Russia). 36-card deck, trump under the stock. Attack, defend, and don't be the last one holding cards: that player is the durak (the fool). */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  CG.register({
    id: 'durak',
    title: 'Durak',
    blurb: 'A one-on-one duel with Ivan. Attack with any card, defend with a higher card of the same suit or a trump, and get rid of all your cards before the deck runs out on you.',
    seats: ['S', 'N'],
    names: ['You', 'Ivan'],
    async play(T) {
      const deck = CG.shuffle(CG.deck({ ranks: [6, 7, 8, 9, 10, 11, 12, 13, 14] }));
      const hands = CG.dealHands(deck, 2, 6);
      const trumpCard = deck[0];
      const trump = trumpCard.s;
      const val = (c) => c.r + (c.s === trump ? 20 : 0);
      const sort = () => CG.sortHand(hands[0], { trump, suitOrder: ['S', 'H', 'C', 'D'] });
      sort();
      T.bindHands(hands);
      T.clearBadges();
      T.sound('shuffle');
      const beats = (d, a) => (d.s === a.s && d.r > a.r) || (d.s === trump && a.s !== trump);
      const side = () => T.side(`<div class="durak-stock">${deck.length ? `<div class="durak-trump">${CG.cardHTML(trumpCard, { cls: 'small' })}${deck.length > 1 ? CG.cardHTML(null, { back: true, cls: 'small' }) : ''}</div>` : ''}<span>Trump <b class="suit-${trump}">${S[trump]}</b> · Deck ${deck.length}</span></div>`);
      const showTable = (pairs) => T.zone(`<div class="durak-table">${pairs.map((x) => `<div class="durak-pair">${CG.cardHTML(x.a)}${x.d ? CG.cardHTML(x.d, { cls: 'cover' }) : ''}</div>`).join('')}</div>`);
      const lowTrump = (h) => Math.min(99, ...h.filter((c) => c.s === trump).map((c) => c.r));
      let att = lowTrump(hands[1]) < lowTrump(hands[0]) ? 1 : 0;
      T.scores(`<small>${T.names[att]} attack${att ? 's' : ''} first (lowest trump)</small>`);
      let guard = 0;
      while (guard++ < 200) {
        side();
        const def = 1 - att;
        const pairs = [];
        showTable(pairs);
        let took = false;
        const limit = Math.min(6, hands[def].length);
        T.badge(att, 'Attacking');
        T.badge(def, 'Defending');
        while (true) {
          // attacker plays or stops
          const ranks = new Set(pairs.flatMap((x) => [x.a.r, x.d && x.d.r]).filter(Boolean));
          const canAdd = pairs.length < limit && hands[def].length > 0;
          const opts = !pairs.length ? hands[att].slice() : canAdd ? hands[att].filter((c) => ranks.has(c.r)) : [];
          if (!opts.length && pairs.length) break;
          T.turn(att);
          const a = await T.decide(att, {
            type: 'card',
            options: opts,
            prompt: pairs.length ? 'Add a card of a rank already on the table, or stop the attack.' : 'Attack: play any card.',
            buttons: pairs.length ? [{ label: 'Done (bito)', value: 'done' }] : undefined,
          }, () => {
            const pool = opts.slice().sort((x, y) => val(x) - val(y));
            if (!pairs.length) return pool[0];
            const cheap = pool.filter((c) => c.s !== trump && (c.r <= 11 || deck.length === 0));
            return cheap.length ? cheap[0] : 'done';
          });
          if (a === 'done') break;
          hands[att].splice(hands[att].indexOf(a), 1);
          pairs.push({ a, d: null });
          T.render();
          showTable(pairs);
          T.sound('card');
          // defender covers or takes
          const can = hands[def].filter((c) => beats(c, a));
          T.turn(def);
          const d = await T.decide(def, {
            type: 'card',
            options: can,
            prompt: `Beat the ${CG.name(a)} with a higher ${S[a.s]} or a trump, or take the cards.`,
            buttons: [{ label: 'Take cards', value: 'take' }],
          }, () => {
            if (!can.length) return 'take';
            const best = can.slice().sort((x, y) => val(x) - val(y))[0];
            if (best.s === trump && a.s !== trump && best.r >= 12 && deck.length > 4) return 'take';
            return best;
          });
          if (d === 'take') { took = true; break; }
          hands[def].splice(hands[def].indexOf(d), 1);
          pairs[pairs.length - 1].d = d;
          T.render();
          showTable(pairs);
          T.sound('card');
          if (!hands[def].length) break;
        }
        T.turn(-1);
        await T.wait(700);
        if (took) {
          for (const x of pairs) { hands[def].push(x.a); if (x.d) hands[def].push(x.d); }
          T.msg(`${def === 0 ? 'You take' : `${T.names[def]} takes`} the cards.`);
        } else T.msg('Bito: the cards are discarded.');
        showTable([]);
        // draw back up to six: attacker first
        for (const p of [att, def]) while (hands[p].length < 6 && deck.length) hands[p].push(deck.pop());
        sort();
        T.render();
        side();
        await T.wait(600);
        if (!deck.length && (!hands[0].length || !hands[1].length)) break;
        if (!took) att = def;
      }
      T.clearBadges();
      if (!hands[0].length && !hands[1].length) return '<p>Both of you went out together: a draw.</p>';
      return hands[0].length ? `<p>You are the durak this time. Ivan went out first.</p>` : `<p>You got rid of all your cards. Ivan is the durak!</p>`;
    },
  });
})();
