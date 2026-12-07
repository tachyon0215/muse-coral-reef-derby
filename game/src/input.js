// Input: keyboard (WASD/arrows, Space pass, X shoot, Q switch, Shift
// sprint, R restart, Enter start) plus mouse steering and click-to-shoot.
export function createInput(canvas, hooks) {
  const input = {
    left: false, right: false, up: false, down: false,
    sprint: false, shoot: false, pass: false, switchPlayer: false,
    pointer: { x: 0, y: 0, down: false },
  };
  const keys = {
    ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
    ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  };
  window.addEventListener('keydown', (e) => {
    if (keys[e.code]) { input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = true;
    if (e.code === 'Space') { input.pass = true; hooks.onAction(); e.preventDefault(); }
    if (e.code === 'KeyX') { input.shoot = true; hooks.onAction(); }
    if (e.code === 'KeyQ') input.switchPlayer = true;
    if (e.code === 'Enter') hooks.onAction();
    if (e.code === 'KeyR') hooks.onRestart();
  });
  window.addEventListener('keyup', (e) => {
    if (keys[e.code]) input[keys[e.code]] = false;
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') input.sprint = false;
    if (e.code === 'Space') input.pass = false;
    if (e.code === 'KeyX') input.shoot = false;
  });
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * canvas.width, y: ((e.clientY - r.top) / r.height) * canvas.height };
  }
  canvas.addEventListener('pointermove', (e) => { const p = toGame(e); input.pointer.x = p.x; input.pointer.y = p.y; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e); input.pointer.x = p.x; input.pointer.y = p.y; input.pointer.down = true;
    input.shoot = true; hooks.onAction();
  });
  window.addEventListener('pointerup', () => { input.pointer.down = false; input.shoot = false; });
  return input;
}
