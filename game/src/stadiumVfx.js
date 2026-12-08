// Stands, reacting crowd, LED boards, floodlights and confetti.
import { crowdDots } from "./pitchRenderer.js";
const TOP_CROWD = crowdDots(41, 520);
const BOTTOM_CROWD = crowdDots(97, 520);
function drawCrowdBand(ctx, dots, yBase, height, heat, time) {
  ctx.fillStyle = "#24143d"; ctx.fillRect(0, yBase, 1280, height);
  for (const dot of dots) {
    const bounce = heat > 0.95 ? Math.abs(Math.sin(time * 7 + dot.phase)) * 5 : Math.sin(time * 2 + dot.phase) * 1.2;
    const x = dot.x * 1280, y = yBase + 8 + dot.y * (height - 14) - bounce;
    ctx.fillStyle = "hsl(" + dot.hue + " 45% 58%)";
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    if (heat > 0.95) {
      ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 5, y - 8); ctx.moveTo(x, y); ctx.lineTo(x + 5, y - 8); ctx.stroke();
    }
  }
}
export function renderCrowdReaction(ctx, match, time) {
  drawCrowdBand(ctx, TOP_CROWD, 0, 62, match.crowdHeat, time);
  drawCrowdBand(ctx, BOTTOM_CROWD, 658, 62, match.crowdHeat, time + 2);
  for (const towerX of [42, 1238]) {
    ctx.fillStyle = "#1b2432"; ctx.fillRect(towerX - 5, 42, 10, 76);
    const glow = ctx.createRadialGradient(towerX, 42, 2, towerX, 42, 95);
    glow.addColorStop(0, "rgba(255,246,190,0.95)"); glow.addColorStop(1, "rgba(255,246,190,0)");
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(towerX, 42, 95, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff7cc";
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 4; c += 1) ctx.fillRect(towerX - 22 + c * 12, 24 + r * 12, 8, 8);
  }
}
export function drawLedBoards(ctx, match) {
  const goal = match.state === "goal";
  ctx.fillStyle = goal ? "#d62828" : "#101d4d"; ctx.fillRect(0, 62, 1280, 34);
  ctx.fillStyle = goal ? "#ffd23f" : "#2ee6d6"; ctx.fillRect(0, 626, 1280, 32);
  ctx.font = "900 24px Arial"; ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(goal ? "GOOOAL!  GOOOAL!  GOOOAL!" : "SOL Y SOMBRA  •  ESTADIO DEL OCASO  •  11 v 11", 640, 88);
  ctx.fillStyle = "#101d4d"; ctx.font = "900 21px Arial";
  ctx.fillText("PASS  •  PRESS  •  RISING SHOT  •  STAMINA  •  CROWD ROARS", 640, 649);
}
export function drawConfetti(ctx, match) {
  for (const piece of match.confetti) {
    ctx.save(); ctx.translate(piece.x, piece.y); ctx.rotate(piece.spin);
    ctx.fillStyle = "hsl(" + piece.hue + " 90% 62%)"; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
  }
}
export function drawPassLanes(ctx, match, pitchToScreen) {
  const owner = match.ball.owner;
  if (!owner) return;
  ctx.save(); ctx.setLineDash([8, 7]); ctx.lineWidth = 3;
  for (const mate of match.players.filter((p) => p.team === owner.team && p !== owner).slice(0, 5)) {
    const a = pitchToScreen(owner.x, owner.y), b = pitchToScreen(mate.x, mate.y);
    ctx.strokeStyle = "rgba(255,255,255,0.55)";
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.restore();
}
