// Sunny Plot — bootstrap and HUD. One job: wire state + input + render
// together and keep the DOM panels (calendar, seeds, basket, shop,
// log) in sync with the state every frame.
import { CROPS, SEASONS, DAYS_PER_SEASON, TOTAL_DAYS, GOAL_COINS, cropById, seasonOfDay, seasonLabel } from './config.js';
import { newGame, TOOLS, endDay, buySeed, sellBasket, refillCan, basketCount, basketValue, plotStage } from './state.js';
import { drawGarden, plotAtPoint } from './render.js';
import { bindInput } from './input.js';
import { sceneFor } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const $ = (id) => document.getElementById(id);

let state = sceneFor(window.location.search) ?? newGame();
let hover = null;
let t = 0;
let lastFrame = performance.now();

const canvas = $('garden');

function coin(n) { return `${n}c`; }

function renderCalendar() {
  const el = $('calendar');
  el.innerHTML = '';
  for (let d = 1; d <= TOTAL_DAYS; d++) {
    const s = seasonOfDay(d);
    const cell = document.createElement('div');
    cell.className = 'cal-day' + (d === state.day ? ' today' : '') + (d < state.day ? ' past' : '');
    cell.style.background = s.color;
    cell.title = `${s.name} day ${((d - 1) % DAYS_PER_SEASON) + 1}`;
    cell.textContent = d;
    el.appendChild(cell);
  }
  $('season-name').textContent = seasonLabel(state.day);
  $('season-name').style.color = seasonOfDay(state.day).color;
}

function renderTools() {
  const tools = [
    { id: TOOLS.HAND, icon: '✋', label: 'Hand', key: 'E', desc: 'Plant & harvest' },
    { id: TOOLS.CAN, icon: '🚿', label: 'Watering Can', key: 'Q', desc: 'Water a bed' },
    { id: TOOLS.SHOVEL, icon: '⛏️', label: 'Shovel', key: 'R', desc: 'Clear a bed' },
  ];
  const el = $('tools');
  el.innerHTML = '';
  for (const tool of tools) {
    const b = document.createElement('button');
    b.className = 'tool' + (state.tool === tool.id ? ' active' : '');
    b.innerHTML = `<span class="tool-icon">${tool.icon}</span><span class="tool-label">${tool.label}</span><span class="tool-key">${tool.key}</span><span class="tool-desc">${tool.desc}</span>`;
    b.onclick = () => { state.tool = tool.id; renderAll(); };
    el.appendChild(b);
  }
  const can = $('can-level');
  can.style.width = `${(state.canWater / state.canMax) * 100}%`;
  $('can-text').textContent = `Water: ${state.canWater}/${state.canMax}`;
  $('refill').disabled = state.canWater >= state.canMax;
}

function renderSeeds() {
  const el = $('seeds');
  el.innerHTML = '';
  CROPS.forEach((crop, idx) => {
    const have = state.seeds[crop.id] ?? 0;
    const b = document.createElement('button');
    b.className = 'seed' + (state.seed === crop.id ? ' active' : '') + (have === 0 ? ' empty' : '');
    b.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>
      <span class="seed-name">${crop.name} <em>${crop.cn}</em></span>
      <span class="seed-meta">${crop.days}d · sell ${crop.sell}c</span>
      <span class="seed-have">×${have}</span>
      <span class="seed-key">${idx + 1}</span>`;
    b.title = crop.blurb;
    b.onclick = () => { state.seed = crop.id; state.tool = TOOLS.HAND; renderAll(); };
    el.appendChild(b);
  });
}

function renderShop() {
  const el = $('shop');
  el.innerHTML = '';
  for (const crop of CROPS) {
    const b = document.createElement('button');
    b.className = 'shop-item';
    b.disabled = state.coins < crop.seed || state.over;
    b.innerHTML = `<span class="seed-dot" style="background:${crop.fruit}"></span>${crop.name} seed — ${crop.seed}c`;
    b.title = crop.blurb;
    b.onclick = () => { if (buySeed(state, crop.id)) { sfx.buy(); renderAll(); } else sfx.error(); };
    el.appendChild(b);
  }
}

function renderBasket() {
  const el = $('basket');
  const entries = Object.entries(state.basket);
  if (entries.length === 0) {
    el.innerHTML = '<div class="basket-empty">Basket empty — harvest ripe crops!</div>';
  } else {
    el.innerHTML = entries.map(([id, n]) => {
      const c = cropById(id);
      return `<div class="basket-row"><span class="seed-dot" style="background:${c.fruit}"></span>${c.name} ×${n} <b>${c.sell * n}c</b></div>`;
    }).join('');
  }
  $('basket-total').textContent = `Total: ${basketValue(state)}c (${basketCount(state)} items)`;
  $('sell').disabled = basketValue(state) <= 0 || state.over;
}

function renderLog() {
  $('log').innerHTML = state.log.map((m) => `<div>${m}</div>`).join('');
}

function renderHeader() {
  $('coins').textContent = coin(state.coins);
  $('day').textContent = `Day ${state.day} / ${TOTAL_DAYS}`;
  $('earned').textContent = `Earned ${state.earned}c / goal ${GOAL_COINS}c`;
  $('weather').textContent = state.weather === 'rain' ? '🌧 Rain' : state.weather === 'cloudy' ? '☁ Cloudy' : '☀ Sunny';
  $('weather').title = state.weatherNote;
  $('end-day').disabled = state.over;
  const goal = $('goal');
  goal.style.width = `${Math.min(100, (state.earned / GOAL_COINS) * 100)}%`;
  if (state.over) {
    $('overlay').classList.remove('hidden');
    $('final-text').textContent = `You earned ${state.earned} coins in ${TOTAL_DAYS} days, harvested ${state.harvestedCount} crops and sold ${state.soldCount}. ${state.earned >= GOAL_COINS ? 'Goal reached — master gardener!' : 'The goal was ' + GOAL_COINS + 'c — try planting slower, pricier crops next season!'}`;
  }
}

function renderAll() {
  renderHeader();
  renderCalendar();
  renderTools();
  renderSeeds();
  renderShop();
  renderBasket();
  renderLog();
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  t += dt;
  drawGarden(canvas, state, hover, input.mouse, t);
  requestAnimationFrame(frame);
}

const input = bindInput(canvas, state, {
  onHover(h) { hover = h; },
  onAction() { renderAll(); },
  onSelect() { renderAll(); },
  onEndDay() { doEndDay(); },
  onSell() { doSell(); },
  onMute() { toggleMute(); },
});
// Screenshot scenes park the cursor over a bed so the tool in hand shows.
if (state.demoMouse) {
  input.mouse.x = state.demoMouse.x;
  input.mouse.y = state.demoMouse.y;
  input.mouse.down = state.demoMouse.down;
  hover = plotAtPoint(canvas, state.demoMouse.x, state.demoMouse.y);
}

function doEndDay() {
  if (state.over) return;
  endDay(state);
  if (state.weather === 'rain') sfx.rain(); else sfx.day();
  renderAll();
}
function doSell() {
  if (sellBasket(state)) { sfx.coin(); renderAll(); } else sfx.error();
}
function toggleMute() {
  setMuted(!isMuted());
  $('mute').textContent = isMuted() ? '🔇 Muted' : '🔊 Sound';
}

$('end-day').onclick = doEndDay;
$('sell').onclick = doSell;
$('refill').onclick = () => { if (refillCan(state)) { sfx.water(); renderAll(); } };
$('mute').onclick = toggleMute;
$('restart').onclick = () => { state = newGame(); $('overlay').classList.add('hidden'); renderAll(); };
$('play-again').onclick = () => { state = newGame(); $('overlay').classList.add('hidden'); renderAll(); };
$('howto').onclick = () => { $('help').classList.toggle('hidden'); };

renderAll();
requestAnimationFrame(frame);
