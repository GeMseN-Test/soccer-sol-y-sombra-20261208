// Keyboard and mouse: move, sprint, pass, through-ball, charged shot.
export function createInput(canvas, handlers) {
  const keys = new Set();
  const input = { x: 0, y: 0, sprint: false, active: false, charging: false, charge: 0 };
  function refresh() {
    input.x = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    input.y = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) - (keys.has("w") || keys.has("arrowup") ? 1 : 0);
    input.sprint = keys.has("shift");
    input.active = input.x !== 0 || input.y !== 0;
  }
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    keys.add(key); refresh();
    if (key === "j") handlers.pass(false);
    if (key === "k") handlers.pass(true);
    if (key === "l" && !input.charging) { input.charging = true; input.charge = 0; }
    if (key === " ") { event.preventDefault(); handlers.press(); }
    if (key === "r") handlers.rematch();
  });
  window.addEventListener("keyup", (event) => {
    const key = event.key.toLowerCase();
    keys.delete(key); refresh();
    if (key === "l" && input.charging) { handlers.shoot(Math.min(1, 0.25 + input.charge)); input.charging = false; }
  });
  canvas.addEventListener("pointerdown", (event) => {
    const rect = canvas.getBoundingClientRect();
    handlers.mouse((event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  return input;
}
export function stepCharge(input, dt) {
  if (input.charging) input.charge = Math.min(0.85, input.charge + dt * 0.9);
  return input.charging ? Math.min(1, 0.25 + input.charge) : 0;
}
