// Sunny Plot — game state and rules. One job: what happens when the
// player plants, waters, harvests, buys, sells, or ends a day. The
// renderer only draws this state; it never changes it.
import { CROPS, TOTAL_DAYS, PLOT_COUNT, cropById, growthRate, seasonOfDay } from './config.js';

export const TOOLS = { HAND: 'hand', CAN: 'can', SHOVEL: 'shovel' };

export function newGame() {
  return {
    day: 1,
    coins: 24,
    earned: 0,
    canWater: 6,          // watering-can charges; refill free at the tap
    canMax: 6,
    tool: TOOLS.HAND,
    seed: 'radish',       // selected seed packet
    seeds: { radish: 4, lettuce: 2, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 },
    basket: {},           // harvested crops waiting to be sold
    soldCount: 0,
    harvestedCount: 0,
    plantedCount: 0,
    wateredCount: 0,
    weather: 'sunny',     // sunny | cloudy | rain
    weatherNote: 'A bright morning over the beds.',
    log: ['Welcome to Sunny Plot! Plant a seed, water it, harvest it, sell it.'],
    over: false,
    plots: Array.from({ length: PLOT_COUNT }, () => ({
      crop: null, growth: 0, moisture: 0, dryDays: 0, wilted: false,
    })),
  };
}

export function plotStage(plot) {
  if (!plot.crop) return 'empty';
  if (plot.wilted) return 'wilted';
  const crop = cropById(plot.crop);
  const p = plot.growth / crop.days;
  if (p >= 1) return 'mature';
  if (p >= 0.66) return 'growing';
  if (p >= 0.33) return 'sprout';
  return 'seed';
}
export function isMature(plot) { return plot.crop && !plot.wilted && plot.growth >= cropById(plot.crop).days; }
export function basketCount(state) {
  return Object.values(state.basket).reduce((a, b) => a + b, 0);
}
export function basketValue(state) {
  return Object.entries(state.basket).reduce((sum, [id, n]) => sum + cropById(id).sell * n, 0);
}

function say(state, msg) {
  state.log.unshift(msg);
  if (state.log.length > 5) state.log.length = 5;
}

// Plant the selected seed in a plot. Returns true when something changed.
export function plantAt(state, i) {
  const plot = state.plots[i];
  if (state.over) return false;
  if (plot.crop) { say(state, 'That bed is already planted.'); return false; }
  if ((state.seeds[state.seed] ?? 0) <= 0) { say(state, `No ${cropById(state.seed).name} seeds left — buy more in the shop.`); return false; }
  plot.crop = state.seed;
  plot.growth = 0; plot.moisture = 0; plot.dryDays = 0; plot.wilted = false;
  state.seeds[state.seed] -= 1;
  state.plantedCount += 1;
  say(state, `Planted ${cropById(state.seed).name}. Water it to help it grow!`);
  return true;
}

// Water a plot: +55 moisture, one can charge. Moisture carries over days.
export function waterAt(state, i) {
  const plot = state.plots[i];
  if (state.over) return false;
  if (!plot.crop) { say(state, 'Nothing planted here to water.'); return false; }
  if (plot.wilted) { say(state, 'That plant has wilted — clear it with the shovel.'); return false; }
  if (state.canWater <= 0) { say(state, 'The can is empty! Refill it at the tap (free).'); return false; }
  if (plot.moisture >= 95) { say(state, 'This soil is soaked already.'); return false; }
  plot.moisture = Math.min(100, plot.moisture + 55);
  plot.dryDays = 0;
  state.canWater -= 1;
  state.wateredCount += 1;
  return true;
}

export function clearAt(state, i) {
  const plot = state.plots[i];
  if (state.over || !plot.crop) return false;
  const name = plot.wilted ? 'wilted plant' : cropById(plot.crop).name;
  state.plots[i] = { crop: null, growth: 0, moisture: 0, dryDays: 0, wilted: false };
  say(state, `Cleared the ${name}. The bed is ready again.`);
  return true;
}

export function harvestAt(state, i) {
  const plot = state.plots[i];
  if (state.over || !isMature(plot)) return false;
  const id = plot.crop;
  state.basket[id] = (state.basket[id] ?? 0) + 1;
  state.harvestedCount += 1;
  state.plots[i] = { crop: null, growth: 0, moisture: 0, dryDays: 0, wilted: false };
  say(state, `Harvested a ${cropById(id).name}! Sell it from the basket.`);
  return true;
}

export function buySeed(state, id) {
  const crop = cropById(id);
  if (state.over) return false;
  if (state.coins < crop.seed) { say(state, `Not enough coins for ${crop.name} seeds (${crop.seed}c).`); return false; }
  state.coins -= crop.seed;
  state.seeds[id] = (state.seeds[id] ?? 0) + 1;
  say(state, `Bought 1 ${crop.name} seed for ${crop.seed}c.`);
  return true;
}

export function sellBasket(state) {
  const value = basketValue(state);
  if (value <= 0) { say(state, 'The basket is empty — harvest something first.'); return false; }
  const n = basketCount(state);
  state.coins += value;
  state.earned += value;
  state.soldCount += n;
  state.basket = {};
  say(state, `Sold ${n} harvest for ${value} coins!`);
  return true;
}

export function refillCan(state) {
  if (state.canWater >= state.canMax) return false;
  state.canWater = state.canMax;
  say(state, 'Can refilled at the tap. Fresh water, free as rain.');
  return true;
}

function rollWeather(state, rng) {
  const season = seasonOfDay(state.day);
  const r = rng();
  if (r < season.rain) return ['rain', 'Rain all day — every bed got a good soaking!'];
  if (r < season.rain + 0.25) return ['cloudy', 'A soft cloudy day. Soil dries slowly.'];
  return ['sunny', 'A bright sunny day. Water before the soil bakes dry.'];
}

// End the day: crops grow if watered, soil dries, rain waters free.
// Water and soil carry between days — a well-watered bed keeps growing.
export function endDay(state, rng = Math.random) {
  if (state.over) return false;
  const season = seasonOfDay(state.day);
  const [weather, note] = rollWeather(state, rng);
  state.weather = weather;
  state.weatherNote = note;
  for (const plot of state.plots) {
    if (!plot.crop || plot.wilted) continue;
    const crop = cropById(plot.crop);
    if (weather === 'rain') plot.moisture = Math.min(100, plot.moisture + 60);
    const rate = growthRate(crop, state.day);
    if (rate === 0) {
      // Tender crop frozen out by winter: it stalls, never grows.
      say(state, `${crop.name} shivers in the cold and will not grow this winter.`);
    } else if (plot.moisture >= 30) {
      plot.growth = Math.min(crop.days, plot.growth + rate);
      plot.dryDays = 0;
    } else if (plot.moisture >= 10) {
      plot.growth = Math.min(crop.days, plot.growth + rate * 0.5);
      plot.dryDays += 1;
    } else {
      plot.dryDays += 1;
      if (plot.dryDays >= 2) {
        plot.wilted = true;
        say(state, `A ${crop.name} wilted from thirst — clear it with the shovel.`);
      }
    }
    // Soil dries: faster in summer sun, slower on cloudy days.
    const dry = season.id === 'summer' ? 35 : weather === 'cloudy' ? 18 : 25;
    plot.moisture = Math.max(0, plot.moisture - dry);
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    say(state, `Season over! You earned ${state.earned} coins in ${TOTAL_DAYS} days.`);
  } else {
    const next = seasonOfDay(state.day);
    if (next.id !== season.id) say(state, `${next.name} arrives — check which crops love it!`);
    say(state, `Day ${state.day} — ${note}`);
  }
  return true;
}

// Act on a plot with the current tool. Returns 'plant' | 'water' | 'harvest' | 'clear' | null.
export function actOnPlot(state, i) {
  if (state.tool === TOOLS.CAN) return waterAt(state, i) ? 'water' : null;
  if (state.tool === TOOLS.SHOVEL) return clearAt(state, i) ? 'clear' : null;
  const plot = state.plots[i];
  if (isMature(plot)) return harvestAt(state, i) ? 'harvest' : null;
  if (!plot.crop) return plantAt(state, i) ? 'plant' : null;
  say(state, 'Still growing — water it and wait for tomorrow.');
  return null;
}

export { CROPS };
