// render.js — all Canvas 2D drawing: soil beds, crop art per stage, and the
// watering can the player carries. Plants are drawn from shapes only, so each
// crop is recognisable from seed to harvest.
import { COLS, ROWS, MAX_MOISTURE, bedAt } from './garden.js';
import { cropById, stageOf, STAGES } from './crops.js';
import { seasonOf, growthFactor } from './seasons.js';

export const BED = 104;
export const GAP = 12;
export const PAD = 16;
export const CANVAS_W = PAD * 2 + COLS * BED + (COLS - 1) * GAP;
export const CANVAS_H = PAD * 2 + ROWS * BED + (ROWS - 1) * GAP;

export function bedRect(col, row) {
  return { x: PAD + col * (BED + GAP), y: PAD + row * (BED + GAP), w: BED, h: BED };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, cx, cy, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = cx + Math.cos(a) * rad;
    const y = cy + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function leaves(ctx, cx, cy, s, color) {
  ctx.fillStyle = color;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(cx + dir * s * 0.55, cy - s * 0.3, s * 0.62, s * 0.3, dir * -0.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

// One crop, drawn by growth stage so a bed reads at a glance. Silhouettes
// are deliberately chunky: at contact-sheet size a stage must still read.
// A dry bed (moisture 0) wilts: the stem leans and the leaves go khaki and
// droop, so thirst is visible in the plant itself, not just the droplets.
function drawPlant(ctx, bed, cx, cy) {
  const crop = cropById(bed.cropId);
  const stage = stageOf(bed.progress);
  const dry = bed.moisture === 0;
  if (stage === 0) {
    ctx.fillStyle = '#e8d9a0';
    ctx.strokeStyle = 'rgba(90,60,20,0.55)'; ctx.lineWidth = 1;
    for (const [dx, dy] of [[-13, 4], [2, 12], [15, 0]]) {
      ctx.beginPath(); ctx.ellipse(cx + dx, cy + dy, 6.5, 4.4, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    return;
  }
  const grow = [0, 0.45, 0.75, 0.92, 1][stage];
  const lean = dry ? 6 : 0;
  ctx.strokeStyle = dry ? '#7d8f3e' : '#2e7d46';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy + 18); ctx.lineTo(cx + lean, cy + 18 - 34 * grow); ctx.stroke();
  leaves(ctx, cx + lean, cy + 14 - 28 * grow + (dry ? 5 : 0), 17 * grow + 4, dry ? '#a8a04c' : crop.leaf);
  if (stage < 3) return;
  const fy = cy + 8;
  const fr = stage === 4 ? 19 : 12;
  ctx.fillStyle = crop.fruit;
  if (crop.shape === 'cone') {
    ctx.beginPath(); ctx.moveTo(cx - fr * 0.7, fy - 4); ctx.lineTo(cx + fr * 0.7, fy - 4); ctx.lineTo(cx, fy + fr * 1.3); ctx.closePath(); ctx.fill();
  } else if (crop.shape === 'vine') {
    for (const [dx, dy] of [[-11, 2], [10, 5], [0, -8]]) { ctx.beginPath(); ctx.arc(cx + dx, fy + dy, fr * 0.62, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop.shape === 'gourd') {
    ctx.beginPath(); ctx.ellipse(cx, fy + 4, fr * 1.25, fr * 0.95, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(120,50,0,0.35)'; ctx.lineWidth = 2;
    for (const off of [-10, 0, 10]) { ctx.beginPath(); ctx.ellipse(cx + off, fy + 4, 4, fr * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); }
  } else if (crop.shape === 'melon') {
    ctx.beginPath(); ctx.ellipse(cx, fy + 2, fr * 1.2, fr * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(20,90,50,0.5)';
    for (const off of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(cx + off, fy - fr * 0.6); ctx.lineTo(cx + off, fy + fr * 0.7); ctx.stroke(); }
  } else if (crop.shape === 'star') {
    star(ctx, cx, fy, fr); ctx.fill();
  } else {
    ctx.beginPath(); ctx.arc(cx, fy, fr * 0.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.arc(cx - 4, fy - 4, fr * 0.28, 0, Math.PI * 2); ctx.fill();
  }
  if (stage === 4) {
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, fy, fr + 8, 0, Math.PI * 2); ctx.stroke();
  }
}

// The watering can, carried in hand: teal body, long spout, handle.
export function drawWateringCan(ctx, x, y, s, pouring) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (pouring) ctx.rotate(-0.5);
  ctx.fillStyle = '#1f9e9a';
  roundRect(ctx, -16, -8, 32, 22, 5); ctx.fill();
  ctx.fillStyle = '#157a76';
  roundRect(ctx, -16, -13, 32, 7, 3); ctx.fill();
  ctx.strokeStyle = '#157a76'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(-30, 10); ctx.stroke();
  ctx.fillStyle = '#1f9e9a';
  ctx.beginPath(); ctx.arc(-33, 12, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#157a76'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(4, -16, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  ctx.restore();
  if (pouring) {
    ctx.fillStyle = '#57b6f0';
    for (const [dx, dy] of [[-38, 26], [-30, 36], [-44, 38], [-34, 48]]) {
      ctx.beginPath(); ctx.ellipse(x + dx * s, y + dy * s, 3, 5, 0.3, 0, Math.PI * 2); ctx.fill();
    }
  }
}

export function drawGarden(ctx, state) {
  ctx.fillStyle = '#8a5a33';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#79a84b';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const bed = bedAt(state.garden, col, row);
      const r = bedRect(col, row);
      // Soil shouts its moisture: cracked pale dust at 0 drops, dark glossy
      // earth at 3 — the watering consequence reads across the whole bed,
      // not just in the droplet icons.
      const soil = ['#c7a668', '#966f3e', '#7a5527', '#54381a'][bed.moisture];
      ctx.fillStyle = '#6d4a26';
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10); ctx.fill();
      ctx.fillStyle = soil;
      roundRect(ctx, r.x, r.y, r.w, r.h, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(60,35,10,0.5)'; ctx.lineWidth = 2;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + i * 24); ctx.lineTo(r.x + r.w - 8, r.y + i * 24); ctx.stroke();
      }
      if (bed.moisture === 0) {
        // Cracked earth: jagged dark fissures over the dry soil.
        ctx.strokeStyle = 'rgba(70,45,15,0.8)'; ctx.lineWidth = 1.8;
        for (const [sx, sy, flip] of [[16, 30, 1], [58, 62, -1], [30, 78, 1]]) {
          ctx.beginPath();
          ctx.moveTo(r.x + sx, r.y + sy);
          ctx.lineTo(r.x + sx + 7 * flip, r.y + sy + 7);
          ctx.lineTo(r.x + sx + 3 * flip, r.y + sy + 13);
          ctx.lineTo(r.x + sx + 10 * flip, r.y + sy + 19);
          ctx.stroke();
        }
      }
      if (bed.moisture === 3) {
        // Soaked sheen: pale puddle glints low on the bed.
        ctx.fillStyle = 'rgba(140,200,255,0.35)';
        ctx.beginPath(); ctx.ellipse(r.x + 26, r.y + r.h - 26, 13, 4, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(r.x + r.w - 24, r.y + 34, 10, 3.4, 0.2, 0, Math.PI * 2); ctx.fill();
      }
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2 - 4;
      if (bed.cropId !== null) {
        const crop = cropById(bed.cropId);
        const stage = stageOf(bed.progress);
        const ready = stage === 4;
        const favoured = seasonOf(state.day).favours.includes(bed.cropId);
        drawPlant(ctx, bed, cx, cy);
        // Growth bar: thicker, gold when ready.
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        roundRect(ctx, r.x + 10, r.y + r.h - 15, r.w - 20, 8, 4); ctx.fill();
        ctx.fillStyle = ready ? '#ffd94d' : '#9fe870';
        roundRect(ctx, r.x + 10, r.y + r.h - 15, (r.w - 20) * bed.progress, 8, 4); ctx.fill();
        // Stage pill, top-left (drops own the top-right): dark with white
        // text; READY is gold. A season-favoured crop gets a gold rim on
        // its pill plus a gold star disc at bottom-right, so the season
        // bet reads on the bed itself.
        const label = ready ? '★ READY' : STAGES[stage].toUpperCase();
        ctx.font = 'bold 11px system-ui, sans-serif';
        const pillW = ctx.measureText(label).width + 14;
        ctx.fillStyle = ready ? '#ffd94d' : 'rgba(18,28,8,0.78)';
        roundRect(ctx, r.x + 5, r.y + 4, pillW, 16, 8); ctx.fill();
        if (favoured && !ready) { ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 2; roundRect(ctx, r.x + 5, r.y + 4, pillW, 16, 8); ctx.stroke(); }
        ctx.fillStyle = ready ? '#4a3200' : '#ffffff';
        ctx.textAlign = 'left';
        ctx.fillText(label, r.x + 12, r.y + 16);
        if (favoured) {
          ctx.fillStyle = '#ffd94d';
          ctx.beginPath(); ctx.arc(r.x + r.w - 12, r.y + r.h - 26, 7.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#a8740a'; ctx.lineWidth = 1.5; ctx.stroke();
          ctx.fillStyle = '#7a5200';
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★', r.x + r.w - 12, r.y + r.h - 22.5);
        }
        // Days-to-ready pill, bottom-left: the planning cue. Counts real
        // nights at today's season rate and this bed's water rate, so a
        // dry bed visibly costs days. Dry beds get a red DRY tag instead.
        if (!ready) {
          const rate = (growthFactor(crop, state.day) * (bed.moisture > 0 ? 1 : 0.25)) / crop.days;
          const daysLeft = Math.max(1, Math.ceil((1 - bed.progress) / rate - 1e-9));
          const cue = bed.moisture === 0 ? `DRY ~${daysLeft}d` : `~${daysLeft}d left`;
          ctx.font = 'bold 9.5px system-ui, sans-serif';
          const cueW = ctx.measureText(cue).width + 10;
          ctx.fillStyle = bed.moisture === 0 ? '#c33d1e' : 'rgba(18,28,8,0.78)';
          roundRect(ctx, r.x + 6, r.y + r.h - 33, cueW, 14, 7); ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText(cue, r.x + 11, r.y + r.h - 22.5);
        }
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.32)';
        ctx.font = '10px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('empty', cx, cy + 4);
      }
      // Moisture drops, top-right of the bed — bigger than before.
      for (let i = 0; i < MAX_MOISTURE; i++) {
        ctx.fillStyle = i < bed.moisture ? '#57b6f0' : 'rgba(255,255,255,0.3)';
        ctx.beginPath();
        ctx.ellipse(r.x + r.w - 13 - i * 13, r.y + 12, 4.4, 6.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      const hovered = state.hover && state.hover.col === col && state.hover.row === row;
      if (hovered) {
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10); ctx.stroke();
      }
    }
  }
  // The can in hand rides with the pointer when the water tool is selected.
  if (state.tool === 'water' && state.hover) {
    const r = bedRect(state.hover.col, state.hover.row);
    const pouring = state.waterFx !== null;
    drawWateringCan(ctx, r.x + r.w - 12, r.y + 16, 0.9, pouring);
  }
  if (state.waterFx) {
    const r = bedRect(state.waterFx.col, state.waterFx.row);
    drawWateringCan(ctx, r.x + r.w - 12, r.y + 16, 0.9, true);
  }
}
