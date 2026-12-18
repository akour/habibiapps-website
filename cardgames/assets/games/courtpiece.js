/* Court Piece / Rung (Pakistan). Partnerships; the trump caller picks trump from their first five cards. First team to 7 tricks wins the hand. */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  CG.register({
    id: 'court-piece',
    title: 'Court Piece',
    blurb: 'You and Lina (opposite) against Omar and Sami. The caller picks trump after seeing only five cards. First team to seven tricks wins the hand; seven in a row is a Kot.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const teamOf = (p) => p % 2;
      const score = [0, 0];
      const target = 5;
      let dealer = Math.floor(CG.rnd() * 4);
      const board = () => T.scores(CG.scoreTable(['Team', 'Hands'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]) + `<small>First to ${target}</small>`);
      board();
      while (Math.max(...score) < target) {
        dealer = (dealer + 1) % 4;
        const caller = (dealer + 1) % 4;
        const deck = CG.shuffle(CG.deck());
        const hands = CG.dealHands(deck, 4, 5);
        CG.sortHand(hands[0]);
        T.bindHands(hands);
        T.clearBadges();
        T.badge(caller, 'Caller');
        T.side(`${T.names[caller]} is calling trump`);
        T.sound('shuffle');
        const trump = await T.decide(caller, { type: 'choice', prompt: 'You are the caller. Look at your 5 cards and choose trump:', options: CG.SUITS.map((s) => ({ label: S[s], value: s })) }, () => {
          const h = hands[caller];
          return CG.SUITS.slice().sort((a, b) => strength(h, b) - strength(h, a))[0];
        });
        for (let i = 0; i < 8; i++) for (let p = 0; p < 4; p++) hands[p].push(deck.pop());
        CG.sortHand(hands[0], { trump });
        T.render();
        T.side(`Trump <b class="suit-${trump}">${S[trump]}</b><br>Called by ${T.names[caller]}`);
        const tricks = [0, 0];
        let leader = caller;
        let streak = null, kot = true;
        while (tricks[0] < 7 && tricks[1] < 7) {
          const { winner } = await CG.playTrick(T, hands, leader, {
            trump,
            legal: (p, plays) => CG.follow(hands[p], plays),
            ai: (p, plays, legal) => CG.trickAI({ p, legal, plays, trump, teamOf, mode: 'win', leadTrump: teamOf(p) === teamOf(caller) }),
          });
          const tm = teamOf(winner);
          if (streak === null) streak = tm;
          else if (tm !== streak) kot = false;
          tricks[tm]++;
          leader = winner;
          [0, 1, 2, 3].forEach((p) => T.badge(p, `${tricks[teamOf(p)]} tricks`));
        }
        const w = tricks[0] === 7 ? 0 : 1;
        const isKot = kot && tricks[1 - w] === 0;
        const pts = isKot ? 2 : 1;
        score[w] += pts;
        board();
        await T.summary(isKot ? 'Kot!' : w === 0 ? 'Your team wins the hand' : 'Omar and Sami win the hand', `<p>${isKot ? 'Seven tricks in a row: worth 2.' : `Seven tricks to ${tricks[1 - w]}.`}</p>` + CG.scoreTable(['Team', 'Tricks', 'Hands won'], [['You + Lina', tricks[0], score[0]], ['Omar + Sami', tricks[1], score[1]]]));
      }
      return `<p>${score[0] > score[1] ? 'You and Lina win!' : 'Omar and Sami win this time.'}</p>` + CG.scoreTable(['Team', 'Final'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]);
    },
  });
  function strength(h, s) {
    return h.filter((c) => c.s === s).reduce((a, c) => a + 2 + (c.r >= 11 ? c.r - 9 : 0), 0);
  }
})();
