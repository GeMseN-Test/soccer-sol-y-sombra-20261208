// Golden-hour pitch, marked areas, goals, nets and chunky readable players.
import { PITCH, VIEW, TEAMS, pitchToScreen, seededRandom } from "./config.js";
function line(ctx, a, b) { ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
function rectPitch(ctx, x, y, w, h) {
  const a = pitchToScreen(x, y), b = pitchToScreen(x + w, y + h);
  ctx.strokeRect(a.x, a.y, b.x - a.x, b.y - a.y);
}
export function drawPitch(ctx, match) {
  const sky = ctx.createLinearGradient(0, 0, 1280, 720);
  sky.addColorStop(0, "#2b1b4d"); sky.addColorStop(0.45, "#7a2d4e"); sky.addColorStop(1, "#f2a541");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, 1280, 720);
  // Mowed stripes.
  for (let i = 0; i < 14; i += 1) {
    const a = pitchToScreen(i * 7.5, 0), b = pitchToScreen((i + 1) * 7.5, 68);
    ctx.fillStyle = i % 2 ? "#1d8a4c" : "#25a85a";
    ctx.fillRect(a.x, VIEW.top - 14, b.x - a.x + 1, VIEW.bottom - VIEW.top + 28);
  }
  // Sol y sombra: warm sun one side, indigo stadium shadow the other.
  const sun = ctx.createLinearGradient(VIEW.left, 0, VIEW.right, 0);
  sun.addColorStop(0, "rgba(255,176,66,0.34)"); sun.addColorStop(0.52, "rgba(255,220,150,0.05)");
  sun.addColorStop(0.62, "rgba(18,24,92,0.34)"); sun.addColorStop(1, "rgba(10,16,70,0.46)");
  ctx.fillStyle = sun; ctx.fillRect(VIEW.left, VIEW.top - 14, VIEW.right - VIEW.left, VIEW.bottom - VIEW.top + 28);
  ctx.strokeStyle = "rgba(255,255,255,0.94)"; ctx.lineWidth = 3;
  rectPitch(ctx, 0, 0, 105, 68);
  line(ctx, pitchToScreen(52.5, 0), pitchToScreen(52.5, 68));
  const centre = pitchToScreen(52.5, 34);
  ctx.beginPath(); ctx.ellipse(centre.x, centre.y, 86, 68, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(centre.x, centre.y, 4, 0, Math.PI * 2); ctx.fill();
  rectPitch(ctx, 0, 13.85, 16.5, 40.3); rectPitch(ctx, 88.5, 13.85, 16.5, 40.3);
  rectPitch(ctx, 0, 24.85, 5.5, 18.3); rectPitch(ctx, 99.5, 24.85, 5.5, 18.3);
  for (const spotX of [11, 94]) {
    const spot = pitchToScreen(spotX, 34);
    ctx.beginPath(); ctx.arc(spot.x, spot.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(spot.x, spot.y, 74, 58, 0, spotX < 52 ? -0.95 : Math.PI - 0.95, spotX < 52 ? 0.95 : Math.PI + 0.95); ctx.stroke();
  }
  for (const [cx, cy] of [[0, 0], [105, 0], [0, 68], [105, 68]]) {
    const corner = pitchToScreen(cx, cy);
    ctx.beginPath(); ctx.arc(corner.x, corner.y, 13, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#ffd23f"; ctx.fillRect(corner.x - 2, corner.y - 20, 4, 20);
    ctx.beginPath(); ctx.moveTo(corner.x + 2, corner.y - 20); ctx.lineTo(corner.x + 17, corner.y - 15); ctx.lineTo(corner.x + 2, corner.y - 10); ctx.fill();
  }
  drawGoal(ctx, 0, match); drawGoal(ctx, 1, match);
}
export function drawGoal(ctx, side, match) {
  const x = side === 0 ? VIEW.left : VIEW.right;
  const dir = side === 0 ? -1 : 1;
  const top = pitchToScreen(side === 0 ? 0 : 105, 34 - PITCH.goalWidth / 2);
  const bottom = pitchToScreen(side === 0 ? 0 : 105, 34 + PITCH.goalWidth / 2);
  const ripple = match.state === "goal" ? Math.sin(match.minute * 40) * 5 : 0;
  ctx.fillStyle = "rgba(255,255,255,0.20)";
  ctx.fillRect(Math.min(x, x + dir * 34), top.y, 34, bottom.y - top.y);
  ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 1;
  for (let i = 0; i <= 6; i += 1) {
    const y = top.y + (bottom.y - top.y) * i / 6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dir * (34 + ripple), y); ctx.stroke();
  }
  for (let i = 0; i <= 4; i += 1) {
    ctx.beginPath(); ctx.moveTo(x + dir * i * 8.5, top.y); ctx.lineTo(x + dir * i * 8.5, bottom.y); ctx.stroke();
  }
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x, top.y); ctx.lineTo(x, bottom.y); ctx.stroke();
}
export function drawPlayer(ctx, player, match) {
  const pos = pitchToScreen(player.x, player.y);
  const team = TEAMS[player.team];
  const shirt = player.role === "GK" ? team.keeper : team.shirt;
  const run = Math.sin(player.phase) * 5;
  const lift = player.celebrate > 0 ? Math.abs(Math.sin(player.phase * 2)) * 8 : 0;
  const diveShift = player.dive ? player.dive * 16 : 0;
  ctx.fillStyle = "rgba(0,0,0,0.34)";
  ctx.beginPath(); ctx.ellipse(pos.x + 5, pos.y + 17, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (player === match.controlled) {
    ctx.strokeStyle = "#ffe600"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(pos.x, pos.y + 16, 21, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(pos.x, pos.y + 16, 24, Math.PI, Math.PI + Math.PI * player.stamina / 100); ctx.stroke();
  }
  ctx.save(); ctx.translate(pos.x, pos.y - lift); ctx.rotate(player.dive ? player.dive * 0.85 : 0);
  ctx.translate(0, diveShift * 0.25);
  ctx.strokeStyle = "#17202a"; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-4, 7); ctx.lineTo(-7 + run, 18); ctx.moveTo(4, 7); ctx.lineTo(7 - run, 18); ctx.stroke();
  ctx.strokeStyle = team.socks; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-7 + run, 15); ctx.lineTo(-7 + run, 19); ctx.moveTo(7 - run, 15); ctx.lineTo(7 - run, 19); ctx.stroke();
  ctx.fillStyle = team.shorts; ctx.fillRect(-10, 2, 20, 10);
  ctx.fillStyle = shirt;
  ctx.beginPath(); ctx.roundRect(-13, -17, 26, 22, 7); ctx.fill();
  ctx.strokeStyle = "rgba(10,10,20,0.85)"; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = player.role === "GK" ? "#17202a" : team.stripe;
  ctx.fillRect(-13, -8, 26, 6);
  ctx.strokeStyle = player.skin; ctx.lineWidth = 6;
  const armLift = player.celebrate > 0 || player.dive ? -15 : 4;
  ctx.beginPath(); ctx.moveTo(-12, -12); ctx.lineTo(-19, armLift - run * 0.4);
  ctx.moveTo(12, -12); ctx.lineTo(19, armLift + run * 0.4); ctx.stroke();
  ctx.fillStyle = player.skin; ctx.beginPath(); ctx.arc(0, -24, 8.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = player.hair; ctx.beginPath(); ctx.arc(0, -27, 8.5, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = team.ink; ctx.font = "900 13px Arial"; ctx.textAlign = "center";
  ctx.fillText(String(player.number), 0, 2);
  ctx.restore();
}
export function drawBall(ctx, ball) {
  ball.trail.forEach((point, index) => {
    const pos = pitchToScreen(point.x, point.y);
    ctx.fillStyle = "rgba(255,230,0," + (0.34 - index * 0.014) + ")";
    ctx.beginPath(); ctx.arc(pos.x, pos.y - point.z * 9, Math.max(2, 8 - index * 0.28), 0, Math.PI * 2); ctx.fill();
  });
  const pos = pitchToScreen(ball.x, ball.y);
  ctx.fillStyle = "rgba(0,0,0,0.42)";
  ctx.beginPath(); ctx.ellipse(pos.x + ball.z * 5, pos.y + 9, 11 + ball.z, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  const by = pos.y - ball.z * 10;
  ctx.fillStyle = "#ffffff"; ctx.strokeStyle = "#111827"; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(pos.x, by, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#111827";
  for (let i = 0; i < 5; i += 1) {
    const angle = ball.spin + i * Math.PI * 2 / 5;
    ctx.beginPath(); ctx.arc(pos.x + Math.cos(angle) * 6, by + Math.sin(angle) * 6, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(pos.x, by, 3.2, 0, Math.PI * 2); ctx.fill();
}
export function crowdDots(seed, count) {
  const random = seededRandom(seed); const dots = [];
  for (let i = 0; i < count; i += 1) dots.push({ x: random(), y: random(), hue: Math.floor(random() * 360), phase: random() * 6 });
  return dots;
}
