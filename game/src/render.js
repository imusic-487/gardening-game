// Sunny Plot — canvas garden renderer. One job: draw the beds, the
// plants at every growth stage, the soil moisture, and the watering
// can in the player's hand. It reads state; it never changes it.
import { cropById, seasonOfDay } from './config.js';
import { plotStage, isMature } from './state.js';

const BED_W = 292;
const BED_H = 100;
const PLOT = 62;
const BED_X0 = 24;
const BED_Y0 = 14;
const BED_GAP = 16;

function soilColor(moisture) {
  // Dry soil is pale tan; wet soil is dark and rich.
  const t = moisture / 100;
  const r = Math.round(196 - 90 * t);
  const g = Math.round(164 - 70 * t);
  const b = Math.round(120 - 46 * t);
  return `rgb(${r},${g},${b})`;
}

// Draw one plant at cx, cy (soil line), size s, for a growth stage.
function drawPlant(g, crop, stage, cx, cy, s, t) {
  g.save();
  g.translate(cx, cy);
  if (stage === 'seed') {
    g.fillStyle = '#8a6b46';
    g.beginPath();
    g.ellipse(0, -4 * s, 5 * s, 3.5 * s, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#6d4c2f';
    g.beginPath();
    g.ellipse(0, -4 * s, 2.5 * s, 1.6 * s, 0, 0, Math.PI * 2);
    g.fill();
  } else if (stage === 'sprout') {
    g.strokeStyle = crop.leaf;
    g.lineWidth = 2.5 * s;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -14 * s); g.stroke();
    g.fillStyle = crop.sprout;
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.ellipse(dir * 7 * s, -15 * s, 8 * s, 4 * s, dir * 0.6, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    const tall = stage === 'mature' ? 1.25 : 1;
    const sway = Math.sin(t * 1.4 + cx * 0.05) * 1.5 * s;
    // stem
    g.strokeStyle = crop.leaf;
    g.lineWidth = 3 * s;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sway * 0.4, -14 * s, sway, -26 * s * tall); g.stroke();
    // leaves
    g.fillStyle = crop.leaf;
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.ellipse(dir * 9 * s + sway * 0.5, -13 * s * tall, 10 * s, 5 * s, dir * 0.5, 0, Math.PI * 2);
      g.fill();
    }
    if (stage === 'growing') {
      // buds: small pale dots on the stem tips
      g.fillStyle = crop.sprout;
      g.beginPath(); g.arc(sway, -27 * s * tall, 4 * s, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.arc(sway - 5 * s, -20 * s * tall, 3 * s, 0, Math.PI * 2); g.fill();
    } else {
      // mature fruit / flower, the crop's own colour
      const bob = Math.sin(t * 2 + cx) * 1 * s;
      g.fillStyle = crop.fruit;
      if (crop.id === 'sunflower') {
        g.fillStyle = '#f7c948';
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          g.beginPath();
          g.ellipse(sway + Math.cos(a) * 9 * s, -28 * s * tall + bob + Math.sin(a) * 9 * s, 5.5 * s, 3 * s, a, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#7a4a1f';
        g.beginPath(); g.arc(sway, -28 * s * tall + bob, 7 * s, 0, Math.PI * 2); g.fill();
      } else if (crop.id === 'pumpkin') {
        g.beginPath(); g.ellipse(sway, -24 * s * tall + bob, 13 * s, 10 * s, 0, 0, Math.PI * 2); g.fill();
        g.strokeStyle = '#c96a12'; g.lineWidth = 1.5 * s;
        g.beginPath(); g.moveTo(sway, -33 * s * tall + bob); g.lineTo(sway, -15 * s * tall + bob); g.stroke();
      } else {
        for (const [dx, dy, r] of [[0, -28, 6.5], [-7, -22, 5], [7, -22, 5]]) {
          g.beginPath(); g.arc(sway + dx * s, dy * s * tall + bob, r * s, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath(); g.arc(sway - 2 * s, -30 * s * tall + bob, 2 * s, 0, Math.PI * 2); g.fill();
      }
    }
  }
  g.restore();
}

function drawWilted(g, cx, cy, s) {
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = '#8a7a5a';
  g.lineWidth = 2.5 * s;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-4 * s, -8 * s, -8 * s, -10 * s); g.stroke();
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(5 * s, -7 * s, 9 * s, -8 * s); g.stroke();
  g.fillStyle = '#a08c5a';
  g.beginPath(); g.ellipse(-8 * s, -11 * s, 5 * s, 2.5 * s, -0.7, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(9 * s, -9 * s, 5 * s, 2.5 * s, 0.7, 0, Math.PI * 2); g.fill();
  g.restore();
}

// The watering can, drawn at the cursor when the can is the active tool.
function drawCan(g, x, y, tilt) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.fillStyle = '#3f88c5';
  g.beginPath();
  g.moveTo(-16, -6); g.lineTo(14, -10); g.lineTo(18, 10); g.lineTo(-12, 14); g.closePath();
  g.fill();
  g.fillStyle = '#2f6da3';
  g.fillRect(-18, -8, 6, 6);
  g.strokeStyle = '#2f6da3';
  g.lineWidth = 4;
  g.beginPath(); g.moveTo(14, -8); g.lineTo(30, -20); g.stroke();
  g.beginPath(); g.moveTo(30, -20); g.lineTo(36, -12); g.stroke();
  g.strokeStyle = '#7fb2d9';
  g.lineWidth = 3;
  g.beginPath(); g.arc(-16, 2, 9, Math.PI * 0.6, Math.PI * 1.5); g.stroke();
  g.fillStyle = '#dfe9f2';
  g.beginPath(); g.arc(33, -16, 4, 0, Math.PI * 2); g.fill();
  g.restore();
}

export function drawGarden(canvas, state, hover, mouse, t) {
  const g = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;
  g.clearRect(0, 0, W, H);

  // Sky-tinted grass behind the beds, by season.
  const season = seasonOfDay(state.day);
  const grass = { spring: '#8fce6e', summer: '#79c25e', autumn: '#a9b35e', winter: '#b9c9a8' }[season.id];
  g.fillStyle = grass;
  g.fillRect(0, 0, W, H);
  // faint grass texture
  g.strokeStyle = 'rgba(0,0,0,0.06)';
  g.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const x = (i * 97) % W;
    const y = (i * 53) % H;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 4, y - 7); g.stroke();
  }
  if (state.weather === 'rain') {
    g.strokeStyle = 'rgba(120,160,220,0.55)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 173 + t * 260) % (W + 40)) - 20;
      const y = (i * 91 + t * 420) % H;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x - 6, y + 14); g.stroke();
    }
  }
  if (season.id === 'winter') {
    g.fillStyle = 'rgba(255,255,255,0.25)';
    g.fillRect(0, 0, W, H);
  }

  // Three beds side by side, four plots each, inside wooden frames.
  const bedNames = ['Bed A — sunny row', 'Bed B — middle row', 'Bed C — shady row'];
  for (let b = 0; b < 3; b++) {
    const bx = BED_X0 + b * (BED_W + BED_GAP);
    g.fillStyle = '#a67c52';
    roundRect(g, bx, BED_Y0, BED_W, BED_H, 12);
    g.fill();
    g.fillStyle = '#8a6238';
    roundRect(g, bx + 4, BED_Y0 + 4, BED_W - 8, BED_H - 8, 9);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.font = 'bold 13px sans-serif';
    g.textAlign = 'left';
    g.fillText(bedNames[b], bx + 8, BED_Y0 + BED_H + 17);
  }
  state.plots.forEach((plot, i) => {
    const bed = Math.floor(i / 4);
    const col = i % 4;
    const bx = BED_X0 + bed * (BED_W + BED_GAP);
    const x = bx + 10 + col * (PLOT + 8);
    const y = BED_Y0 + 10;
    // soil mound
    g.fillStyle = soilColor(plot.moisture);
    roundRect(g, x, y, PLOT, PLOT, 10);
    g.fill();
    g.strokeStyle = 'rgba(90,60,30,0.5)';
    g.lineWidth = 2;
    roundRect(g, x, y, PLOT, PLOT, 10);
    g.stroke();
    // moisture dots
    if (plot.moisture >= 30) {
      g.fillStyle = 'rgba(70,130,200,0.85)';
      for (let d = 0; d < 3; d++) {
        g.beginPath();
        g.arc(x + 12 + d * 18, y + PLOT - 10, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    const cx = x + PLOT / 2;
    const cy = y + PLOT - 12;
    const stage = plotStage(plot);
    if (plot.crop && stage !== 'empty') {
      if (stage === 'wilted') drawWilted(g, cx, cy, 1);
      else drawPlant(g, cropById(plot.crop), stage, cx, cy, 1, t);
    }
    // mature glow + ready pill
    if (isMature(plot)) {
      const pulse = 0.5 + 0.3 * Math.sin(t * 3 + i);
      g.strokeStyle = `rgba(255,215,0,${pulse})`;
      g.lineWidth = 3;
      roundRect(g, x - 2, y - 2, PLOT + 4, PLOT + 4, 12);
      g.stroke();
      g.fillStyle = '#ffd700';
      roundRect(g, cx - 26, y + 4, 52, 16, 8);
      g.fill();
      g.fillStyle = '#7a5b00';
      g.font = 'bold 11px sans-serif';
      g.textAlign = 'center';
      g.fillText('READY!', cx, y + 16);
    }
    // hover highlight
    if (hover === i) {
      g.strokeStyle = state.tool === 'can' ? '#3f88c5' : '#fff';
      g.lineWidth = 3;
      roundRect(g, x - 3, y - 3, PLOT + 6, PLOT + 6, 12);
      g.stroke();
    }
    // plot label: crop + growth %
    if (plot.crop && stage !== 'mature' && stage !== 'wilted') {
      const crop = cropById(plot.crop);
      const pct = Math.round((plot.growth / crop.days) * 100);
      g.fillStyle = 'rgba(255,255,255,0.9)';
      g.font = '10px sans-serif';
      g.textAlign = 'center';
      g.fillText(`${crop.cn} ${pct}%`, cx, y + PLOT + 12);
    }
  });

  // Bottom strip: a little pond, stones and wildflowers under the beds.
  const stripY = BED_Y0 + BED_H + 30;
  g.fillStyle = '#6fb7e8';
  g.beginPath(); g.ellipse(90, stripY + 22, 62, 20, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#4a90c2';
  g.beginPath(); g.ellipse(90, stripY + 24, 46, 13, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#fff';
  g.font = 'bold 12px sans-serif'; g.textAlign = 'center';
  g.fillText('pond', 90, stripY + 26);
  for (let i = 0; i < 8; i++) {
    const fx = 220 + i * 92 + (i % 2) * 20;
    const fy = stripY + 14 + (i % 3) * 14;
    g.fillStyle = ['#ff8fb0', '#ffd166', '#c58cff'][i % 3];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      g.beginPath(); g.arc(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 4, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = '#f2a541';
    g.beginPath(); g.arc(fx, fy, 3.5, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = 'rgba(60,40,20,0.8)';
  g.font = '12px sans-serif'; g.textAlign = 'right';
  g.fillText('Tip: watered soil stays damp into tomorrow — water today, grow tomorrow.', W - 16, stripY + 52);

  // Watering can follows the mouse when it is the active tool.
  if (state.tool === 'can' && mouse) {
    const pouring = mouse.down;
    drawCan(g, mouse.x, mouse.y - 6, pouring ? -0.7 : -0.15);
    if (pouring) {
      g.fillStyle = 'rgba(90,160,230,0.8)';
      for (let d = 0; d < 5; d++) {
        const dx = 34 + d * 4 + Math.sin(t * 9 + d) * 2;
        const dy = 8 + d * 12;
        g.beginPath();
        g.arc(mouse.x + dx, mouse.y + dy, 2.5, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // Hand cursor hint for the hand tool
  if (state.tool === 'hand' && mouse && hover !== null && hover !== undefined) {
    const plot = state.plots[hover];
    const hint = !plot.crop ? 'Click: plant seed' : isMature(plot) ? 'Click: HARVEST!' : 'Growing… water it!';
    g.font = 'bold 12px sans-serif';
    const tw = g.measureText(hint).width;
    g.fillStyle = 'rgba(40,28,10,0.85)';
    roundRect(g, mouse.x + 12, mouse.y - 24, tw + 12, 20, 6);
    g.fill();
    g.fillStyle = '#fff';
    g.textAlign = 'left';
    g.fillText(hint, mouse.x + 18, mouse.y - 10);
  }
}

function roundRect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

// Map a canvas pixel to a plot index (or null).
export function plotAtPoint(canvas, x, y) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / rect.width;
  const sy = canvas.height / rect.height;
  const px = x * sx;
  const py = y * sy;
  for (let i = 0; i < 12; i++) {
    const bed = Math.floor(i / 4);
    const col = i % 4;
    const bx = BED_X0 + bed * (BED_W + BED_GAP) + 10 + col * (PLOT + 8);
    const by = BED_Y0 + 10;
    if (px >= bx && px <= bx + PLOT && py >= by && py <= by + PLOT) return i;
  }
  return null;
}
