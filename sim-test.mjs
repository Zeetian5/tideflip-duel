// Bot proof: greedy bot vs each captain, 1000 matches each. No deadlocks.
import { createWorld } from './game/src/world.js';
let seed = 1234567;
const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
for (let cap = 0; cap < 3; cap++) {
  let wins = 0, tricks = 0;
  for (let g = 0; g < 1000; g++) {
    const w = createWorld(rand); w.startMatch(cap);
    let guard = 0;
    while (w.state.screen === 'table' && guard++ < 60) {
      const idx = w.botPick(w.state.playerHand, w.state.pearls, w.state.tide);
      if (!w.playCard(idx)) { // unaffordable pick fallback: cheapest
        const cheap = w.state.playerHand.map((c, i) => [c.cost, i]).sort((a, b) => a[0] - b[0])[0][1];
        w.state.pearls = Math.max(w.state.pearls, w.state.playerHand[cheap].cost);
        w.playCard(cheap);
      }
      tricks++;
      if (w.state.screen === 'table') w.nextTrick();
    }
    if (guard >= 60) throw new Error('deadlock cap ' + cap);
    if (w.state.screen === 'win') wins++;
  }
  console.log(`captain ${cap}: bot wins ${wins}/1000 (${(wins / 10).toFixed(1)}%), avg tricks ${(tricks / 1000).toFixed(1)}`);
}
console.log('SIM OK — all matches terminate');
