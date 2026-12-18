/* Truco Paulista (Brazil). 40-card deck, the vira sets the manilhas, best of three tricks, raise the stakes with Truco! First to 12. */
(function () {
  const { CG } = window;
  const S = CG.SYM;
  const ORDER = [4, 5, 6, 7, 12, 11, 13, 14, 2, 3]; // low to high
  const MANILHA_SUIT = ['D', 'S', 'H', 'C']; // ouros < espadas < copas < paus (zap)
  const RAISE = { 1: 3, 3: 6, 6: 9, 9: 12 };
  CG.register({
    id: 'truco',
    title: 'Truco',
    blurb: 'Truco Paulista against Rafael. Three cards each, best of three tricks. The vira decides the manilhas. Shout Truco to raise the stakes, or bluff and hope he runs. First to 12.',
    seats: ['S', 'N'],
    names: ['You', 'Rafael'],
    async play(T) {
      const score = [0, 0];
      let mao = Math.floor(CG.rnd() * 2);
      const board = () => T.scores(CG.scoreTable(['Player', 'Tentos'], [['You', score[0]], ['Rafael', score[1]]]) + '<small>First to 12</small>');
      board();
      while (score[0] < 12 && score[1] < 12) {
        mao = 1 - mao;
        const deck = CG.shuffle(CG.deck({ ranks: [4, 5, 6, 7, 11, 12, 13, 14, 2, 3] }));
        const hands = CG.dealHands(deck, 2, 3);
        const vira = deck.pop();
        const manRank = ORDER[(ORDER.indexOf(vira.r) + 1) % ORDER.length];
        const val = (c) => (c.r === manRank ? 100 + MANILHA_SUIT.indexOf(c.s) : ORDER.indexOf(c.r));
        hands[0].sort((a, b) => val(b) - val(a));
        T.bindHands(hands);
        T.clearBadges();
        T.sound('shuffle');
        const strength = (h) => h.reduce((a, c) => a + (val(c) >= 100 ? 12 + MANILHA_SUIT.indexOf(c.s) * 2 : val(c)), 0);
        T.side(`<div class="truco-vira">Vira ${CG.cardHTML(vira, { cls: 'small' })}<span>Manilhas: ${CG.rankLabel(manRank)}s</span></div>`);
        let stake = 1;
        let lastRaiser = -1;
        let ran = -1;
        const elevens = score.map((s) => s === 11);
        const noTruco = elevens[0] || elevens[1];
        // Mão de onze: the player on 11 decides whether to play for 3
        if (elevens[0] !== elevens[1]) {
          const p = elevens[0] ? 0 : 1;
          const play = await T.decide(p, { type: 'choice', prompt: 'Mão de onze: you are on 11. Play this hand for 3 points, or run (Rafael gets 1)?', options: [{ label: 'Play for 3', value: true, primary: true }, { label: 'Run', value: false }] }, () => strength(hands[p]) >= 18);
          if (!play) ran = p; else stake = 3;
        }
        const stakeInfo = () => T.badge(0, `Hand worth ${stake}`);
        stakeInfo();
        const results = []; // winner per trick: 0, 1 or -1 tie
        let leader = mao;
        const handWinner = () => {
          const w = results;
          const c0 = w.filter((x) => x === 0).length, c1 = w.filter((x) => x === 1).length;
          if (c0 >= 2) return 0;
          if (c1 >= 2) return 1;
          if (w.length >= 2) {
            if (w[0] === -1 && w[1] !== -1) return w[1];
            if (w[0] !== -1 && w[1] === -1) return w[0];
          }
          if (w.length === 3) {
            if (w[2] === -1) return w[0] !== -1 ? w[0] : w[1] !== -1 ? w[1] : mao;
            if (w[0] === -1 && w[1] === -1) return w[2];
            return w[2];
          }
          return null;
        };
        const aiWantsRaise = (p) => {
          const st = strength(hands[p]) / Math.max(1, hands[p].length);
          const ahead = results.filter((x) => x === p).length > results.filter((x) => x === 1 - p).length;
          return (st > 9 && CG.rnd() < 0.6) || (ahead && st > 7 && CG.rnd() < 0.5) || CG.rnd() < 0.06;
        };
        const canRaise = (p) => !noTruco && stake < 12 && lastRaiser !== p;
        // returns true if someone ran (hand over)
        const raiseFlow = async (p) => {
          const other = 1 - p;
          let ask = RAISE[stake], caller = p, resp = other;
          T.msg(`${T.names[caller]}: ${ask === 3 ? 'TRUCO!' : ask + '!'}`);
          T.sound('win');
          while (true) {
            const opts = [{ label: 'Accept', value: 'accept', primary: true }, { label: 'Run', value: 'run' }];
            if (RAISE[ask]) opts.push({ label: `Raise to ${RAISE[ask]}`, value: 'raise' });
            const r = await T.decide(resp, { type: 'choice', prompt: `${T.names[caller]} calls ${ask === 3 ? 'Truco' : ask}! Accept, run, or raise?`, options: opts }, () => {
              const st = strength(hands[resp]) / Math.max(1, hands[resp].length);
              const ahead = results.filter((x) => x === resp).length > results.filter((x) => x === caller).length;
              if (RAISE[ask] && st > 11) return 'raise';
              if (st > 6.5 || ahead || CG.rnd() < 0.15) return 'accept';
              return 'run';
            });
            if (r === 'accept') { stake = ask; lastRaiser = caller; T.msg(`${CG.v(T, resp, 'accepts')}. Hand worth ${stake}.`); stakeInfo(); return false; }
            if (r === 'run') { stake = ask === 3 ? 1 : ask / 3 === 2 ? 3 : ask - 3; ran = resp; T.msg(`${CG.v(T, resp, 'runs', 'run')}.`); return true; }
            // raise back
            const prev = ask;
            ask = RAISE[ask];
            stake = prev; lastRaiser = resp;
            [caller, resp] = [resp, caller];
            T.msg(`${T.names[caller]}: ${ask}!`);
          }
        };
        if (ran < 0) {
          trickLoop: for (let t = 0; t < 3; t++) {
            const plays = [];
            T.trick(plays);
            for (const p of [leader, 1 - leader]) {
              T.turn(p);
              const aiCard = () => {
                const h = hands[p].slice().sort((a, b) => val(a) - val(b));
                if (plays.length) {
                  const o = val(plays[0].card);
                  const win = h.filter((c) => val(c) > o);
                  if (win.length) return win[0];
                  const tie = h.filter((c) => val(c) === o);
                  if (tie.length && results[0] === p) return tie[0];
                  return h[0];
                }
                if (t === 0) return h.length === 3 ? h[1] : h[h.length - 1];
                if (results[0] === p) return h[0];
                return h[h.length - 1];
              };
              let card;
              while (true) {
                const raise = canRaise(p);
                card = await T.decide(p, { type: 'card', options: hands[p].slice(), prompt: plays.length ? 'Beat their card if you can.' : 'Your lead.', buttons: raise ? [{ label: stake === 1 ? 'TRUCO!' : `Raise to ${RAISE[stake]}!`, value: 'truco' }] : undefined }, () => (raise && aiWantsRaise(p) ? 'truco' : aiCard()));
                if (card !== 'truco') break;
                if (await raiseFlow(p)) break trickLoop;
              }
              hands[p].splice(hands[p].indexOf(card), 1);
              plays.push({ p, card });
              T.render();
              T.trick(plays);
              T.sound('card');
            }
            T.turn(-1);
            const a = plays[0], b = plays[1];
            const w = val(a.card) === val(b.card) ? -1 : val(a.card) > val(b.card) ? a.p : b.p;
            results.push(w);
            await T.wait(900);
            if (w >= 0) T.collect(w);
            T.msg(w < 0 ? 'Tie (cangou)!' : `${T.names[w]} ${w === 0 ? 'win' : 'wins'} the trick.`);
            await T.wait(300);
            T.trick([]);
            T.badge(1, `Tricks: ${results.filter((x) => x === 1).length}`);
            if (w >= 0) leader = w;
            if (handWinner() !== null) break;
          }
        }
        let w;
        if (ran >= 0) w = 1 - ran;
        else w = handWinner();
        if (w === null || w === undefined) w = mao;
        score[w] = Math.min(12, score[w] + stake);
        board();
        await T.summary(w === 0 ? `You win the hand (+${stake})` : `Rafael wins the hand (+${stake})`, CG.scoreTable(['Player', 'Tentos'], [['You', score[0]], ['Rafael', score[1]]]));
      }
      return score[0] >= 12 ? '<p>Você ganhou! You reached 12 first.</p>' : '<p>Rafael reached 12 first. Play again for revenge.</p>';
    },
  });
})();
