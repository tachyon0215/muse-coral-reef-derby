// Deterministic screenshot scenes: ?shot=start|play|end&seed=N renders a
// fixed, representative frame of the real game so the maker can capture
// real screenshots of the game's own code.
import { createWorld, stepWorld } from './world.js';
import { PITCH } from './config.js';

const idle = { left: false, right: false, up: false, down: false, sprint: false, shoot: false, pass: false, switchPlayer: false, pointer: null };

export function shotWorld(name, seed) {
  const w = createWorld(seed);
  if (name === 'start') { w.phase = 'title'; return w; }
  w.phase = 'play';
  // play a scripted, seeded passage so players and ball are mid-action
  const script = { ...idle, right: true, down: true };
  for (let i = 0; i < 210; i++) stepWorld(w, 1 / 60, i < 90 ? script : idle);
  if (name === 'play') {
    w.phase = 'play'; w.goalTimer = 0;
    w.score = [1, 0]; w.time = 74; w.stats.shots = [3, 1]; w.stats.saves = 1;
    w.message = 'Comets lead — Urchins press high!';
    w.ball.x = PITCH.x + PITCH.w * 0.68; w.ball.y = PITCH.y + PITCH.h * 0.42;
    return w;
  }
  // end
  w.phase = 'end'; w.score = [2, 1]; w.time = 0; w.stats.shots = [6, 4]; w.stats.saves = 2;
  w.message = 'FULL TIME';
  return w;
}
