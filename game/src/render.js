import { SUITS, CAPTAINS, HARBORS, RANKS, power } from './world.js';

export const VIEW_W = 1280, VIEW_H = 800;
const INK = '#12303f';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function box(ctx, x, y, w, h, r, fill, stroke, lw = 3) {
  rr(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function txt(ctx, s, x, y, size, color = '#fff', align = 'center', weight = 900) {
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;
  ctx.fillText(s, x, y);
}
function shadowTxt(ctx, s, x, y, size, color, align = 'center') {
  txt(ctx, s, x + 3, y + 4, size, 'rgba(6,40,55,.55)', align);
  txt(ctx, s, x, y, size, color, align);
}

export function drawSuit(ctx, suit, cx, cy, s, color) {
  ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(3, s * 0.11);
  ctx.lineCap = 'round';
  if (suit === 0) { // sun
    ctx.beginPath(); ctx.arc(cx, cy, s * 0.34, 0, 7); ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * s * 0.46, cy + Math.sin(a) * s * 0.46);
      ctx.lineTo(cx + Math.cos(a) * s * 0.68, cy + Math.sin(a) * s * 0.68); ctx.stroke();
    }
  } else if (suit === 1) { // wave
    for (let r = -1; r <= 1; r++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = cx - s * 0.62 + (i / 24) * s * 1.24;
        const py = cy + r * s * 0.34 + Math.sin(i / 24 * Math.PI * 2) * s * 0.13;
        i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }
  } else if (suit === 2) { // shell fan
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.42, s * 0.62, Math.PI, 0); ctx.closePath();
    ctx.globalAlpha = 0.25; ctx.fill(); ctx.globalAlpha = 1; ctx.stroke();
    for (let i = 0; i <= 4; i++) {
      const a = Math.PI + i * Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(cx, cy + s * 0.42);
      ctx.lineTo(cx + Math.cos(a) * s * 0.62, cy + s * 0.42 + Math.sin(a) * s * 0.62); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(cx, cy + s * 0.42, s * 0.14, 0, 7); ctx.fill();
  } else { // coral branches
    const branch = (x, y, a, len, d) => {
      if (!d) { ctx.beginPath(); ctx.arc(x, y, s * 0.09, 0, 7); ctx.fill(); return; }
      const nx = x + Math.cos(a) * len, ny = y + Math.sin(a) * len;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke();
      branch(nx, ny, a - 0.55, len * 0.72, d - 1);
      branch(nx, ny, a + 0.5, len * 0.72, d - 1);
    };
    branch(cx, cy + s * 0.62, -Math.PI / 2, s * 0.52, 3);
  }
  ctx.restore();
}

function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const s = SUITS[card.suit];
  ctx.save();
  if (opts.lift) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; }
  box(ctx, x, y, w, h, 14, opts.dim ? '#e8e2d4' : '#fffdf5', opts.trump ? '#f97316' : s.deep, opts.trump ? 6 : 3);
  ctx.restore();
  // top band
  ctx.save(); rr(ctx, x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = s.color; ctx.fillRect(x, y, w, h * 0.2);
  ctx.fillStyle = s.soft; ctx.fillRect(x, y + h * 0.2, w, h * 0.8);
  // corner pips pattern
  ctx.globalAlpha = 0.16; ctx.fillStyle = s.color;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + w * (0.15 + i * 0.18), y + h * 0.9, w * 0.07, 0, 7); ctx.fill(); }
  ctx.restore();
  txt(ctx, card.rank, x + w * 0.2, y + h * 0.1, h * 0.17, '#fff');
  drawSuit(ctx, card.suit, x + w * 0.78, y + h * 0.1, h * 0.11, '#fff');
  drawSuit(ctx, card.suit, x + w / 2, y + h * 0.47, w * 0.42, s.color);
  txt(ctx, s.name, x + w / 2, y + h * 0.72, Math.max(11, h * 0.085), s.deep);
  txt(ctx, 'PWR ' + (opts.tide !== undefined ? power(card, opts.tide) : card.value), x + w / 2, y + h * 0.815, Math.max(11, h * 0.08), INK);
  // pearl cost
  for (let i = 0; i < 4; i++) {
    const px = x + w / 2 + (i - 1.5) * w * 0.17, py = y + h * 0.925;
    ctx.beginPath(); ctx.arc(px, py, w * 0.062, 0, 7);
    ctx.fillStyle = i < card.cost ? '#fbbf24' : '#d6cdb8'; ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5; ctx.stroke();
  }
  if (opts.trump) {
    box(ctx, x + w * 0.08, y + h * 0.22, w * 0.84, h * 0.11, 8, '#f97316', '#fff', 2);
    txt(ctx, '+7 TIDE!', x + w / 2, y + h * 0.278, Math.max(11, h * 0.075), '#fff');
  }
  if (opts.dim) { rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(30,50,60,.45)'; ctx.fill(); }
}
function drawBack(ctx, x, y, w, h) {
  box(ctx, x, y, w, h, 12, '#7c3aed', '#fff', 3);
  ctx.save(); rr(ctx, x, y, w, h, 12); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3;
  for (let i = -3; i < 8; i++) { ctx.beginPath(); ctx.moveTo(x + i * 22, y + h); ctx.lineTo(x + i * 22 + h * 0.5, y); ctx.stroke(); }
  ctx.restore();
  drawSuit(ctx, 1, x + w / 2, y + h / 2, w * 0.4, '#fff');
  txt(ctx, 'TIDEFLIP', x + w / 2, y + h * 0.82, 11, '#fff');
}
function hearts(ctx, n, max, x, y, alignRight = false) {
  for (let i = 0; i < max; i++) {
    const hx = alignRight ? x - i * 19 : x + i * 19;
    txt(ctx, '♥', hx, y, 20, i < n ? '#ef4444' : 'rgba(255,255,255,.3)');
  }
}
function pearls(ctx, n, x, y) {
  for (let i = 0; i < 9; i++) {
    ctx.beginPath(); ctx.arc(x + i * 21, y, 8, 0, 7);
    ctx.fillStyle = i < n ? '#fbbf24' : 'rgba(255,255,255,.25)'; ctx.fill();
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5; ctx.stroke();
  }
}

function background(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#0ea5e9'); g.addColorStop(0.55, '#0369a1'); g.addColorStop(1, '#164e63');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun + clouds + sea sparkle (deterministic)
  ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(1180, 62, 44, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.85)';
  for (const [cx, cy, s] of [[150, 52, 1], [520, 36, 0.8], [900, 58, 1.1]]) {
    for (const [dx, dy, r] of [[0, 0, 30], [34, 6, 24], [-34, 8, 22]]) {
      ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, r * s, 0, 7); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % 1260 + 10, y = 110 + ((i * 97) % 660);
    ctx.beginPath(); ctx.arc(x, y, 16, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  // harbor silhouettes
  ctx.fillStyle = 'rgba(8,47,73,.55)';
  for (let i = 0; i < 12; i++) {
    const x = i * 112, h = 34 + ((i * 37) % 46);
    ctx.fillRect(x, VIEW_H - h, 74, h);
    ctx.beginPath(); ctx.moveTo(x - 4, VIEW_H - h); ctx.lineTo(x + 37, VIEW_H - h - 24); ctx.lineTo(x + 78, VIEW_H - h); ctx.fill();
  }
}

function sidePanels(ctx, st) {
  // LEFT: captains + campaign harbors
  box(ctx, 14, 92, 202, 694, 16, 'rgba(255,251,235,.96)', '#f59e0b', 4);
  txt(ctx, '⚔ 3 CAPTAINS', 115, 118, 19, '#9a3412');
  CAPTAINS.forEach((c, i) => {
    const y = 138 + i * 76;
    box(ctx, 26, y, 178, 66, 12, i === st.captain ? '#ffedd5' : '#fff', i === st.captain ? '#ea580c' : '#d6cdb8', i === st.captain ? 4 : 2);
    ctx.beginPath(); ctx.arc(56, y + 33, 21, 0, 7); ctx.fillStyle = c.color; ctx.fill();
    txt(ctx, i === 2 ? '🐙' : i === 1 ? '🦆' : '🕊', 56, y + 34, 24, '#fff');
    txt(ctx, c.name, 86, y + 20, 14, INK, 'left');
    txt(ctx, c.title, 86, y + 40, 12, '#78716c', 'left', 700);
    txt(ctx, '♥'.repeat(c.hearts), 86, y + 56, 12, '#ef4444', 'left');
  });
  txt(ctx, '🗺 12 HARBORS', 115, 392, 19, '#9a3412');
  HARBORS.forEach((h, i) => {
    const y = 414 + i * 29;
    const done = i < st.harbor, cur = i === st.harbor;
    box(ctx, 26, y, 178, 24, 8, cur ? '#f97316' : done ? '#dcfce7' : '#f5f0e1', cur ? '#fff' : '#d6cdb8', 2);
    txt(ctx, (done ? '✓ ' : cur ? '▶ ' : '· ') + (i + 1) + '. ' + h, 36, y + 12, 13, cur ? '#fff' : INK, 'left', 800);
  });
  // RIGHT: tide wheel + album + log
  box(ctx, 1064, 92, 202, 694, 16, 'rgba(255,251,235,.96)', '#db2777', 4);
  txt(ctx, '🌊 TIDE WHEEL', 1165, 118, 19, '#9d174d');
  SUITS.forEach((s, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    const cx = 1165 + Math.cos(a) * 52, cy = 196 + Math.sin(a) * 52;
    ctx.beginPath(); ctx.arc(cx, cy, i === st.tide ? 34 : 27, 0, 7);
    ctx.fillStyle = i === st.tide ? s.color : s.soft; ctx.fill();
    ctx.strokeStyle = i === st.tide ? '#f97316' : s.deep; ctx.lineWidth = i === st.tide ? 5 : 2; ctx.stroke();
    drawSuit(ctx, i, cx, cy - 4, 26, i === st.tide ? '#fff' : s.color);
    txt(ctx, s.name, cx, cy + 17, 10, i === st.tide ? '#fff' : s.deep);
  });
  txt(ctx, '↻ rotates EVERY trick', 1165, 282, 14, '#9d174d');
  txt(ctx, 'trump suit = +7 power', 1165, 304, 13, INK, 'center', 700);
  txt(ctx, '📖 52-CARD ALBUM', 1165, 340, 17, '#9d174d');
  SUITS.forEach((s, si) => {
    txt(ctx, s.name, 1082, 368 + si * 30, 11, s.deep, 'left');
    RANKS.forEach((r, ri) => {
      const x = 1130 + ri * 9.7, y = 358 + si * 30;
      box(ctx, x, y, 8.5, 20, 2, s.soft, s.color, 1);
      if (ri % 3 === 0) txt(ctx, r, x + 4.5, y + 10, 7, s.deep);
    });
  });
  txt(ctx, '📜 TRICK LOG', 1165, 504, 17, '#9d174d');
  st.log.slice(0, 5).forEach((line, i) => {
    const words = line.split(' '); let row = '', rows = [];
    for (const w of words) { if ((row + ' ' + w).length > 27) { rows.push(row); row = w; } else row = row ? row + ' ' + w : w; }
    rows.push(row);
    rows.slice(0, 2).forEach((r, j) => txt(ctx, r, 1078, 530 + i * 48 + j * 16, 11.5, INK, 'left', 700));
  });
  box(ctx, 1076, 772 - 34, 178, 34, 10, '#164e63', '#fbbf24', 2);
  txt(ctx, 'DECK ' + st.deckLeft + ' · STREAK ×' + st.streak, 1165, 755, 14, '#fde68a');
}

function topBar(ctx, st) {
  box(ctx, 228, 12, 824, 70, 16, 'rgba(8,47,73,.92)', '#fbbf24', 3);
  txt(ctx, 'YOU', 262, 32, 17, '#7dd3fc', 'left');
  txt(ctx, 'SCORE ' + st.playerScore, 262, 60, 24, '#fff', 'left');
  hearts(ctx, st.playerHearts, 6, 408, 34);
  txt(ctx, 'TRICKS ' + st.tricksWon + '–' + st.tricksLost, 420, 62, 15, '#fde68a', 'left');
  // center tide badge
  const s = SUITS[st.tide];
  box(ctx, 566, 18, 148, 58, 14, s.color, '#fff', 3);
  drawSuit(ctx, st.tide, 594, 47, 28, '#fff');
  txt(ctx, s.name + ' TRUMP', 672, 38, 16, '#fff');
  txt(ctx, 'TRICK ' + st.trick + ' / FIRST TO 6', 672, 62, 11, '#fff', 'center', 800);
  txt(ctx, CAPTAINS[st.captain].name, 1018, 32, 17, '#f0abfc', 'right');
  txt(ctx, 'SCORE ' + st.foeScore, 1018, 60, 24, '#fff', 'right');
  hearts(ctx, st.foeHearts, CAPTAINS[st.captain].hearts, 858, 34, true);
}

function tableScene(ctx, st, opts = {}) {
  background(ctx);
  sidePanels(ctx, st);
  topBar(ctx, st);
  // felt
  box(ctx, 228, 92, 824, 452, 24, '#0f766e', '#fbbf24', 5);
  ctx.save(); rr(ctx, 228, 92, 824, 452, 24); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(640, 318, 60 + i * 42, 0, 7); ctx.stroke(); }
  ctx.restore();
  txt(ctx, CAPTAINS[st.captain].name + '  ·  ' + HARBORS[st.harbor].toUpperCase(), 640, 116, 17, '#ccfbf1');
  // foe hand face-up (readable) + pearls
  const fw = 86, fh = 118, fx = 640 - (st.foeHand.length * (fw + 8) - 8) / 2;
  st.foeHand.forEach((c, i) => drawCard(ctx, c, fx + i * (fw + 8), 132, fw, fh, { tide: st.tide, trump: c.suit === st.tide }));
  txt(ctx, 'FOE PEARLS', 262, 270, 13, '#fde68a', 'left');
  pearls(ctx, st.foePearls, 368, 270);
  // duel slots
  if (st.foeCard) drawCard(ctx, st.foeCard, 492, 288, 128, 176, { tide: st.tide, trump: st.foeCard.suit === st.tide, lift: true });
  else { box(ctx, 492, 288, 128, 176, 14, 'rgba(255,255,255,.12)', 'rgba(255,255,255,.6)', 3); txt(ctx, 'FOE', 556, 376, 20, 'rgba(255,255,255,.7)'); }
  // VS badge
  ctx.beginPath(); ctx.arc(640, 376, 34, 0, 7); ctx.fillStyle = '#f97316'; ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  txt(ctx, 'VS', 640, 377, 26, '#fff');
  if (st.playerCard) drawCard(ctx, st.playerCard, 660, 288, 128, 176, { tide: st.tide, trump: st.playerCard.suit === st.tide, lift: true });
  else { box(ctx, 660, 288, 128, 176, 14, 'rgba(255,255,255,.12)', '#fbbf24', 3); txt(ctx, 'PICK ↓', 724, 376, 20, '#fde68a'); }
  // deck + discard piles
  drawBack(ctx, 262, 300, 92, 128);
  txt(ctx, st.deckLeft + ' LEFT', 308, 448, 14, '#fff');
  box(ctx, 926, 300, 92, 128, 12, 'rgba(255,255,255,.14)', 'rgba(255,255,255,.6)', 3);
  txt(ctx, 'POT', 972, 336, 16, '#fde68a');
  txt(ctx, String((st.playerCard?.value || 0) + (st.foeCard?.value || 0) || '—'), 972, 376, 34, '#fff');
  txt(ctx, 'winner scores it', 972, 408, 12, '#ccfbf1', 'center', 700);
  // banner / result
  const msg = st.lastResult || st.banner;
  if (msg && !opts.hideBanner) {
    box(ctx, 340, 474, 600, 52, 14, '#f97316', '#fff', 3);
    txt(ctx, msg, 640, 501, msg.length > 42 ? 20 : 24, '#fff');
  } else if (!opts.hideBanner) {
    txt(ctx, 'Pick a card — ' + SUITS[st.tide].name + ' is trump (+7). Next trick: ' + SUITS[(st.tide + 1) % 4].name + '!', 640, 501, 19, '#fef9c3');
  }
  // player hand
  box(ctx, 430, 552, 420, 30, 12, 'rgba(8,47,73,.9)', '#fbbf24', 2);
  txt(ctx, 'YOUR HAND · PEARLS', 545, 568, 15, '#fde68a', 'right');
  pearls(ctx, st.pearls, 565, 568);
  const pw = 112, ph = 162, px = 640 - (st.playerHand.length * (pw + 9) - 9) / 2;
  st.playerHand.forEach((c, i) => {
    const afford = c.cost <= st.pearls;
    drawCard(ctx, c, px + i * (pw + 9), 588, pw, ph, { tide: st.tide, trump: c.suit === st.tide, dim: !afford, lift: afford });
    if (!afford) txt(ctx, '✕ COST', px + i * (pw + 9) + pw / 2, 588 + ph / 2, 17, '#fff');
  });
  txt(ctx, 'Click a card to play · trump rotates Sun→Wave→Shell→Coral · first to 6 tricks or 0 hearts', 640, 772, 15, 'rgba(255,255,255,.92)', 'center', 700);
  return { px, pw, ph, py: 588, gap: 9 };
}

function titleScene(ctx, st) {
  const layout = tableScene(ctx, st, { hideBanner: true });
  // title panel over duel center (both hands + table stay visible = proof)
  box(ctx, 318, 262, 644, 208, 20, 'rgba(8,47,73,.95)', '#fbbf24', 5);
  shadowTxt(ctx, 'TIDEFLIP DUEL', 640, 314, 66, '#fde68a');
  box(ctx, 368, 348, 544, 48, 12, '#f97316', '#fff', 3);
  txt(ctx, '↻ TRUMP ROTATES EVERY TRICK!', 640, 373, 28, '#fff');
  txt(ctx, 'A low tide card beats a king — if you read the flip.', 640, 420, 19, '#e0f2fe', 'center', 800);
  txt(ctx, '52 cards · 4 suits · 3 captains · 12 harbors · pearl costs', 640, 446, 16, '#fef9c3');
  box(ctx, 515, 482, 250, 56, 16, '#16a34a', '#fff', 4);
  txt(ctx, '▶  PLAY DUEL', 640, 511, 29, '#fff');
  return layout;
}

function endScene(ctx, st, won) {
  tableScene(ctx, st, { hideBanner: true });
  ctx.fillStyle = 'rgba(8,47,73,.62)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  box(ctx, 340, 110, 600, 560, 24, won ? '#fffbeb' : '#fdf2f8', won ? '#f59e0b' : '#db2777', 6);
  txt(ctx, won ? '🏆' : '🐙', 640, 190, 84, INK);
  shadowTxt(ctx, won ? 'TIDE CHAMPION!' : 'THE KRAKEN WINS', 640, 272, 48, won ? '#b45309' : '#9d174d');
  txt(ctx, won ? 'You read every flip at ' + HARBORS[st.harbor] + '.' : 'The tide turned against you at ' + HARBORS[st.harbor] + '.', 640, 316, 18, INK, 'center', 700);
  const rows = [
    ['FINAL SCORE', st.playerScore + '  —  ' + st.foeScore],
    ['TRICKS', st.tricksWon + ' won · ' + st.tricksLost + ' lost'],
    ['HEARTS LEFT', '♥'.repeat(Math.max(0, st.playerHearts)) + '  vs  ' + '♥'.repeat(Math.max(0, st.foeHearts))],
    ['BEST STREAK', '×' + st.bestStreak + ' tricks'],
    ['TIDE BONUS PEARLS', '+' + st.pearlsWon],
    ['NEXT HARBOR', won ? HARBORS[Math.min(11, st.harbor + 1)] : HARBORS[st.harbor] + ' (retry)'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 362 + i * 44;
    box(ctx, 392, y - 18, 496, 38, 10, i % 2 ? '#fff' : (won ? '#fef3c7' : '#fce7f3'), '#e7dcc3', 2);
    txt(ctx, k, 412, y + 1, 16, '#78716c', 'left');
    txt(ctx, v, 868, y + 1, 19, INK, 'right');
  });
  box(ctx, 470, 632 - 8, 340, 56, 14, won ? '#16a34a' : '#db2777', '#fff', 3);
  txt(ctx, won ? '▶  SAIL TO NEXT HARBOR' : '↻  REMATCH THE KRAKEN', 640, 653, 22, '#fff');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let layout = null;
  return {
    draw(st) {
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      if (st.screen === 'title') layout = titleScene(ctx, st);
      else if (st.screen === 'win') layout = endScene(ctx, st, true);
      else if (st.screen === 'loss') layout = endScene(ctx, st, false);
      else layout = tableScene(ctx, st);
      return layout;
    },
    cardAt(x, y, st) {
      if (!layout || st.screen !== 'table') return -1;
      const { px, pw, ph, py, gap } = layout;
      for (let i = 0; i < st.playerHand.length; i++) {
        const cx = px + i * (pw + gap);
        if (x >= cx && x <= cx + pw && y >= py && y <= py + ph) return i;
      }
      return -1;
    },
  };
}
