// Deterministic showcase scenes: every screenshot is live match play.
import { resetKickoff } from "./matchEngine.js";
function place(match, team, index, x, y) {
  const player = match.players.find((p) => p.team === team && p.index === index);
  player.x = x; player.y = y; return player;
}
function spreadTeams(match, shift) {
  for (const player of match.players) {
    const dir = player.team === 0 ? 1 : -1;
    player.x = Math.max(3, Math.min(102, player.homeX + dir * shift));
    player.y = player.homeY;
    player.phase = player.index * 1.7 + player.team;
  }
}
export function setupCoverAttack(match) {
  resetKickoff(match, 0); spreadTeams(match, 12);
  match.minute = 67.4; match.score = [1, 1]; match.crowdHeat = 0.86;
  match.message = "Rising shot beats the diving keeper";
  match.shotPower = 0.82;
  const striker = place(match, 0, 9, 82, 31); striker.phase = 2.4;
  place(match, 0, 8, 76, 15); place(match, 0, 10, 78, 52); place(match, 0, 7, 66, 43);
  place(match, 1, 4, 88, 24); place(match, 1, 2, 91, 39); place(match, 1, 3, 90, 29);
  const keeper = place(match, 1, 0, 100.5, 38.5); keeper.dive = 1;
  match.controlled = striker;
  match.ball.owner = null; match.ball.x = 94; match.ball.y = 33; match.ball.z = 2.5;
  match.ball.vx = 18; match.ball.vy = 1; match.ball.vz = 2; match.ball.lastTouch = 0;
  match.ball.trail = Array.from({ length: 16 }, (_, i) => ({ x: 94 - i * 0.85, y: 33 - i * 0.16, z: Math.max(0, 2.5 - i * 0.18) }));
  match.stats = { shots: [11, 8], passes: [214, 187], possession: [54, 46], fouls: [6, 8], corners: [5, 3] };
  match.possessionPct = [54, 46];
}
export function setupGoalCelebration(match) {
  setupCoverAttack(match);
  match.minute = 68.1; match.score = [2, 1]; match.state = "goal"; match.stateTimer = 99;
  match.banner = "GOOOAL!"; match.bannerSub = "Atletico Solis  2 - 1  Real Vespera";
  match.crowdHeat = 1; match.message = "Crowd roars as the net ripples";
  match.ball.x = 104; match.ball.y = 36; match.ball.z = 1.4;
  for (const player of match.players) if (player.team === 0) player.celebrate = 3;
  match.confetti = Array.from({ length: 170 }, (_, i) => ({
    x: (i * 73) % 1280, y: (i * 47) % 560, vx: 0, vy: 0, hue: (i * 37) % 360, spin: i,
  }));
}
export function setupTacticalPress(match) {
  resetKickoff(match, 1); spreadTeams(match, 7);
  match.minute = 38.2; match.score = [1, 0]; match.crowdHeat = 0.55;
  match.message = "Pressing trap: pass lanes + stamina";
  const carrier = place(match, 1, 6, 48, 34);
  place(match, 0, 9, 44, 29); place(match, 0, 7, 45, 40); place(match, 0, 5, 39, 34);
  place(match, 1, 5, 55, 22); place(match, 1, 7, 56, 47); place(match, 1, 9, 63, 34);
  match.controlled = match.players.find((p) => p.team === 0 && p.index === 9);
  match.controlled.stamina = 76; match.shotPower = 0.35;
  match.ball.owner = carrier; match.ball.x = carrier.x - 1.2; match.ball.y = carrier.y + 0.5; match.ball.z = 0;
  match.stats = { shots: [6, 4], passes: [132, 118], possession: [52, 48], fouls: [4, 5], corners: [3, 2] };
  match.possessionPct = [52, 48];
}
export function setupFullTime(match) {
  setupGoalCelebration(match);
  match.minute = 90; match.score = [2, 1]; match.state = "fulltime";
  match.banner = ""; match.bannerSub = ""; match.crowdHeat = 1;
  match.message = "Full time at Estadio del Ocaso";
  match.stats = { shots: [14, 10], passes: [286, 241], possession: [54, 46], fouls: [9, 12], corners: [7, 4] };
  match.possessionPct = [54, 46];
}
export function setupScene(match, scene) {
  if (scene === "goal") setupGoalCelebration(match);
  else if (scene === "tactical") setupTacticalPress(match);
  else if (scene === "fulltime") setupFullTime(match);
  else if (scene === "cover") setupCoverAttack(match);
}
