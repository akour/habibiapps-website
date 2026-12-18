/* Call Break (Bangladesh, Nepal). Four players, spades are trump, you must beat the trick when you can. Five rounds. */
(function () {
  const { CG } = window;
  function legalCB(hand, plays) {
    if (!plays.length) return hand.slice();
    const lead = plays[0].card.s;
    const same = hand.filter((c) => c.s === lead);
    const trumped = plays.some((x) => x.card.s === 'S') && lead !== 'S';
    if (same.length) {
      if (trumped) return same;
      const top = Math.max(...plays.filter((x) => x.card.s === lead).map((x) => x.card.r));
      const higher = same.filter((c) => c.r > top);
      return higher.length ? higher : same;
    }
    const sp = hand.filter((c) => c.s === 'S');
    if (sp.length) {
      const topS = Math.max(0, ...plays.filter((x) => x.card.s === 'S').map((x) => x.card.r));
      const higher = sp.filter((c) => c.r > topS);
      return higher.length ? higher : hand.slice();
    }
    return hand.slice();
  }
  CG.register({
    id: 'call-break',
    title: 'Call Break',
    blurb: 'Four players, each for themselves. Spades are always trump and you must beat the trick whenever you can. Call your tricks, then make them, over five rounds.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Rafi', 'Mitu', 'Jamal'],
    legal: legalCB,
    async play(T) {
      const total = [0, 0, 0, 0];
      const fmt = (x) => (Math.round(x * 10) / 10).toFixed(1);
      const board = (r) => T.scores(CG.scoreTable(['Player', 'Score'], T.names.map((nm, i) => [nm, fmt(total[i])])) + `<small>Round ${r} of 5</small>`);
      let dealer = Math.floor(CG.rnd() * 4);
      for (let round = 1; round <= 5; round++) {
        board(round);
        dealer = (dealer + 1) % 4;
        const hands = CG.dealHands(CG.shuffle(CG.deck()), 4, 13);
        CG.sortHand(hands[0], { trump: 'S' });
        T.bindHands(hands);
        T.clearBadges();
        T.side('Spades are trump');
        T.sound('shuffle');
        const calls = [0, 0, 0, 0];
        for (let i = 1; i <= 4; i++) {
          const p = (dealer + i) % 4;
          calls[p] = await T.decide(p, { type: 'choice', prompt: 'Your call: how many tricks will you win?', options: CG.range(1, 8).map((b) => ({ label: String(b), value: b })) }, () => Math.max(1, Math.min(8, Math.floor(CG.estTricks(hands[p], 'S') + 0.2))));
          T.badge(p, `Call ${calls[p]}`);
        }
        const took = [0, 0, 0, 0];
        let leader = (dealer + 1) % 4;
        for (let t = 0; t < 13; t++) {
          const { winner } = await CG.playTrick(T, hands, leader, {
            trump: 'S',
            legal: (p, plays) => legalCB(hands[p], plays),
            prompt: (p, plays) => (plays.length ? 'Follow suit and beat the highest card if you can; if you have none, trump with a spade.' : 'Your lead.'),
            ai: (p, plays, legal) => CG.trickAI({ p, legal, plays, trump: 'S', mode: took[p] >= calls[p] + 1 ? 'lose' : 'win' }),
          });
          took[winner]++;
          leader = winner;
          for (let p = 0; p < 4; p++) T.badge(p, `Call ${calls[p]} · ${took[p]}`);
        }
        const gain = calls.map((c, p) => (took[p] >= c ? c + (took[p] - c) / 10 : -c));
        gain.forEach((g, p) => (total[p] += g));
        board(round);
        await T.summary(`Round ${round} complete`, CG.scoreTable(['Player', 'Call', 'Won', 'Round', 'Total'], T.names.map((nm, i) => [nm, calls[i], took[i], fmt(gain[i]), fmt(total[i])])));
      }
      const best = Math.max(...total);
      const w = T.names.filter((_, i) => total[i] === best);
      return `<p>${w.includes('You') ? 'You win!' : `${w.join(' & ')} wins.`}</p>` + CG.scoreTable(['Player', 'Final'], T.names.map((nm, i) => [nm, fmt(total[i])]));
    },
  });
})();
