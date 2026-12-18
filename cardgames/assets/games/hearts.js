/* Hearts (United States). Avoid hearts and the Queen of Spades. Game ends at 100. */
(function () {
  const { CG } = window;
  const isQS = (c) => c.s === 'S' && c.r === 12;
  const pts = (c) => (c.s === 'H' ? 1 : isQS(c) ? 13 : 0);
  CG.register({
    id: 'hearts',
    title: 'Hearts',
    blurb: 'Every heart costs a point and the Queen of Spades costs 13. Take them all and you shoot the moon. Lowest score when someone hits 100 wins.',
    seats: ['S', 'W', 'N', 'E'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const score = [0, 0, 0, 0];
      const board = () => T.scores(CG.scoreTable(['Player', 'Points'], T.names.map((nm, i) => [nm, score[i]])) + '<small>Lowest wins at 100</small>');
      board();
      let hand = 0;
      const passNames = ['left', 'right', 'across', 'none'];
      while (Math.max(...score) < 100) {
        const hands = CG.dealHands(CG.shuffle(CG.deck()), 4, 13);
        const sort = () => CG.sortHand(hands[0], { suitOrder: ['C', 'D', 'S', 'H'] });
        sort();
        T.bindHands(hands);
        T.clearBadges();
        T.sound('shuffle');
        const dir = passNames[hand % 4];
        T.side(`Hand ${hand + 1}<br>Pass ${dir}`);
        if (dir !== 'none') {
          const off = { left: 1, right: 3, across: 2 }[dir];
          const passes = [];
          for (let p = 0; p < 4; p++) {
            const aiPass = () => hands[p].slice().sort((a, b) => danger(b, hands[p]) - danger(a, hands[p])).slice(0, 3);
            passes[p] = await T.decide(p, { type: 'cards', prompt: `Choose 3 cards to pass ${dir}.`, playLabel: 'Pass these 3', max: 3, validate: (sel) => (sel.length === 3 ? true : 'Pick exactly 3 cards.') }, aiPass);
          }
          for (let p = 0; p < 4; p++) for (const c of passes[p]) hands[p].splice(hands[p].indexOf(c), 1);
          for (let p = 0; p < 4; p++) hands[(p + off) % 4].push(...passes[p]);
          sort();
          T.render();
          T.msg(`You received: ${passes[(4 - off) % 4].map(CG.name).join(' ')}`);
          await T.wait(1500);
        }
        const taken = [0, 0, 0, 0];
        let broken = false;
        let leader = hands.findIndex((h) => h.some((c) => c.s === 'C' && c.r === 2));
        for (let t = 0; t < 13; t++) {
          const { winner, plays } = await CG.playTrick(T, hands, leader, {
            trump: null,
            legal: (p, plays) => {
              const h = hands[p];
              if (t === 0 && !plays.length) return h.filter((c) => c.s === 'C' && c.r === 2);
              if (!plays.length) {
                const non = h.filter((c) => c.s !== 'H');
                return broken || !non.length ? h.slice() : non;
              }
              let f = CG.follow(h, plays);
              if (t === 0 && f[0].s !== plays[0].card.s) {
                const clean = f.filter((c) => !pts(c));
                if (clean.length) f = clean;
              }
              return f;
            },
            prompt: (p, plays) => (t === 0 && !plays.length ? 'Lead the 2♣.' : plays.length ? 'Follow suit if you can.' : broken ? 'Your lead.' : 'Your lead (hearts are not broken yet).'),
            onPlay: (p, c) => { if (pts(c)) broken = true; },
            ai: (p, plays, legal) => CG.trickAI({ p, legal, plays, trump: null, mode: 'lose', penalty: (c) => (isQS(c) ? 30 : c.s === 'H' ? c.r / 2 : c.s === 'S' && c.r > 12 && !qsGone(hands, plays) ? 8 : 0) }),
          });
          taken[winner] += plays.reduce((a, x) => a + pts(x.card), 0);
          T.badge(winner, `${taken[winner]} pts`);
          leader = winner;
        }
        const moon = taken.findIndex((x) => x === 26);
        let note = '';
        if (moon >= 0) {
          for (let p = 0; p < 4; p++) score[p] += p === moon ? 0 : 26;
          note = `<p>${T.names[moon]} shot the moon! Everyone else takes 26.</p>`;
        } else for (let p = 0; p < 4; p++) score[p] += taken[p];
        board();
        hand++;
        await T.summary('Hand complete', note + CG.scoreTable(['Player', 'This hand', 'Total'], T.names.map((nm, i) => [nm, moon >= 0 ? (i === moon ? 0 : 26) : taken[i], score[i]])));
      }
      const best = Math.min(...score);
      const w = T.names.filter((_, i) => score[i] === best);
      return `<p>${w.includes('You') ? 'You win!' : `${w.join(' & ')} wins.`}</p>` + CG.scoreTable(['Player', 'Final'], T.names.map((nm, i) => [nm, score[i]]));
    },
  });
  function danger(c, hand) {
    if (isQS(c)) return 100;
    if (c.s === 'S' && c.r > 12) return 90;
    if (c.s === 'H') return 40 + c.r;
    const len = hand.filter((x) => x.s === c.s).length;
    return c.r + (len <= 2 ? 8 : 0);
  }
  function qsGone(hands, plays) {
    return !hands.some((h) => h.some(isQS)) && !plays.some((x) => isQS(x.card));
  }
})();
