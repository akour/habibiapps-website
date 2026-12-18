/* Tarneeb (Jordan, Levant). Partnership trick-taking with bidding. Game to 41. */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  CG.register({
    id: 'tarneeb',
    title: 'Tarneeb',
    blurb: 'You and Lina (opposite) against Omar and Sami. Bid how many tricks your team will take, pick the trump suit, and race to 41.',
    seats: ['S', 'E', 'N', 'W'],
    names: ['You', 'Omar', 'Lina', 'Sami'],
    async play(T) {
      const teamOf = (p) => p % 2;
      const score = [0, 0];
      const target = 41;
      let dealer = Math.floor(CG.rnd() * 4);
      const board = () => T.scores(CG.scoreTable(['Team', 'Score'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]) + `<small>First to ${target}</small>`);
      board();
      while (Math.max(...score) < target) {
        dealer = (dealer + 1) % 4;
        const hands = CG.dealHands(CG.shuffle(CG.deck()), 4, 13);
        CG.sortHand(hands[0]);
        T.bindHands(hands);
        T.clearBadges();
        T.side('Bidding');
        T.sound('shuffle');
        let best = null;
        for (let i = 1; i <= 4; i++) {
          const p = (dealer + i) % 4;
          const min = best ? best.bid + 1 : 7;
          if (min > 13) break;
          const opts = [{ label: 'Pass', value: 0 }].concat(CG.range(min, 13).map((b) => ({ label: String(b), value: b })));
          const bid = await T.decide(p, { type: 'choice', prompt: `Bid how many of 13 tricks your team will win${best ? ` (highest so far: ${best.bid})` : ''}`, options: opts }, () => {
            const t = CG.estTricks(hands[p], CG.longestSuit(hands[p]));
            const team = Math.floor(t + 3.4);
            return team >= min ? Math.min(team, 13) : 0;
          });
          T.badge(p, bid ? `Bid ${bid}` : 'Pass');
          if (bid) best = { p, bid };
        }
        if (!best) {
          T.msg('Everyone passed. New deal.');
          await T.wait(1400);
          continue;
        }
        const trump = await T.decide(best.p, { type: 'choice', prompt: 'You won the bid. Choose the trump suit (tarneeb):', options: CG.SUITS.map((s) => ({ label: S[s], value: s })) }, () => CG.longestSuit(hands[best.p]));
        CG.sortHand(hands[0], { trump });
        T.render();
        const bt = teamOf(best.p);
        T.side(`Trump <b class="suit-${trump}">${S[trump]}</b><br>${T.names[best.p]} bid ${best.bid}`);
        const tricks = [0, 0];
        let leader = best.p;
        for (let t = 0; t < 13; t++) {
          const { winner } = await CG.playTrick(T, hands, leader, {
            trump,
            legal: (p, plays) => CG.follow(hands[p], plays),
            ai: (p, plays, legal) => CG.trickAI({ p, legal, plays, trump, teamOf, mode: 'win', leadTrump: teamOf(p) === bt }),
          });
          tricks[teamOf(winner)]++;
          leader = winner;
          T.badge(0, `Team tricks: ${tricks[0]}`);
          T.badge(1, `Team tricks: ${tricks[1]}`);
          T.badge(2, `Team tricks: ${tricks[0]}`);
          T.badge(3, `Team tricks: ${tricks[1]}`);
        }
        const made = tricks[bt] >= best.bid;
        const gain = [0, 0];
        if (made) gain[bt] = best.bid === 13 ? 26 : tricks[bt];
        else { gain[bt] = -best.bid; gain[1 - bt] = tricks[1 - bt]; }
        score[0] += gain[0];
        score[1] += gain[1];
        board();
        const teamName = bt === 0 ? 'Your team' : 'Omar and Sami';
        await T.summary(made ? `${teamName} made the bid` : `${teamName} fell short`,
          `<p>Bid ${best.bid} · took ${tricks[bt]} tricks</p>` + CG.scoreTable(['Team', 'This deal', 'Total'], [['You + Lina', (gain[0] > 0 ? '+' : '') + gain[0], score[0]], ['Omar + Sami', (gain[1] > 0 ? '+' : '') + gain[1], score[1]]]));
      }
      const won = score[0] > score[1];
      return `<p>${won ? 'You and Lina win!' : 'Omar and Sami win this time.'}</p>` + CG.scoreTable(['Team', 'Final'], [['You + Lina', score[0]], ['Omar + Sami', score[1]]]);
    },
  });
})();
