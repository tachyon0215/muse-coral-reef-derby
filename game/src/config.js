// Coral Reef Derby — config: pitch geometry, teams, timing and palette.
// Original game: the Coral Comets (you, teal) host the Violet Urchins
// (computer, purple) on a reef-striped pitch under harbour lights.
export const W = 1280;
export const H = 720;
export const PITCH = { x: 70, y: 92, w: 1140, h: 540 };
export const GOAL_W = 14;
export const GOAL_H = 150;
export const MATCH_SECONDS = 120;
export const PLAYER_R = 15;
export const BALL_R = 9;
export const HOME = {
  name: 'CORAL COMETS', short: 'COR', color: '#0fb5a6', dark: '#07665c',
  kit: '#14c8b8', shorts: '#07332f',
};
export const AWAY = {
  name: 'VIOLET URCHINS', short: 'VIO', color: '#8b5cf6', dark: '#4c1d95',
  kit: '#9d6bff', shorts: '#2a1060',
};
// Formation slots as fractions of pitch width/height, for the side
// attacking to the right (home). Away mirrors them.
export const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.50 },
  { role: 'DF', x: 0.20, y: 0.24 },
  { role: 'DF', x: 0.20, y: 0.76 },
  { role: 'MF', x: 0.38, y: 0.50 },
  { role: 'FW', x: 0.58, y: 0.36 },
  { role: 'FW', x: 0.58, y: 0.64 },
];
export const PALETTE = {
  sky: '#0b2239', stand: '#12314f', stand2: '#0e2a44',
  grassA: '#2e9e57', grassB: '#279550', line: 'rgba(255,255,255,0.92)',
  sand: '#f2d492', ink: '#10202e', panel: 'rgba(8,24,38,0.88)',
};
