/* Cangkulan (Indonesia). Follow suit or draw from the deck until you can. First to empty their hand wins; last player holding cards loses. */
(function () {
  const { CG } = window;
  CG.register({
    id: 'cangkulan',
    title: 'Cangkulan',
    blurb: 'Seven cards each and a deck in the middle. Follow the suit that was led or keep drawing until you can. Get rid of every card before the others do.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Budi', 'Sari', 'Dewi'],
    async play(T) {
      const deck = CG.shuffle(CG.deck());
      const hands = CG.dealHands(deck, 4, 7);
      const sort = () => CG.sortHand(hands[0]);
      sort();
      T.bindHands(hands);
      T.clearBadges();
      T.sound('shuffle');
      const out = [];
      const active = (p) => !out.includes(p);
      const side = () => T.side(`Deck: ${deck.length} card${deck.length === 1 ? '' : 's'}`);
      const nextActive = (p) => { for (let i = 1; i <= 4; i++) { const q = (p + i) % 4; if (active(q)) return q; } return p; };
      let leader = Math.floor(CG.rnd() * 4);
      T.scores('<small>First out wins · last holding cards loses</small>');
      let guard = 0;
      while (out.length < 3 && guard++ < 300) {
        side();
        if (!active(leader)) leader = nextActive(leader);
        const plays = [];
        T.trick(plays);
        const order = [leader];
        for (let q = nextActive(leader); q !== leader && order.length < 4; q = nextActive(q)) order.push(q);
        for (const p of order) {
          T.turn(p);
          let legal;
          if (!plays.length) legal = hands[p].slice();
          else {
            const lead = plays[0].card.s;
            let drew = 0;
            while (!hands[p].some((c) => c.s === lead) && deck.length) {
              hands[p].push(deck.pop());
              drew++;
              if (p === 0) sort();
              T.render();
              side();
              T.sound('card');
              await T.wait(p === 0 ? 450 : 250);
            }
            if (drew) T.badge(p, `Drew ${drew}`);
            legal = hands[p].filter((c) => c.s === lead);
            if (!legal.length) {
              // the deck is empty and you cannot follow: throw away any card (it cannot win)
              legal = hands[p].slice();
              T.badge(p, 'Cannot follow');
            }
          }
          const card = await T.decide(p, { type: 'card', options: legal, prompt: !plays.length ? 'Your lead: play any card.' : legal[0].s === plays[0].card.s ? 'Follow suit.' : 'The deck is empty and you cannot follow: throw away any card.' }, () => {
            if (!plays.length) {
              // lead the lowest card of our longest suit
              const ls = CG.longestSuit(hands[p]);
              return CG.bySuit(hands[p], ls).sort((a, b) => a.r - b.r)[0];
            }
            if (legal[0].s !== plays[0].card.s) return legal.slice().sort((a, b) => b.r - a.r)[0];
            return legal.slice().sort((a, b) => b.r - a.r)[0];
          });
          hands[p].splice(hands[p].indexOf(card), 1);
          plays.push({ p, card });
          if (!hands[p].length && !out.includes(p)) { out.push(p); T.badge(p, `Out · ${['1st', '2nd', '3rd', '4th'][out.length - 1]}`); }
          T.trick(plays);
          T.render();
          T.sound('card');
        }
        T.turn(-1);
        const winner = CG.trickWinner(plays, {});
        await T.wait(800);
        T.collect(winner);
        await T.wait(250);
        T.trick([]);
        leader = winner;
        for (let p = 0; p < 4; p++) if (active(p)) T.badge(p, '');
      }
      const left = [0, 1, 2, 3].filter((p) => active(p)).sort((a, b) => hands[a].length - hands[b].length);
      out.push(...left);
      const loser = out[3];
      const place = ['1st', '2nd', '3rd', '4th'];
      return `<p>${out[0] === 0 ? 'You went out first. You win!' : loser === 0 ? 'You were left holding cards. Better luck next time.' : `${T.names[out[0]]} went out first.`}</p>` + CG.scoreTable(['Place', 'Player'], out.map((p, i) => [place[i], T.names[p]]));
    },
  });
})();
