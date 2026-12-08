// Match flow: kickoff, passing, shooting, set pieces, halves, full time.
import { MATCH, TEAMS, clamp, distance, seededRandom } from "./config.js";
import { createBall, kickBall, computeRisingShotArc, stepBallPhysics, ballSpeed } from "./ballPhysics.js";
import { createSquad, formationTarget, runPressingFormation, movePlayerToward, triggerGkDive, bestPassTarget } from "./aiTactics.js";
export function createMatch(seed = 20261208) {
  const random = seededRandom(seed);
  const players = [...createSquad(0, random), ...createSquad(1, random)];
  const match = {
    players, ball: createBall(), random, minute: 0, score: [0, 0],
    state: "play", stateTimer: 0, banner: "", bannerSub: "", controlled: players[9],
    stats: { shots: [0, 0], passes: [0, 0], possession: [50, 50], fouls: [0, 0], corners: [0, 0] },
    events: [], crowdHeat: 0.35, confetti: [], shotPower: 0, message: "Shape the move: pass, press, shoot",
  };
  resetKickoff(match, 0);
  return match;
}
export function resetKickoff(match, team) {
  for (const player of match.players) {
    player.x = player.homeX; player.y = player.homeY; player.dive = 0; player.celebrate = 0;
  }
  match.ball = createBall();
  const striker = match.players.find((p) => p.team === team && p.role === "ST");
  striker.x = team === 0 ? 50.5 : 54.5; striker.y = 34;
  match.ball.owner = striker;
  match.state = "play"; match.banner = "";
}
export function passBall(match, owner, through = false) {
  const mate = bestPassTarget(owner, match.players, through ? 1.5 : 0.7);
  const lead = through ? 6 : 1.5;
  const dir = owner.team === 0 ? 1 : -1;
  kickBall(match.ball, mate.x + dir * lead, mate.y, through ? 27 : 21, through ? 1.2 : 0.25, owner.team);
  match.stats.passes[owner.team] += 1;
  match.message = through ? "Through-ball splits the press" : "Pass travels into feet";
  match.intendedReceiver = mate;
}
export function shootBall(match, owner, power = 0.72) {
  const goalX = owner.team === 0 ? 106 : -1;
  const corner = match.random() > 0.5 ? 28.5 : 39.5;
  const arc = computeRisingShotArc(power);
  kickBall(match.ball, goalX, corner, arc.speed, arc.lift, owner.team);
  match.stats.shots[owner.team] += 1;
  match.message = "Charged shot rises toward the corner";
  const keeper = match.players.find((p) => p.team !== owner.team && p.role === "GK");
  triggerGkDive(keeper, match.ball);
}
export function resolveSetPiece(match, kind) {
  if (kind === "throw-in") {
    match.ball.y = clamp(match.ball.y, 1, 67);
    match.ball.x = clamp(match.ball.x, 4, 101);
    match.message = "Throw-in: quick restart keeps tempo";
  } else {
    match.stats.corners[match.ball.lastTouch] += 1;
    match.ball.x = match.ball.x > 52 ? 102 : 3;
    match.ball.y = match.ball.y > 34 ? 64 : 4;
    match.message = "Corner whipped into a crowded box";
  }
  const taker = nearestPlayer(match, match.ball, match.ball.lastTouch);
  taker.x = match.ball.x; taker.y = match.ball.y;
  match.ball.owner = taker; match.ball.vx = 0; match.ball.vy = 0; match.ball.z = 0;
}
export function nearestPlayer(match, point, team = null) {
  let best = null, bestDist = 1e9;
  for (const player of match.players) {
    if (team !== null && player.team !== team) continue;
    const d = distance(player, point);
    if (d < bestDist) { bestDist = d; best = player; }
  }
  return best;
}
function awardGoal(match, team) {
  match.score[team] += 1;
  match.state = "goal"; match.stateTimer = 3.2; match.crowdHeat = 1;
  match.banner = "GOOOAL!"; match.bannerSub = TEAMS[team].name + "  " + match.score[0] + " - " + match.score[1];
  match.events.push(Math.floor(match.minute) + "' " + TEAMS[team].code + " goal");
  for (const player of match.players) if (player.team === team) player.celebrate = 3;
  for (let i = 0; i < 150; i += 1) {
    match.confetti.push({ x: match.random() * 1280, y: -20 - match.random() * 240, vy: 90 + match.random() * 130, vx: -35 + match.random() * 70, hue: match.random() * 360, spin: match.random() * 6 });
  }
}
export function stepMatch(match, dt, input) {
  match.minute += dt / MATCH.secondsPerMinute;
  match.crowdHeat = Math.max(0.3, match.crowdHeat - dt * 0.08);
  for (const piece of match.confetti) { piece.x += piece.vx * dt; piece.y += piece.vy * dt; piece.spin += dt * 5; }
  match.confetti = match.confetti.filter((piece) => piece.y < 760);
  if (match.minute >= MATCH.minutes && match.state !== "fulltime") {
    match.state = "fulltime"; match.banner = "FULL TIME";
    match.bannerSub = TEAMS[0].code + " " + match.score[0] + " - " + match.score[1] + " " + TEAMS[1].code;
    match.crowdHeat = 1;
    return;
  }
  if (match.state === "goal") {
    match.stateTimer -= dt;
    if (match.stateTimer <= 0) resetKickoff(match, match.score[0] > match.score[1] ? 1 : 0);
    return;
  }
  if (match.state === "fulltime") return;
  const owner = match.ball.owner;
  const ownerTeam = owner ? owner.team : match.ball.lastTouch;
  match.stats.possession[ownerTeam] += dt * 0.35;
  const total = match.stats.possession[0] + match.stats.possession[1];
  match.possessionPct = [Math.round(match.stats.possession[0] / total * 100), 0];
  match.possessionPct[1] = 100 - match.possessionPct[0];
  const pressers = runPressingFormation(match.players, match.ball, ownerTeam);
  for (const player of match.players) {
    if (player === match.controlled && input && input.active) continue;
    let target = formationTarget(player, match.ball, player.team === ownerTeam);
    let speed = 5.4;
    if (pressers.includes(player)) { target = { x: match.ball.x, y: match.ball.y }; speed = 8.6; }
    if (player === match.intendedReceiver && !owner) { target = { x: match.ball.x, y: match.ball.y }; speed = 8.2; }
    if (owner && player === owner) {
      const dir = player.team === 0 ? 1 : -1;
      target = { x: player.x + dir * 18, y: 34 + Math.sin(match.minute * 2 + player.index) * 13 };
      speed = 7.4;
    }
    movePlayerToward(player, target, speed, dt);
  }
  if (input && input.active) {
    const player = match.controlled;
    const speed = input.sprint ? 10.5 : 7.2;
    player.x = clamp(player.x + input.x * speed * dt, 1, 104);
    player.y = clamp(player.y + input.y * speed * dt, 1, 67);
    player.phase += dt * 9;
    player.stamina = clamp(player.stamina - dt * (input.sprint ? 4 : 0.6), 15, 100);
  }
  if (owner) {
    owner.hasBallTicks += dt;
    const goalDist = owner.team === 0 ? 105 - owner.x : owner.x;
    const pressed = pressers.some((p) => distance(p, owner) < 3.2);
    if (owner !== match.controlled || !input || !input.active) {
      if (goalDist < 24 && match.random() < dt * 0.75) shootBall(match, owner, 0.55 + match.random() * 0.4);
      else if ((pressed || owner.hasBallTicks > 2.4) && match.random() < dt * 1.5) { passBall(match, owner, match.random() > 0.72); owner.hasBallTicks = 0; }
    }
    if (pressed && match.random() < dt * 0.22) {
      const tackler = pressers[0];
      match.ball.owner = tackler; match.ball.lastTouch = tackler.team;
      match.message = "Press wins it back high up the pitch";
      match.stats.fouls[tackler.team] += match.random() > 0.8 ? 1 : 0;
    }
  } else {
    const receiver = nearestPlayer(match, match.ball);
    if (receiver && distance(receiver, match.ball) < 1.7 && match.ball.z < 1.6 && ballSpeed(match.ball) < 34) {
      match.ball.owner = receiver; match.ball.lastTouch = receiver.team; receiver.hasBallTicks = 0;
      if (receiver.team === 0) match.controlled = receiver;
    }
  }
  const outcome = stepBallPhysics(match.ball, dt);
  if (outcome === "goal-right") awardGoal(match, 0);
  else if (outcome === "goal-left") awardGoal(match, 1);
  else if (outcome) resolveSetPiece(match, outcome);
}
