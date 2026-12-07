// Coral Reef Derby — boot and frame loop.
import { W, H } from './config.js';
import { createWorld, stepWorld, kickoff } from './world.js';
import { draw } from './render.js';
import { createInput } from './input.js';
import { shotWorld } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1) || 1;
const shot = params.get('shot');

let world;
let input;
function startMatch() {
  world = createWorld(seed + Math.floor(Math.random() * 1000));
  world.phase = 'play'; kickoff(world);
  world.message = 'Kick off! Comets attack to the right →';
}
const hooks = {
  onAction() {
    if (!world) return;
    if (world.phase === 'title') { world.phase = 'play'; kickoff(world); world.message = 'Kick off! Comets attack to the right →'; }
    else if (world.phase === 'end') startMatch();
  },
  onRestart() { startMatch(); },
};
input = createInput(canvas, hooks);

if (shot) {
  world = shotWorld(shot, seed);
  draw(ctx, world, input);
  document.title = `Coral Reef Derby — ${shot}`;
} else {
  world = createWorld(seed);
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    stepWorld(world, dt, input);
    // clear one-frame inputs after consumption
    input.pass = false; input.shoot = input.pointer.down;
    draw(ctx, world, input);
    const status = document.getElementById('status');
    if (status) status.textContent = `Comets ${world.score[0]} Urchins ${world.score[1]}, ${Math.ceil(world.time)} seconds left, phase ${world.phase}`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
