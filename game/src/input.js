// Sunny Plot — mouse and keyboard input. One job: turn pointer and key
// events into game actions, and keep the hover plot + mouse position
// the renderer needs. It calls into state.js, never draws.
import { TOOLS, actOnPlot } from './state.js';
import { plotAtPoint } from './render.js';
import { sfx } from './audio.js';
import { CROPS } from './config.js';

export function bindInput(canvas, state, hooks) {
  const mouse = { x: -100, y: -100, down: false };
  let hover = null;

  function updateHover(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
    hover = plotAtPoint(canvas, mouse.x, mouse.y);
  }

  canvas.addEventListener('pointermove', (e) => { updateHover(e); hooks.onHover(hover); });
  canvas.addEventListener('pointerleave', () => { hover = null; hooks.onHover(null); });
  canvas.addEventListener('pointerdown', (e) => {
    mouse.down = true;
    updateHover(e);
    if (hover === null) return;
    const before = JSON.stringify(state.plots[hover]);
    const action = actOnPlot(state, hover);
    if (action === 'plant') sfx.plant();
    else if (action === 'water') sfx.water();
    else if (action === 'harvest') sfx.harvest();
    else if (action === 'clear') sfx.plant();
    else if (JSON.stringify(state.plots[hover]) === before) sfx.error();
    hooks.onAction(action);
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '6') {
      const crop = CROPS[Number(k) - 1];
      if (crop) { state.seed = crop.id; state.tool = TOOLS.HAND; hooks.onSelect(); }
    } else if (k === 'q') { state.tool = TOOLS.CAN; hooks.onSelect(); }
    else if (k === 'e') { state.tool = TOOLS.HAND; hooks.onSelect(); }
    else if (k === 'r') { state.tool = TOOLS.SHOVEL; hooks.onSelect(); }
    else if (k === ' ') { e.preventDefault(); hooks.onEndDay(); }
    else if (k === 's') { hooks.onSell(); }
    else if (k === 'm') { hooks.onMute(); }
  });

  return {
    mouse,
    get hover() { return hover; },
  };
}
