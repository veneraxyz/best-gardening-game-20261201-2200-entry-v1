// input.js — mouse + keyboard wiring: translates pointer position into bed
// coordinates and keys into tool / seed / day actions.
import { COLS, ROWS } from './garden.js';
import { bedRect } from './render.js';
import { CROPS } from './crops.js';

export function bedFromPoint(x, y) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = bedRect(col, row);
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return { col, row };
    }
  }
  return null;
}

export function attachInput(canvas, handlers) {
  const pos = (ev) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (canvas.width / rect.width),
      y: (ev.clientY - rect.top) * (canvas.height / rect.height),
    };
  };
  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    handlers.onHover(bedFromPoint(p.x, p.y));
  });
  canvas.addEventListener('mouseleave', () => handlers.onHover(null));
  canvas.addEventListener('click', (ev) => {
    const p = pos(ev);
    const bed = bedFromPoint(p.x, p.y);
    if (bed) handlers.onBedClick(bed.col, bed.row);
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === '1') handlers.onTool('plant');
    else if (k === '2') handlers.onTool('water');
    else if (k === '3') handlers.onTool('harvest');
    else if (k === 'n' || k === ' ') { ev.preventDefault(); handlers.onEndDay(); }
    else if (k === 'b') handlers.onBuySelected();
    else {
      const idx = ['q', 'w', 'e', 'r', 't', 'y'].indexOf(k);
      if (idx >= 0 && CROPS[idx]) handlers.onSeed(CROPS[idx].id);
    }
  });
}
