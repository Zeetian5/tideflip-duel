// TIDEFLIP DUEL — original card game logic.
// Hook: the trump suit ROTATES every trick (Sun -> Wave -> Shell -> Coral),
// so a low card in the tide suit beats a king off-suit. Pearls are the cost
// economy: strong cards cost more, pearls refill each trick.
export const SUITS = [
  { id: 'sun',   name: 'SUN',   color: '#f59e0b', deep: '#b45309', soft: '#fef3c7' },
  { id: 'wave',  name: 'WAVE',  color: '#0284c7', deep: '#075985', soft: '#e0f2fe' },
  { id: 'shell', name: 'SHELL', color: '#db2777', deep: '#9d174d', soft: '#fce7f3' },
  { id: 'coral', name: 'CORAL', color: '#16a34a', deep: '#166534', soft: '#dcfce7' },
];
export const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
export const CAPTAINS = [
  { name: 'PIP THE GULL',   title: 'Harbor Rookie',  skill: 0.35, hearts: 5, color: '#38bdf8' },
  { name: 'MAMA PEARL',     title: 'Pearl Broker',   skill: 0.60, hearts: 6, color: '#f472b6' },
  { name: 'THE KRAKEN',     title: 'Tide Sovereign', skill: 0.85, hearts: 6, color: '#a855f7' },
];
export const HARBORS = ['Gull Pier','Pearl Market','Coral Steps','Sunken Bell','Tide Gate','Shell Arcade',
  'Kraken Reef','Lantern Dock','Wave Chapel','Gold Shoal','Moon Harbor','Sovereign Deep'];

export function cardCost(value) { return value >= 13 ? 4 : value >= 10 ? 3 : value >= 7 ? 2 : 1; }
export function makeCard(suit, rankIdx) {
  const value = rankIdx + 2;
  return { suit, rank: RANKS[rankIdx], value, cost: cardCost(value) };
}
export function fullDeck() {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 0; r < 13; r++) d.push(makeCard(s, r));
  return d;
}
export function power(card, tideSuit) { return card.value + (card.suit === tideSuit ? 7 : 0); }

export function createWorld(rand) {
  const state = {
    screen: 'title', captain: 2, harbor: 7,
    playerHand: [], foeHand: [], playerCard: null, foeCard: null,
    tide: 0, trick: 1, tricksWon: 0, tricksLost: 0,
    playerScore: 0, foeScore: 0, playerHearts: 6, foeHearts: 6,
    pearls: 6, foePearls: 6, log: [], lastResult: '', banner: '',
    deckLeft: 38, streak: 0, bestStreak: 0, pearlsWon: 0,
  };
  let deck = [];
  function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  function draw(hand, n) { while (hand.length < n && deck.length) hand.push(deck.pop()); state.deckLeft = deck.length; }

  function startMatch(captainIdx = state.captain) {
    state.captain = captainIdx;
    deck = shuffle(fullDeck());
    state.playerHand = []; state.foeHand = [];
    state.playerCard = null; state.foeCard = null;
    state.tide = Math.floor(rand() * 4); state.trick = 1;
    state.tricksWon = 0; state.tricksLost = 0;
    state.playerScore = 0; state.foeScore = 0;
    state.playerHearts = 6; state.foeHearts = CAPTAINS[captainIdx].hearts;
    state.pearls = 6; state.foePearls = 6; state.streak = 0; state.bestStreak = 0; state.pearlsWon = 0;
    state.log = ['Tide dial spins to ' + SUITS[state.tide].name + ' — trump this trick!'];
    state.lastResult = ''; state.banner = '';
    draw(state.playerHand, 7); draw(state.foeHand, 7);
    state.screen = 'table';
  }

  function foePick() {
    const cap = CAPTAINS[state.captain];
    const affordable = state.foeHand.filter(c => c.cost <= state.foePearls);
    const pool = affordable.length ? affordable : state.foeHand;
    const sorted = [...pool].sort((a, b) => power(a, state.tide) - power(b, state.tide));
    if (rand() > cap.skill) return sorted[Math.floor(rand() * sorted.length)];
    // Skilled: cheapest card that beats the player's, else dump the weakest.
    if (!state.playerCard) return sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * (0.35 + cap.skill * 0.5)))];
    const target = power(state.playerCard, state.tide);
    const winners = sorted.filter(c => power(c, state.tide) > target);
    return winners.length ? winners[0] : sorted[0];
  }

  function playCard(idx) {
    if (state.screen !== 'table' || state.playerCard) return false;
    const card = state.playerHand[idx];
    if (!card || card.cost > state.pearls) { state.banner = 'NOT ENOUGH PEARLS!'; return false; }
    state.playerHand.splice(idx, 1);
    state.playerCard = card; state.pearls -= card.cost;
    if (!state.foeCard) {
      const foe = foePick();
      state.foeHand.splice(state.foeHand.indexOf(foe), 1);
      state.foeCard = foe; state.foePearls = Math.max(0, state.foePearls - foe.cost);
    }
    resolveTrick();
    return true;
  }

  function resolveTrick() {
    const p = power(state.playerCard, state.tide), f = power(state.foeCard, state.tide);
    const pot = state.playerCard.value + state.foeCard.value;
    if (p > f) {
      state.tricksWon++; state.playerScore += pot; state.foeHearts--; state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const bonus = state.playerCard.suit === state.tide ? 2 : 0;
      state.pearlsWon += bonus;
      state.lastResult = 'YOU TAKE THE TRICK +' + pot + (bonus ? '  ·  tide bonus +2 pearls' : '');
      state.log.unshift('Trick ' + state.trick + ': your ' + state.playerCard.rank + ' ' + SUITS[state.playerCard.suit].name +
        ' (' + p + ') beats ' + state.foeCard.rank + ' ' + SUITS[state.foeCard.suit].name + ' (' + f + ')');
    } else if (f > p) {
      state.tricksLost++; state.foeScore += pot; state.playerHearts--; state.streak = 0;
      state.lastResult = CAPTAINS[state.captain].name + ' TAKES IT +' + pot;
      state.log.unshift('Trick ' + state.trick + ': ' + state.foeCard.rank + ' ' + SUITS[state.foeCard.suit].name +
        ' (' + f + ') beats your ' + state.playerCard.rank + ' ' + SUITS[state.playerCard.suit].name + ' (' + p + ')');
    } else {
      state.lastResult = 'DEAD TIDE — pot splits +' + Math.floor(pot / 2) + ' each';
      state.playerScore += Math.floor(pot / 2); state.foeScore += Math.floor(pot / 2);
      state.log.unshift('Trick ' + state.trick + ': dead tide at ' + p + ' — pot split');
    }
    state.log = state.log.slice(0, 6);
    if (state.foeHearts <= 0 || state.tricksWon >= 6) { state.screen = 'win'; return; }
    if (state.playerHearts <= 0 || state.tricksLost >= 6) { state.screen = 'loss'; return; }
  }

  function nextTrick() {
    if (state.screen !== 'table' || !state.playerCard) return;
    state.playerCard = null; state.foeCard = null;
    state.trick++;
    state.tide = (state.tide + 1) % 4; // THE FLIP
    state.pearls = Math.min(9, state.pearls + 3);
    state.foePearls = Math.min(9, state.foePearls + 3);
    draw(state.playerHand, 7); draw(state.foeHand, 7);
    state.banner = 'TIDE FLIPS → ' + SUITS[state.tide].name + ' IS TRUMP!';
    state.lastResult = '';
    if (state.trick % 2 === 0 && state.foeHand.length) { // foe leads even tricks
      const lead = foePick();
      state.foeHand.splice(state.foeHand.indexOf(lead), 1);
      state.foeCard = lead; state.foePearls = Math.max(0, state.foePearls - lead.cost);
      state.banner = CAPTAINS[state.captain].name + ' LEADS ' + lead.rank + ' ' + SUITS[lead.suit].name +
        ' (' + power(lead, state.tide) + ') — ANSWER IT!';
      draw(state.foeHand, 7);
    }
    if (!state.playerHand.length || !state.foeHand.length) {
      state.screen = state.playerScore >= state.foeScore ? 'win' : 'loss';
    }
  }

  // Greedy bot for proof sims: cheapest winning card vs a guess, else cheapest.
  function botPick(hand, pearls, tide) {
    const aff = hand.filter(c => c.cost <= pearls);
    const pool = aff.length ? aff : hand;
    const trump = pool.filter(c => c.suit === tide).sort((a, b) => a.value - b.value);
    if (trump.length && trump[0].value >= 6) return hand.indexOf(trump[0]);
    const cheap = [...pool].sort((a, b) => power(b, tide) / b.cost - power(a, tide) / a.cost);
    return hand.indexOf(cheap[0]);
  }

  return { state, startMatch, playCard, nextTrick, botPick };
}
