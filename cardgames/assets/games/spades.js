/* Spades (United States). Partnerships, spades always trump. We play to 300. */
(function () {
  const { CG } = window;
  CG.register({
    id: 'spades',
    title: 'Spades',
    blurb: 'You and Lina (opposite) against Omar and Sami. Spades are always trump. Bid your tricks, make your contract, and watch your bags.',
    seats: ['S', 'W', 'N', 'E'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const teamOf = (p) => p % 2;
      const score = [0, 0], bags = [0, 0];
      const target = 300;
      let dealer = Math.floor(CG.rnd() * 4);
      const board = () => T.scores(CG.scoreTable(['Team', 'Score', 'Bags'], [['You + Lina', score[0], bags[0]], ['Omar + Sami', score[1], bags[1]]]) + `<small>First to ${target}</small>`);
      board();
      while (Math.max(...score) < target && Math.min(...score) > -200) {
        dealer = (dealer + 1) % 4;
        const hands = CG.dealHands(CG.shuffle(CG.deck()), 4, 13);
        CG.sortHand(hands[0], { trump: 'S' });
        T.bindHands(hands);
        T.clearBadges();
        T.side('Spades are trump<br>Bidding');
        T.sound('shuffle');
        const bids = [0, 0, 0, 0];
        for (let i = 1; i <= 4; i++) {
          const p = (dealer + i) % 4;
          bids[p] = await T.decide(p, { type: 'choice', prompt: 'Your bid: how many tricks will you take? (Nil = none at all, worth 100)', options: [{ label: 'Nil', value: 0 }].concat(CG.range(1, 13).map((b) => ({ label: String(b), value: b }))) }, () => {
            const est = CG.estTricks(hands[p], 'S');
            const highSp = hands[p].some((c) => c.s === 'S' && c.r >= 12);
            if (est < 0.6 && !highSp && CG.bySuit(hands[p], 'S').length <= 2) return 0;
            return Math.max(1, Math.min(13, Math.round(est)));
          });
          T.badge(p, bids[p] ? `Bid ${bids[p]}` : 'Nil');
        }
        const took = [0, 0, 0, 0];
        let broken = false;
        let leader = (dealer + 1) % 4;
        for (let t = 0; t < 13; t++) {
          const { winner } = await CG.playTrick(T, hands, leader, {
            trump: 'S',
            legal: (p, plays) => {
              const h = hands[p];
              if (!plays.length) {
                const non = h.filter((c) => c.s !== 'S');
                return broken || !non.length ? h.slice() : non;
              }
              return CG.follow(h, plays);
            },
            prompt: (p, plays) => (plays.length ? 'Follow suit if you can. If you cannot, a spade will trump.' : broken ? 'Your lead.' : 'Your lead (spades are not broken yet).'),
            onPlay: (p, c) => { if (c.s === 'S') broken = true; },
            ai: (p, plays, legal) => {
              const partner = (p + 2) % 4;
              if (bids[p] === 0) return CG.trickAI({ p, legal, plays, trump: 'S', mode: 'lose' });
              const teamBid = bids[p] + bids[partner];
              const teamTook = took[p] + took[partner];
              const mode = teamTook >= teamBid && bids[partner] !== 0 ? 'lose' : 'win';
              return CG.trickAI({ p, legal, plays, trump: 'S', mode, teamOf: bids[partner] === 0 ? null : teamOf });
            },
          });
          took[winner]++;
          leader = winner;
          for (let p = 0; p < 4; p++) T.badge(p, `${bids[p] ? 'Bid ' + bids[p] : 'Nil'} · took ${took[p]}`);
        }
        const gain = [0, 0];
        const lines = [];
        for (const tm of [0, 1]) {
          const ps = [tm, tm + 2];
          let bid = 0, tk = 0;
          for (const p of ps) {
            if (bids[p] === 0) {
              const ok = took[p] === 0;
              gain[tm] += ok ? 100 : -100;
              lines.push(`${T.names[p]} ${ok ? 'made' : 'missed'} Nil (${ok ? '+' : '-'}100)`);
              tk += 0;
              if (!ok) bags[tm] += took[p];
            } else { bid += bids[p]; tk += took[p]; }
          }
          if (bid) {
            if (tk >= bid) { gain[tm] += bid * 10 + (tk - bid); bags[tm] += tk - bid; }
            else gain[tm] -= bid * 10;
          }
          if (bags[tm] >= 10) { gain[tm] -= 100; bags[tm] -= 10; lines.push(`${tm ? 'Omar + Sami' : 'You + Lina'} hit 10 bags (-100)`); }
        }
        score[0] += gain[0];
        score[1] += gain[1];
        board();
        await T.summary('Hand complete', `${lines.map((l) => `<p>${l}</p>`).join('')}` + CG.scoreTable(['Team', 'Bid', 'Took', 'This hand', 'Total'], [0, 1].map((tm) => [tm ? 'Omar + Sami' : 'You + Lina', `${bids[tm]}+${bids[tm + 2]}`, took[tm] + took[tm + 2], (gain[tm] > 0 ? '+' : '') + gain[tm], score[tm]])));
      }
      const won = score[0] > score[1];
      return `<p>${won ? 'You and Lina win!' : 'Omar and Sami win this time.'}</p>` + CG.scoreTable(['Team', 'Final'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]);
    },
  });
})();
