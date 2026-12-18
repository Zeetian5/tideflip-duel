import { makeCard } from './world.js';
// Deterministic staged scenes for screenshots (real game state + renderer).
const C = (suit, rankIdx) => makeCard(suit, rankIdx); // rankIdx 0=2 ... 12=A
export function stageShot(name, world) {
  const st = world.state;
  world.startMatch(2);
  st.harbor = 7; // Lantern Dock
  if (name === 'title') {
    st.screen = 'title'; st.tide = 1; st.trick = 4;
    st.playerScore = 64; st.foeScore = 51; st.tricksWon = 3; st.tricksLost = 1;
    st.playerHearts = 5; st.foeHearts = 4; st.pearls = 7; st.foePearls = 5; st.deckLeft = 24; st.streak = 2;
    st.foeHand = [C(0,12), C(2,10), C(1,5), C(3,11), C(0,7), C(2,3), C(3,8)];
    st.playerHand = [C(1,3), C(0,11), C(2,12), C(3,6), C(1,9), C(0,4), C(2,8)];
    st.foeCard = C(0,11); st.playerCard = C(1,3); // 5 WAVE trump (12) beats K SUN (13)? no: 5+7=12 <13 -> use 6
    st.playerCard = C(1,4); // 6 WAVE = 13... make clear: 8 WAVE = 15 beats K
    st.playerCard = C(1,6);
    st.log = ['Trick 3: your 9 SHELL (16) beats Q CORAL (12)', 'Tide flipped → WAVE is trump!', 'Trick 2: K SUN (13) beats your 7 CORAL (7)'];
    st.lastResult = ''; st.banner = '';
  } else if (name === 'table') {
    st.screen = 'table'; st.tide = 2; st.trick = 7;
    st.playerScore = 118; st.foeScore = 104; st.tricksWon = 4; st.tricksLost = 2;
    st.playerHearts = 4; st.foeHearts = 3; st.pearls = 5; st.foePearls = 4; st.deckLeft = 17; st.streak = 2; st.bestStreak = 3;
    st.foeHand = [C(3,12), C(0,9), C(2,4), C(1,11), C(3,5), C(0,2), C(1,7)];
    st.playerHand = [C(2,2), C(0,12), C(3,10), C(1,8), C(2,7), C(0,5), C(3,3)];
    st.foeCard = C(0,11); st.playerCard = null; // decision: 4 SHELL trump=11 loses, 9 SHELL=16 wins cheap, A SUN=14 wins pricey
    st.log = ['Trick 6: your 10 WAVE (17) beats A CORAL (14)', 'Tide flipped → SHELL is trump!', 'Trick 5: Q WAVE (19) beats your K SHELL (13)'];
    st.banner = 'KRAKEN LEADS K SUN (13) — ANSWER IT!'; st.lastResult = '';
  } else if (name === 'win') {
    st.screen = 'win'; st.tide = 0; st.trick = 9;
    st.playerScore = 186; st.foeScore = 121; st.tricksWon = 6; st.tricksLost = 3;
    st.playerHearts = 3; st.foeHearts = 0; st.pearls = 4; st.deckLeft = 9; st.bestStreak = 4; st.pearlsWon = 8; st.streak = 3;
    st.foeHand = [C(1,10), C(3,4), C(0,6), C(2,9)];
    st.playerHand = [C(0,12), C(2,5), C(1,7), C(3,11), C(0,3)];
    st.foeCard = C(3,11); st.playerCard = C(0,8);
    st.log = ['Trick 9: your 10 SUN (17) beats K CORAL (13)', 'Kraken hearts hit 0 — harbor taken!'];
  } else if (name === 'loss') {
    st.screen = 'loss'; st.tide = 3; st.trick = 10;
    st.playerScore = 132; st.foeScore = 174; st.tricksWon = 3; st.tricksLost = 6;
    st.playerHearts = 0; st.foeHearts = 4; st.pearls = 2; st.deckLeft = 6; st.bestStreak = 2; st.pearlsWon = 4; st.streak = 0;
    st.foeHand = [C(3,12), C(0,10), C(1,6), C(2,8), C(3,5)];
    st.playerHand = [C(1,4), C(2,11), C(0,7), C(3,2)];
    st.foeCard = C(3,9); st.playerCard = C(0,11);
    st.log = ['Trick 10: J CORAL (18) beats your K SUN (13)', 'Your hearts hit 0 — Kraken keeps the harbor'];
  }
  return st;
}
