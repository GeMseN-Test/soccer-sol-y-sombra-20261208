// Formation shifting, pressing, support runs and goalkeeper dives.
import { FORMATION_433, ROLES, SKIN, HAIR, clamp, distance } from "./config.js";
export function createSquad(teamIndex, random) {
  return FORMATION_433.map((spot, index) => {
    const homeX = teamIndex === 0 ? spot[0] : 105 - spot[0];
    return {
      team: teamIndex, index, role: ROLES[index], number: index + 1,
      x: homeX, y: spot[1], homeX, homeY: spot[1], vx: 0, vy: 0,
      stamina: 100, skin: SKIN[Math.floor(random() * SKIN.length)],
      hair: HAIR[Math.floor(random() * HAIR.length)],
      phase: random() * Math.PI * 2, dive: 0, celebrate: 0, hasBallTicks: 0,
    };
  });
}
export function formationTarget(player, ball, attacking) {
  const shift = attacking ? (player.team === 0 ? 13 : -13) : (player.team === 0 ? -5 : 5);
  const ballPull = (ball.x - 52.5) * 0.16;
  const widthPull = (ball.y - 34) * 0.10;
  let x = player.homeX + shift + ballPull;
  let y = player.homeY + widthPull;
  if (player.role === "GK") {
    x = player.team === 0 ? 3.2 : 101.8;
    y = clamp(34 + (ball.y - 34) * 0.42, 25, 43);
  }
  return { x: clamp(x, 2, 103), y: clamp(y, 2, 66) };
}
export function runPressingFormation(players, ball, ownerTeam) {
  const defenders = players.filter((p) => p.team !== ownerTeam && p.role !== "GK");
  defenders.sort((a, b) => distance(a, ball) - distance(b, ball));
  return defenders.slice(0, 2);
}
export function movePlayerToward(player, target, speed, dt) {
  const dx = target.x - player.x, dy = target.y - player.y;
  const length = Math.hypot(dx, dy);
  if (length < 0.25) { player.vx = 0; player.vy = 0; return; }
  const pace = speed * (0.62 + player.stamina / 260);
  player.vx = (dx / length) * Math.min(pace, length / Math.max(dt, 0.001));
  player.vy = (dy / length) * Math.min(pace, length / Math.max(dt, 0.001));
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.phase += dt * (4 + Math.hypot(player.vx, player.vy) * 1.5);
  player.stamina = clamp(player.stamina - dt * (speed > 8 ? 2.4 : 0.35), 18, 100);
}
export function triggerGkDive(keeper, ball) {
  keeper.dive = ball.y < keeper.y ? -1 : 1;
  keeper.y += keeper.dive * 2.6;
  keeper.phase += 2;
}
export function bestPassTarget(owner, players, forwardBias) {
  const mates = players.filter((p) => p.team === owner.team && p !== owner && p.role !== "GK");
  let best = mates[0], bestScore = -1e9;
  for (const mate of mates) {
    const forward = owner.team === 0 ? mate.x - owner.x : owner.x - mate.x;
    const openness = Math.min(...players.filter((p) => p.team !== owner.team).map((p) => distance(p, mate)));
    const score = forward * forwardBias + openness * 1.4 - distance(owner, mate) * 0.35;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}
