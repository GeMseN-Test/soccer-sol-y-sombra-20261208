// Ball travel, rising shots, bounces and goal-line detection.
import { PITCH, clamp } from "./config.js";
export function createBall() {
  return { x: 52.5, y: 34, z: 0, vx: 0, vy: 0, vz: 0, owner: null, trail: [], spin: 0, lastTouch: 0 };
}
export function kickBall(ball, targetX, targetY, speed, lift, ownerTeam) {
  const dx = targetX - ball.x, dy = targetY - ball.y;
  const length = Math.max(1, Math.hypot(dx, dy));
  ball.vx = (dx / length) * speed;
  ball.vy = (dy / length) * speed;
  ball.vz = lift;
  ball.owner = null;
  ball.lastTouch = ownerTeam;
  ball.spin += speed * 0.35;
}
export function computeRisingShotArc(power) {
  return { speed: 24 + power * 22, lift: 2.2 + power * 5.4 };
}
export function stepBallPhysics(ball, dt) {
  ball.trail.unshift({ x: ball.x, y: ball.y, z: ball.z });
  if (ball.trail.length > 22) ball.trail.pop();
  if (ball.owner) {
    const dir = ball.owner.team === 0 ? 1 : -1;
    ball.x = ball.owner.x + dir * 1.15;
    ball.y = ball.owner.y + 0.55;
    ball.z = 0; ball.vx = 0; ball.vy = 0; ball.vz = 0;
    return null;
  }
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z = Math.max(0, ball.z + ball.vz * dt);
  ball.vz -= 17 * dt;
  if (ball.z === 0 && ball.vz < -2) ball.vz = -ball.vz * 0.42;
  const friction = ball.z > 0.15 ? 0.995 : 0.982;
  ball.vx *= Math.pow(friction, dt * 60);
  ball.vy *= Math.pow(friction, dt * 60);
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt;
  const inGoalMouth = Math.abs(ball.y - 34) < PITCH.goalWidth / 2 && ball.z < 3.4;
  if (ball.x >= PITCH.length && inGoalMouth) return "goal-right";
  if (ball.x <= 0 && inGoalMouth) return "goal-left";
  if (ball.y < 0 || ball.y > PITCH.width) return "throw-in";
  if (ball.x < 0 || ball.x > PITCH.length) return "out";
  ball.x = clamp(ball.x, -3, PITCH.length + 3);
  ball.y = clamp(ball.y, -3, PITCH.width + 3);
  return null;
}
export function ballSpeed(ball) { return Math.hypot(ball.vx, ball.vy); }
