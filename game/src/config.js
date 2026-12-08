// SOL Y SOMBRA — golden-hour 11v11 soccer. Shared constants and squads.
export const PITCH = { length: 105, width: 68, goalWidth: 14.6, boxDepth: 16.5, boxWidth: 40.3 };
export const VIEW = { width: 1280, height: 720, left: 92, top: 104, right: 1188, bottom: 612 };
export const MATCH = { minutes: 90, secondsPerMinute: 2.6, halfMinute: 45 };
export const TEAMS = [
  { code: "SOL", name: "Atletico Solis", shirt: "#fff3d6", stripe: "#d62828", shorts: "#d62828", socks: "#fff3d6", keeper: "#b6f09c", ink: "#7a1020" },
  { code: "VES", name: "Real Vespera", shirt: "#122a63", stripe: "#2ee6d6", shorts: "#0b1b42", socks: "#2ee6d6", keeper: "#ff8a1e", ink: "#dffcff" },
];
// 4-3-3 home spots in pitch metres, attacking right for team 0.
export const FORMATION_433 = [
  [4, 34], [16, 10], [13, 27], [13, 41], [16, 58],
  [30, 20], [27, 34], [30, 48], [45, 12], [48, 34], [45, 56],
];
export const ROLES = ["GK", "LB", "CB", "CB", "RB", "CM", "DM", "CM", "LW", "ST", "RW"];
export const SKIN = ["#8d5524", "#c68642", "#e0ac69", "#f1c27d", "#6b3f22", "#ffdbac"];
export const HAIR = ["#17120e", "#3a2415", "#6b4423", "#111111", "#8a5a2b", "#222222"];
export function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
export function distance(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
export function lerp(a, b, t) { return a + (b - a) * t; }
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
export function pitchToScreen(x, y) {
  const px = VIEW.left + (x / PITCH.length) * (VIEW.right - VIEW.left);
  const py = VIEW.top + (y / PITCH.width) * (VIEW.bottom - VIEW.top);
  return { x: px, y: py };
}
export function formatClock(minute) {
  const whole = Math.floor(minute);
  const seconds = Math.floor((minute - whole) * 60);
  return String(whole).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}
