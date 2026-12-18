/* Mendikot (India). Partnerships, capture the tens. Trump is set by the first player who cannot follow suit. */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  CG.register({
    id: 'mendikot',
    title: 'Mendikot',
    blurb: 'You and Lina (opposite) against Omar and Sami. Win the hand by capturing three or four of the tens. The first player who cannot follow suit sets the trump.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const teamOf = (p) => p % 2;
      const score = [0, 0];
      const target = 5;
      let dealer = Math.floor(CG.rnd() * 4);
      const board = () => T.scores(CG.scoreTable(['Team', 'Points'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]) + `<small>First to ${target}</small>`);
      board();
      while (Math.max(...score) < target) {
        dealer = (dealer + 1) % 4;
        const hands = CG.dealHands(CG.shuffle(CG.deck()), 4, 13);
        CG.sortHand(hands[0]);
        T.bindHands(hands);
        T.clearBadges();
        T.sound('shuffle');
        let trump = null;
        const tens = [0, 0], tricks = [0, 0];
        const side = () => T.side(`Trump: ${trump ? `<b class="suit-${trump}">${S[trump]}</b>` : 'not set yet'}<br>Tens: you ${tens[0]} · them ${tens[1]}`);
        side();
        let leader = (dealer + 1) % 4;
        for (let t = 0; t < 13; t++) {
          const { winner, plays } = await CG.playTrick(T, hands, leader, {
            get trump() { return trump; },
            legal: (p, plays) => CG.follow(hands[p], plays),
            prompt: (p, plays) => (plays.length ? (trump ? 'Follow suit if you can.' : 'Follow suit if you can. If you cannot, the card you play sets the trump.') : 'Your lead.'),
            onPlay: (p, c, plays) => {
              if (!trump && plays.length > 1 && c.s !== plays[0].card.s) {
                trump = c.s;
                T.msg(`${T.names[p]} could not follow: ${S[trump]} is trump.`);
                CG.sortHand(hands[0], { trump });
                side();
              }
            },
            ai: (p, plays, legal) => {
              if (!trump && plays.length && legal[0].s !== plays[0].card.s) {
                const ls = CG.longestSuit(hands[p]);
                const pool = legal.filter((c) => c.s === ls && c.r !== 10);
                return (pool.length ? pool : legal).sort((a, b) => a.r - b.r)[0];
              }
              return CG.trickAI({ p, legal, plays, trump, teamOf, mode: 'win', points: (c) => (c.r === 10 ? 1 : 0), topRank: 14 });
            },
            winner: (plays) => CG.trickWinner(plays, { trump }),
          });
          const tm = teamOf(winner);
          tricks[tm]++;
          tens[tm] += plays.filter((x) => x.card.r === 10).length;
          side();
          leader = winner;
          [0, 1, 2, 3].forEach((p) => T.badge(p, `${tricks[teamOf(p)]} tricks`));
        }
        let w, pts = 1, how;
        if (tens[0] !== tens[1]) { w = tens[0] > tens[1] ? 0 : 1; how = `${Math.max(...tens)} tens`; }
        else { w = tricks[0] > tricks[1] ? 0 : 1; how = `2 tens each, decided on tricks (${tricks[w]})`; }
        if (tricks[w] === 13) { pts = 3; how = 'Whitewash: all 13 tricks!'; }
        else if (tens[w] === 4) { pts = 2; how = 'Mendikot: all four tens!'; }
        score[w] += pts;
        board();
        await T.summary(w === 0 ? 'Your team wins the hand' : 'Omar and Sami win the hand', `<p>${how} · +${pts}</p>` + CG.scoreTable(['Team', 'Tens', 'Tricks', 'Points'], [['You + Lina', tens[0], tricks[0], score[0]], ['Omar + Sami', tens[1], tricks[1], score[1]]]));
      }
      return `<p>${score[0] > score[1] ? 'You and Lina win!' : 'Omar and Sami win this time.'}</p>` + CG.scoreTable(['Team', 'Final'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]);
    },
  });
})();
