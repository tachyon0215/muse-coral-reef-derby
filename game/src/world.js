// Coral Reef Derby — world: players, ball, AI, goals and the match clock.
import { PITCH, GOAL_H, MATCH_SECONDS, PLAYER_R, BALL_R, FORMATION } from './config.js';
import { makeRandom, clamp, dist } from './random.js';

export function createWorld(seed = 1) {
  const rand = makeRandom(seed * 7919 + 13);
  const players = [];
  for (const side of [0, 1]) {
    FORMATION.forEach((slot, i) => {
      const fx = side === 0 ? slot.x : 1 - slot.x;
      const fy = side === 0 ? slot.y : 1 - slot.y;
      players.push({
        side, idx: i, role: slot.role,
        homeX: PITCH.x + fx * PITCH.w, homeY: PITCH.y + fy * PITCH.h,
        x: PITCH.x + fx * PITCH.w, y: PITCH.y + fy * PITCH.h,
        vx: 0, vy: 0, face: side === 0 ? 0 : Math.PI, kickCd: 0,
      });
    });
  }
  return {
    rand, players,
    ball: { x: PITCH.x + PITCH.w / 2, y: PITCH.y + PITCH.h / 2, vx: 0, vy: 0, owner: null, free: 0 },
    score: [0, 0], time: MATCH_SECONDS, phase: 'title', // title|play|goal|end
    goalTimer: 0, goalText: '', active: 4, // home FW index controlled by player
    message: 'Click or press Enter to kick off!',
    stats: { shots: [0, 0], saves: 0 },
  };
}

export function kickoff(w, concedingSide) {
  for (const p of w.players) { p.x = p.homeX; p.y = p.homeY; p.vx = 0; p.vy = 0; }
  w.ball.x = PITCH.x + PITCH.w / 2; w.ball.y = PITCH.y + PITCH.h / 2;
  w.ball.vx = 0; w.ball.vy = 0; w.ball.owner = null; w.ball.free = 0;
  if (concedingSide !== undefined) w.message = concedingSide === 0 ? 'Urchins kick off' : 'Comets kick off — chase it!';
}

function nearestTeammate(w, p) {
  let best = null, bd = 1e9;
  for (const q of w.players) {
    if (q.side !== p.side || q === p || q.role === 'GK') continue;
    const d = dist(p.x, p.y, q.x, q.y) - (q.side === 0 ? 0 : 0);
    // prefer a teammate further up the pitch for the attacking direction
    const prog = p.side === 0 ? q.x : -q.x;
    const score = d - prog * 0.25;
    if (score < bd) { bd = score; best = q; }
  }
  return best;
}

export function kickBall(w, p, tx, ty, power) {
  const d = Math.max(1, dist(p.x, p.y, tx, ty));
  w.ball.vx = ((tx - p.x) / d) * power; w.ball.vy = ((ty - p.y) / d) * power;
  w.ball.owner = null; w.ball.free = 0.35; p.kickCd = 0.45;
  p.face = Math.atan2(ty - p.y, tx - p.x);
}

function movePlayer(p, tx, ty, speed, dt) {
  const d = dist(p.x, p.y, tx, ty);
  if (d < 3) { p.vx *= 0.8; p.vy *= 0.8; return; }
  const s = Math.min(speed, d / Math.max(dt, 0.001));
  p.vx = ((tx - p.x) / d) * s; p.vy = ((ty - p.y) / d) * s;
  p.face = Math.atan2(p.vy, p.vx);
}

function aiStep(w, p, dt, input) {
  const ball = w.ball;
  const myGoalX = p.side === 0 ? PITCH.x : PITCH.x + PITCH.w;
  const atkGoalX = p.side === 0 ? PITCH.x + PITCH.w : PITCH.x;
  const owns = ball.owner === p;
  if (owns) {
    // dribble toward goal, shoot in range, sometimes pass under pressure
    const dg = dist(p.x, p.y, atkGoalX, ball.y);
    let nearestOpp = 1e9;
    for (const q of w.players) if (q.side !== p.side) nearestOpp = Math.min(nearestOpp, dist(p.x, p.y, q.x, q.y));
    if (dg < 230 && p.kickCd <= 0) {
      kickBall(w, p, atkGoalX, PITCH.y + PITCH.h / 2 + (w.rand() - 0.5) * GOAL_H * 0.8, 560);
      w.stats.shots[p.side]++;
    } else if (nearestOpp < 55 && w.rand() < 0.03 && p.kickCd <= 0) {
      const t = nearestTeammate(w, p);
      if (t) kickBall(w, p, t.x, t.y, 330);
    } else {
      movePlayer(p, atkGoalX, clamp(ball.y + (p.homeY - (PITCH.y + PITCH.h / 2)) * 0.3, PITCH.y + 30, PITCH.y + PITCH.h - 30), 168, dt);
      ball.x = p.x + Math.cos(p.face) * (PLAYER_R + BALL_R - 2);
      ball.y = p.y + Math.sin(p.face) * (PLAYER_R + BALL_R - 2);
      ball.vx = p.vx; ball.vy = p.vy;
    }
    return;
  }
  // Closest two outfielders chase; others hold shape shifted toward the ball.
  const mates = w.players.filter((q) => q.side === p.side && q.role !== 'GK')
    .sort((a, b) => dist(a.x, a.y, ball.x, ball.y) - dist(b.x, b.y, ball.x, ball.y));
  const chaseRank = mates.indexOf(p);
  if (p.role === 'GK') {
    const ty = clamp(ball.y, PITCH.y + PITCH.h / 2 - GOAL_H / 2, PITCH.y + PITCH.h / 2 + GOAL_H / 2);
    movePlayer(p, myGoalX + (p.side === 0 ? 16 : -16), ty, 190, dt);
    return;
  }
  if (ball.owner && ball.owner.side !== p.side && chaseRank <= 1) {
    movePlayer(p, ball.x, ball.y, chaseRank === 0 ? 178 : 158, dt);
  } else if (!ball.owner && chaseRank === 0) {
    movePlayer(p, ball.x, ball.y, 172, dt);
  } else {
    const shiftX = (ball.x - (PITCH.x + PITCH.w / 2)) * 0.22;
    const shiftY = (ball.y - (PITCH.y + PITCH.h / 2)) * 0.30;
    movePlayer(p, clamp(p.homeX + shiftX, PITCH.x + 18, PITCH.x + PITCH.w - 18),
      clamp(p.homeY + shiftY, PITCH.y + 18, PITCH.y + PITCH.h - 18), 118, dt);
  }
}

export function stepWorld(w, dt, input) {
  if (w.phase === 'goal') {
    w.goalTimer -= dt;
    if (w.goalTimer <= 0) { w.phase = 'play'; kickoff(w, w.lastConceded); }
    return;
  }
  if (w.phase !== 'play') return;
  w.time -= dt;
  if (w.time <= 0) { w.time = 0; w.phase = 'end'; w.message = 'FULL TIME'; return; }
  const ball = w.ball;
  ball.free = Math.max(0, ball.free - dt);
  // player control
  const me = w.players[w.active];
  if (me.side !== 0) w.active = 4;
  const ctrl = w.players[w.active];
  let mx = 0, my = 0;
  if (input.left) mx -= 1; if (input.right) mx += 1;
  if (input.up) my -= 1; if (input.down) my += 1;
  if (input.pointer && input.pointer.down) { mx = input.pointer.x - ctrl.x; my = input.pointer.y - ctrl.y; if (Math.hypot(mx, my) < 8) { mx = 0; my = 0; } }
  const ml = Math.hypot(mx, my) || 1;
  const speed = input.sprint ? 252 : 196;
  if (mx || my) {
    ctrl.vx = (mx / ml) * speed; ctrl.vy = (my / ml) * speed; ctrl.face = Math.atan2(ctrl.vy, ctrl.vx);
  } else { ctrl.vx *= 0.7; ctrl.vy *= 0.7; }
  if (ball.owner === ctrl) {
    ball.x = ctrl.x + Math.cos(ctrl.face) * (PLAYER_R + BALL_R - 2);
    ball.y = ctrl.y + Math.sin(ctrl.face) * (PLAYER_R + BALL_R - 2);
    ball.vx = ctrl.vx; ball.vy = ctrl.vy;
    if (input.shoot && ctrl.kickCd <= 0) {
      const tx = input.pointer ? input.pointer.x : PITCH.x + PITCH.w;
      const ty = input.pointer ? input.pointer.y : PITCH.y + PITCH.h / 2;
      kickBall(w, ctrl, tx, ty, 600); w.stats.shots[0]++;
    } else if (input.pass && ctrl.kickCd <= 0) {
      const t = nearestTeammate(w, ctrl);
      if (t) { kickBall(w, ctrl, t.x, t.y, 340); w.active = w.players.indexOf(t); }
    }
  } else if (input.switchPlayer) {
    let bd = 1e9;
    for (const p of w.players) if (p.side === 0 && p.role !== 'GK') {
      const d = dist(p.x, p.y, ball.x, ball.y); if (d < bd) { bd = d; w.active = w.players.indexOf(p); }
    }
    input.switchPlayer = false;
  }
  // AI for everyone else
  for (const p of w.players) {
    p.kickCd = Math.max(0, p.kickCd - dt);
    if (p !== ctrl) aiStep(w, p, dt, input);
  }
  // integrate players
  for (const p of w.players) {
    p.x = clamp(p.x + p.vx * dt, PITCH.x + PLAYER_R * 0.4, PITCH.x + PITCH.w - PLAYER_R * 0.4);
    p.y = clamp(p.y + p.vy * dt, PITCH.y + PLAYER_R * 0.4, PITCH.y + PITCH.h - PLAYER_R * 0.4);
  }
  // ball physics when free
  if (!ball.owner) {
    ball.x += ball.vx * dt; ball.y += ball.vy * dt;
    ball.vx *= 0.985; ball.vy *= 0.985;
    const gy0 = PITCH.y + PITCH.h / 2 - GOAL_H / 2, gy1 = PITCH.y + PITCH.h / 2 + GOAL_H / 2;
    if (ball.y < PITCH.y + BALL_R || ball.y > PITCH.y + PITCH.h - BALL_R) {
      ball.y = clamp(ball.y, PITCH.y + BALL_R, PITCH.y + PITCH.h - BALL_R); ball.vy *= -0.72;
    }
    // goals / posts / out at the ends
    if (ball.x < PITCH.x + BALL_R) {
      if (ball.y > gy0 && ball.y < gy1) return goal(w, 1);
      ball.x = PITCH.x + BALL_R; ball.vx *= -0.72;
    }
    if (ball.x > PITCH.x + PITCH.w - BALL_R) {
      if (ball.y > gy0 && ball.y < gy1) return goal(w, 0);
      ball.x = PITCH.x + PITCH.w - BALL_R; ball.vx *= -0.72;
    }
    // possession
    if (ball.free <= 0) {
      for (const p of w.players) {
        if (p.kickCd > 0) continue;
        if (dist(p.x, p.y, ball.x, ball.y) < PLAYER_R + BALL_R + 2) {
          if (p.role === 'GK' && Math.abs(ball.vx) > 300 && ((p.side === 0 && ball.vx < 0) || (p.side === 1 && ball.vx > 0))) {
            kickBall(w, p, PITCH.x + PITCH.w / 2, ball.y + (w.rand() - 0.5) * 160, 430); w.stats.saves++;
          } else { ball.owner = p; if (p.side === 0) w.active = w.players.indexOf(p); }
          break;
        }
      }
    }
  }
}

function goal(w, side) {
  w.score[side]++; w.phase = 'goal'; w.goalTimer = 2.4; w.lastConceded = 1 - side;
  w.goalText = side === 0 ? 'GOAL! CORAL COMETS SCORE!' : 'GOAL! VIOLET URCHINS SCORE!';
  w.message = w.goalText;
}
