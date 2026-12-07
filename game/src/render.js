// Coral Reef Derby — render: stands, reef-striped pitch, goals, players,
// ball, scoreboard, clock and overlays. Everything is drawn with canvas
// shapes — no images, no network.
import { W, H, PITCH, GOAL_H, HOME, AWAY, PALETTE, PLAYER_R, BALL_R } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
}
function fmtTime(t) {
  const s = Math.max(0, Math.ceil(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function draw(ctx, w, input) {
  ctx.fillStyle = PALETTE.sky; ctx.fillRect(0, 0, W, H);
  // stands with crowd dots
  ctx.fillStyle = PALETTE.stand; ctx.fillRect(0, 0, W, 78);
  ctx.fillStyle = PALETTE.stand2; ctx.fillRect(0, 640, W, 80);
  for (let i = 0; i < 260; i++) {
    const x = (i * 173) % W, y = 8 + ((i * 37) % 60);
    ctx.fillStyle = ['#ffd166', '#ef476f', '#8ecae6', '#ffffff'][(i * 7) % 4];
    ctx.globalAlpha = 0.75; ctx.fillRect(x, y, 4, 4);
    const y2 = 652 + ((i * 41) % 56);
    ctx.fillRect((x + 90) % W, y2, 4, 4);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ffd166'; ctx.font = 'bold 17px system-ui, sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('CORAL REEF DERBY', 22, 34);
  ctx.font = '12px system-ui, sans-serif'; ctx.fillStyle = '#bfe3ff';
  ctx.fillText('HARBOUR LIGHTS CUP', 22, 54);
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('WASD / Arrows move · Mouse steers · Click or X shoots · Space passes · Q switches · Shift sprints · R restarts', 22, 668);
  // pitch stripes (reef bands)
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 ? PALETTE.grassB : PALETTE.grassA;
    ctx.fillRect(PITCH.x + (PITCH.w / 12) * i, PITCH.y, PITCH.w / 12, PITCH.h);
  }
  ctx.strokeStyle = PALETTE.line; ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.beginPath(); ctx.moveTo(PITCH.x + PITCH.w / 2, PITCH.y); ctx.lineTo(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h); ctx.stroke();
  ctx.beginPath(); ctx.arc(PITCH.x + PITCH.w / 2, PITCH.y + PITCH.h / 2, 74, 0, Math.PI * 2); ctx.stroke();
  // boxes
  ctx.strokeRect(PITCH.x, PITCH.y + PITCH.h / 2 - 130, 118, 260);
  ctx.strokeRect(PITCH.x + PITCH.w - 118, PITCH.y + PITCH.h / 2 - 130, 118, 260);
  ctx.strokeRect(PITCH.x, PITCH.y + PITCH.h / 2 - 62, 44, 124);
  ctx.strokeRect(PITCH.x + PITCH.w - 44, PITCH.y + PITCH.h / 2 - 62, 44, 124);
  drawGoal(ctx, PITCH.x, -1); drawGoal(ctx, PITCH.x + PITCH.w, 1);
  // players sorted by y for a little depth
  const sorted = [...w.players].sort((a, b) => a.y - b.y);
  for (const p of sorted) drawPlayer(ctx, w, p);
  drawBall(ctx, w.ball);
  drawScoreboard(ctx, w);
  if (w.phase === 'title') overlay(ctx, 'CORAL REEF DERBY', 'Coral Comets vs Violet Urchins — first to brag, best of the harbour!',
    'Click or press Enter to kick off · 2-minute match · most goals wins');
  if (w.phase === 'goal') overlay(ctx, w.goalText, `Comets ${w.score[0]} — ${w.score[1]} Urchins`, 'Get ready for the restart…');
  if (w.phase === 'end') {
    const title = w.score[0] > w.score[1] ? 'FULL TIME — COMETS WIN!' : w.score[0] < w.score[1] ? 'FULL TIME — URCHINS WIN!' : 'FULL TIME — A DRAW!';
    overlay(ctx, title, `Final score: Coral Comets ${w.score[0]} — ${w.score[1]} Violet Urchins · Shots ${w.stats.shots[0]}–${w.stats.shots[1]} · Saves ${w.stats.saves}`,
      'Press R or Enter to play again');
  }
  if (w.message && w.phase === 'play') {
    ctx.font = '600 15px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(w.message, W / 2, H - 18);
  }
}

function drawGoal(ctx, x, dir) {
  const y = PITCH.y + PITCH.h / 2 - GOAL_H / 2;
  ctx.fillStyle = '#eef6ff';
  ctx.fillRect(dir < 0 ? x - 18 : x, y, 18, GOAL_H);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
  ctx.strokeRect(dir < 0 ? x - 18 : x, y, 18, GOAL_H);
  ctx.strokeStyle = 'rgba(160,200,235,0.8)'; ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(dir < 0 ? x - 18 : x, y + (GOAL_H / 5) * i); ctx.lineTo(dir < 0 ? x : x + 18, y + (GOAL_H / 5) * i); ctx.stroke(); }
}

function drawPlayer(ctx, w, p) {
  const team = p.side === 0 ? HOME : AWAY;
  const isActive = w.phase === 'play' && w.players[w.active] === p;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 13, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
  if (isActive) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R + 6, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - PLAYER_R - 16); ctx.lineTo(p.x - 6, p.y - PLAYER_R - 7); ctx.lineTo(p.x + 6, p.y - PLAYER_R - 7); ctx.fill();
  }
  ctx.fillStyle = team.kit;
  ctx.beginPath(); ctx.arc(p.x, p.y, PLAYER_R, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.shorts;
  ctx.beginPath(); ctx.arc(p.x, p.y + 5, PLAYER_R - 4, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#f6c89f';
  ctx.beginPath(); ctx.arc(p.x + Math.cos(p.face) * 4, p.y + Math.sin(p.face) * 4 - 3, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 10px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(p.role, p.x, p.y + PLAYER_R + 15);
}

function drawBall(ctx, b) {
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(b.x, b.y + 7, 9, 3.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10202e';
  ctx.beginPath(); ctx.arc(b.x, b.y, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x - 5, b.y - 4, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(b.x + 5, b.y + 4, 2, 0, Math.PI * 2); ctx.fill();
}

function drawScoreboard(ctx, w) {
  const x = W / 2 - 190, y = 8;
  ctx.fillStyle = PALETTE.panel; rr(ctx, x, y, 380, 56, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1.5; rr(ctx, x, y, 380, 56, 10); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = HOME.kit; ctx.font = 'bold 19px system-ui, sans-serif';
  ctx.fillText(`${HOME.short}  ${w.score[0]}`, x + 78, y + 36);
  ctx.fillStyle = AWAY.kit;
  ctx.fillText(`${w.score[1]}  ${AWAY.short}`, x + 302, y + 36);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 22px ui-monospace, monospace';
  ctx.fillText(fmtTime(w.time), x + 190, y + 30);
  ctx.font = '11px system-ui, sans-serif'; ctx.fillStyle = '#bfe3ff';
  ctx.fillText(w.phase === 'end' ? 'FULL TIME' : 'MATCH CLOCK', x + 190, y + 48);
  ctx.font = '600 12px system-ui, sans-serif'; ctx.fillStyle = '#ffd166'; ctx.textAlign = 'right';
  ctx.fillText(`SHOTS ${w.stats.shots[0]}–${w.stats.shots[1]}`, W - 22, 668);
}

function overlay(ctx, title, sub, hint) {
  ctx.fillStyle = 'rgba(5,18,30,0.66)'; ctx.fillRect(PITCH.x, PITCH.y, PITCH.w, PITCH.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 44px system-ui, sans-serif';
  ctx.fillText(title, W / 2, H / 2 - 26);
  ctx.font = '19px system-ui, sans-serif'; ctx.fillStyle = '#d7efff';
  ctx.fillText(sub, W / 2, H / 2 + 12);
  ctx.font = '600 16px system-ui, sans-serif'; ctx.fillStyle = '#ffd166';
  ctx.fillText(hint, W / 2, H / 2 + 48);
}
