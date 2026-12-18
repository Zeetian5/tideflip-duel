import { createWorld } from './world.js';
import { createRenderer, VIEW_W, VIEW_H } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W; canvas.height = VIEW_H;
const world = createWorld(Math.random);
const renderer = createRenderer(canvas);
const params = new URLSearchParams(location.search);
if (params.get('shot')) stageShot(params.get('shot'), world);
else { world.startMatch(2); world.state.screen = 'title'; }

function draw() { renderer.draw(world.state); }
draw();

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW_W / r.width;
  const y = (e.clientY - r.top) * VIEW_H / r.height;
  const st = world.state;
  if (st.screen === 'title') { world.startMatch(st.captain); draw(); return; }
  if (st.screen === 'win' || st.screen === 'loss') {
    if (st.screen === 'win') st.harbor = Math.min(11, st.harbor + 1);
    world.startMatch(st.captain); draw(); return;
  }
  if (st.playerCard) { world.nextTrick(); draw(); return; }
  const idx = renderer.cardAt(x, y, st);
  if (idx >= 0 && world.playCard(idx)) draw();
});
document.addEventListener('keydown', (e) => {
  const st = world.state;
  if (e.key >= '1' && e.key <= '7' && st.screen === 'table' && !st.playerCard) {
    if (world.playCard(Number(e.key) - 1)) draw();
  } else if (e.key === ' ' || e.key === 'Enter') {
    if (st.screen === 'title') world.startMatch(st.captain);
    else if (st.playerCard) world.nextTrick();
    draw(); e.preventDefault();
  }
});
