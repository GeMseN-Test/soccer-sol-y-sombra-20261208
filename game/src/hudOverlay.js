// Broadcast scorebug, clock, radar, stamina, power and full-time stats.
import { TEAMS, formatClock, pitchToScreen } from "./config.js";
export function drawScoreboard(ctx, match) {
  ctx.fillStyle = "rgba(8,12,34,0.92)";
  ctx.beginPath(); ctx.roundRect(24, 104, 330, 58, 12); ctx.fill();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = "left"; ctx.fillStyle = "#fff3d6"; ctx.font = "900 30px Arial";
  ctx.fillText(TEAMS[0].code + " " + match.score[0] + " - " + match.score[1] + " " + TEAMS[1].code, 40, 140);
  ctx.fillStyle = "#2ee6d6"; ctx.font = "900 26px Arial";
  ctx.fillText(formatClock(Math.min(90, match.minute)), 262, 140);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 13px Arial";
  ctx.fillText(match.minute < 45 ? "1ST HALF" : "2ND HALF", 40, 157);
  ctx.fillStyle = "rgba(8,12,34,0.82)";
  ctx.beginPath(); ctx.roundRect(880, 104, 376, 40, 11); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "800 17px Arial"; ctx.textAlign = "center";
  ctx.fillText(match.message, 1068, 130);
}
export function drawRadar(ctx, match) {
  const x = 1052, y = 516, w = 204, h = 96;
  ctx.fillStyle = "rgba(7,40,24,0.88)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 2; ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h - 8); ctx.stroke();
  for (const player of match.players) {
    ctx.fillStyle = player.team === 0 ? "#ffd23f" : "#2ee6d6";
    ctx.beginPath(); ctx.arc(x + 8 + player.x / 105 * (w - 16), y + 8 + player.y / 68 * (h - 16), 4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(x + 8 + match.ball.x / 105 * (w - 16), y + 8 + match.ball.y / 68 * (h - 16), 4.5, 0, Math.PI * 2); ctx.fill();
  ctx.font = "900 14px Arial"; ctx.textAlign = "left"; ctx.fillText("TACTICAL RADAR 11v11", x + 10, y - 8);
}
export function drawPowerAndStamina(ctx, match) {
  const player = match.controlled;
  const pos = pitchToScreen(player.x, player.y);
  ctx.fillStyle = "rgba(0,0,0,0.62)"; ctx.beginPath(); ctx.roundRect(pos.x - 42, pos.y + 28, 84, 22, 8); ctx.fill();
  ctx.fillStyle = "#00e5ff"; ctx.fillRect(pos.x - 37, pos.y + 33, 74 * player.stamina / 100, 5);
  ctx.fillStyle = "#ffe600"; ctx.fillRect(pos.x - 37, pos.y + 41, 74 * Math.max(0.12, match.shotPower), 5);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 11px Arial"; ctx.textAlign = "center";
  ctx.fillText("STAMINA / SHOT", pos.x, pos.y + 64);
}
export function drawBanner(ctx, match) {
  if (!match.banner) return;
  ctx.fillStyle = "rgba(8,8,28,0.58)"; ctx.fillRect(0, 238, 1280, 190);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd23f"; ctx.font = "900 104px Arial";
  ctx.strokeStyle = "#7a1020"; ctx.lineWidth = 10;
  ctx.strokeText(match.banner, 640, 342); ctx.fillText(match.banner, 640, 342);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 38px Arial"; ctx.fillText(match.bannerSub, 640, 398);
}
export function drawFullTimeStats(ctx, match) {
  ctx.fillStyle = "rgba(8,10,34,0.78)"; ctx.fillRect(0, 96, 1280, 530);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd23f"; ctx.font = "900 72px Arial";
  ctx.fillText("FULL TIME", 640, 190);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 54px Arial";
  ctx.fillText(TEAMS[0].name + "  " + match.score[0] + " - " + match.score[1] + "  " + TEAMS[1].name, 640, 258);
  // Trophy.
  ctx.fillStyle = "#ffd23f";
  ctx.beginPath(); ctx.moveTo(600, 292); ctx.lineTo(680, 292); ctx.lineTo(668, 362); ctx.lineTo(612, 362); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffd23f"; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(594, 322, 28, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(686, 322, 28, -Math.PI * 0.5, Math.PI * 0.5); ctx.stroke();
  ctx.fillRect(632, 362, 16, 34); ctx.fillRect(598, 396, 84, 14);
  const rows = [
    ["Possession", (match.possessionPct ? match.possessionPct[0] : 54) + "%", (match.possessionPct ? match.possessionPct[1] : 46) + "%"],
    ["Shots", match.stats.shots[0], match.stats.shots[1]],
    ["Passes", match.stats.passes[0], match.stats.passes[1]],
    ["Corners", match.stats.corners[0], match.stats.corners[1]],
    ["Fouls", match.stats.fouls[0], match.stats.fouls[1]],
  ];
  ctx.font = "800 27px Arial";
  rows.forEach((row, index) => {
    const y = 452 + index * 36;
    ctx.textAlign = "right"; ctx.fillStyle = "#ffd23f"; ctx.fillText(String(row[1]), 520, y);
    ctx.textAlign = "center"; ctx.fillStyle = "#ffffff"; ctx.fillText(row[0], 640, y);
    ctx.textAlign = "left"; ctx.fillStyle = "#2ee6d6"; ctx.fillText(String(row[2]), 760, y);
  });
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd23f"; ctx.font = "900 20px Arial";
  ctx.fillText("SOLIS LIFT THE OCASO CUP", 640, 612);
}
export function drawControls(ctx) {
  ctx.fillStyle = "rgba(8,12,34,0.78)"; ctx.beginPath(); ctx.roundRect(24, 566, 452, 46, 11); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "800 16px Arial"; ctx.textAlign = "left";
  ctx.fillText("WASD move • Shift sprint • J pass • K through-ball", 40, 586);
  ctx.fillText("Hold L rising shot • Space press/tackle • R rematch", 40, 606);
}
