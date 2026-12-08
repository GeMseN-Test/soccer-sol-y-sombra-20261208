// SOL Y SOMBRA — boot, 11v11 game loop and broadcast render order.
import { pitchToScreen } from "./config.js";
import { createMatch, stepMatch, passBall, shootBall, nearestPlayer } from "./matchEngine.js";
import { drawPitch, drawPlayer, drawBall } from "./pitchRenderer.js";
import { renderCrowdReaction, drawLedBoards, drawConfetti, drawPassLanes } from "./stadiumVfx.js";
import { drawScoreboard, drawRadar, drawPowerAndStamina, drawBanner, drawFullTimeStats, drawControls } from "./hudOverlay.js";
import { createInput, stepCharge } from "./inputControls.js";
import { createCrowdAudio } from "./audioCrowd.js";
import { setupScene } from "./shots.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let match = createMatch();
const audio = createCrowdAudio();
const params = new URLSearchParams(location.search);
const scene = params.get("scene");
if (scene) setupScene(match, scene);
function controlledHasBall() { return match.ball.owner === match.controlled; }
const input = createInput(canvas, {
  pass(through) { if (controlledHasBall()) { passBall(match, match.controlled, through); audio.kick(); } },
  shoot(power) { if (controlledHasBall()) { shootBall(match, match.controlled, power); audio.kick(); } },
  press() {
    match.controlled = nearestPlayer(match, match.ball, 0);
    match.message = "Pressing: nearest Solis hunter closes down";
  },
  rematch() { match = createMatch(Date.now() % 100000); audio.whistle(); },
  mouse(nx, ny) {
    if (!controlledHasBall()) return;
    if (nx > 0.78) shootBall(match, match.controlled, 0.78);
    else passBall(match, match.controlled, ny < 0.35);
    audio.kick();
  },
});
let last = performance.now();
let lastScore = match.score[0] + match.score[1];
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  match.shotPower = stepCharge(input, dt) || match.shotPower * 0.96;
  if (!scene) stepMatch(match, dt, input);
  const totalScore = match.score[0] + match.score[1];
  if (totalScore !== lastScore) { audio.roar(); lastScore = totalScore; }
  drawPitch(ctx, match);
  renderCrowdReaction(ctx, match, now / 1000);
  drawLedBoards(ctx, match);
  if (scene === "tactical" || match.ball.owner) drawPassLanes(ctx, match, pitchToScreen);
  const sorted = [...match.players].sort((a, b) => a.y - b.y);
  for (const player of sorted) drawPlayer(ctx, player, match);
  drawBall(ctx, match.ball);
  drawScoreboard(ctx, match);
  drawRadar(ctx, match);
  drawPowerAndStamina(ctx, match);
  drawControls(ctx);
  drawConfetti(ctx, match);
  if (match.state === "fulltime") drawFullTimeStats(ctx, match);
  else drawBanner(ctx, match);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
