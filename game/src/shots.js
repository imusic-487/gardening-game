// Sunny Plot — screenshot scenes. One job: given ?shot=cover|water|
// harvest|winter, set up a fixed, deterministic garden state so the
// screenshots are real renders of the game's own code at its best.
// No randomness here: the same URL always shows the same garden.
import { newGame, TOOLS } from './state.js';
import { cropById } from './config.js';

function fillPlot(state, i, cropId, growth, moisture) {
  const crop = cropById(cropId);
  state.plots[i] = { crop: cropId, growth: Math.min(crop.days, growth), moisture, dryDays: 0, wilted: false };
}

export function sceneFor(query) {
  const shot = new URLSearchParams(query).get('shot');
  if (!shot) return null;
  const s = newGame();
  if (shot === 'cover') {
    // Day 14, high summer: every stage on show at once.
    s.day = 14;
    s.coins = 86;
    s.earned = 62;
    s.canWater = 4;
    s.tool = TOOLS.CAN;
    s.seed = 'tomato';
    s.seeds = { radish: 6, lettuce: 4, sunflower: 3, tomato: 5, strawberry: 2, pumpkin: 1 };
    s.basket = { radish: 3, lettuce: 2, sunflower: 1 };
    s.harvestedCount = 11;
    s.plantedCount = 18;
    fillPlot(s, 0, 'radish', 2, 70);      // mature
    fillPlot(s, 1, 'radish', 0.2, 55);    // seed
    fillPlot(s, 2, 'lettuce', 1.2, 80);   // sprout
    fillPlot(s, 3, 'tomato', 4, 65);      // mature
    fillPlot(s, 4, 'sunflower', 2.2, 45); // growing
    fillPlot(s, 5, 'tomato', 2.5, 90);    // growing
    fillPlot(s, 6, 'strawberry', 1.5, 60);// sprout
    fillPlot(s, 7, 'pumpkin', 3.5, 75);   // growing
    fillPlot(s, 8, 'lettuce', 3, 40);     // mature
    fillPlot(s, 9, 'strawberry', 5, 85);  // mature
    fillPlot(s, 10, 'pumpkin', 1, 50);    // sprout
    fillPlot(s, 11, 'sunflower', 3, 30);  // mature
    s.weather = 'sunny';
    s.weatherNote = 'A bright sunny day. Water before the soil bakes dry.';
    s.log = ['Summer Day 14 — the beds are buzzing!', 'Sold 6 harvest for 54 coins!', 'Tomatoes love this heat.'];
    s.demoMouse = { x: 443, y: 62, down: false }; // can in hand over a growing tomato
  } else if (shot === 'water') {
    // Mid-watering: can in hand over a thirsty bed, droplets in the air.
    s.day = 5;
    s.coins = 31;
    s.earned = 7;
    s.canWater = 3;
    s.tool = TOOLS.CAN;
    s.seed = 'lettuce';
    s.seeds = { radish: 2, lettuce: 5, sunflower: 1, tomato: 2, strawberry: 0, pumpkin: 0 };
    s.basket = { radish: 1 };
    fillPlot(s, 0, 'radish', 1.4, 15);
    fillPlot(s, 1, 'lettuce', 0.8, 10);
    fillPlot(s, 2, 'tomato', 1.2, 20);
    fillPlot(s, 3, 'sunflower', 0.5, 85);
    fillPlot(s, 4, 'lettuce', 2.1, 25);
    fillPlot(s, 5, 'radish', 2, 60);
    fillPlot(s, 8, 'strawberry', 0.7, 12);
    fillPlot(s, 9, 'pumpkin', 0.9, 18);
    s.weather = 'sunny';
    s.weatherNote = 'A bright sunny day. Water before the soil bakes dry.';
    s.log = ['Watered the lettuce — soil nice and damp.', 'Dry soil? The pale beds need the can!'];
    s.demoMouse = { x: 135, y: 62, down: true }; // can pouring over a thirsty lettuce
  } else if (shot === 'harvest') {
    // Autumn harvest morning: several mature crops, basket full.
    s.day = 27;
    s.coins = 132;
    s.earned = 118;
    s.canWater = 6;
    s.tool = TOOLS.HAND;
    s.seed = 'pumpkin';
    s.seeds = { radish: 3, lettuce: 2, sunflower: 2, tomato: 1, strawberry: 1, pumpkin: 2 };
    s.basket = { pumpkin: 2, tomato: 3, strawberry: 2, radish: 4 };
    s.harvestedCount = 26;
    s.plantedCount = 34;
    fillPlot(s, 0, 'pumpkin', 6, 55);     // mature
    fillPlot(s, 1, 'tomato', 4, 50);      // mature
    fillPlot(s, 2, 'radish', 2, 70);      // mature
    fillPlot(s, 3, 'strawberry', 5, 45);  // mature
    fillPlot(s, 4, 'lettuce', 1.5, 65);
    fillPlot(s, 5, 'pumpkin', 4.2, 80);
    fillPlot(s, 6, 'sunflower', 3, 40);   // mature
    fillPlot(s, 7, 'tomato', 2.8, 60);
    fillPlot(s, 8, 'radish', 0.4, 75);
    fillPlot(s, 9, 'lettuce', 3, 35);     // mature
    fillPlot(s, 10, 'pumpkin', 2, 55);
    fillPlot(s, 11, 'strawberry', 3.1, 70);
    s.weather = 'cloudy';
    s.weatherNote = 'A soft cloudy day. Soil dries slowly.';
    s.log = ['Autumn Day 27 — pumpkins are ready!', 'Harvested a Moon Pumpkin!', 'Basket full: sell for 164 coins.'];
    s.demoMouse = { x: 66, y: 62, down: false }; // hand hovering over a ripe pumpkin
  } else if (shot === 'winter') {
    // Winter: hardy crops only, snow tint, calendar deep into the year.
    s.day = 35;
    s.coins = 148;
    s.earned = 141;
    s.canWater = 5;
    s.tool = TOOLS.HAND;
    s.seed = 'radish';
    s.seeds = { radish: 5, lettuce: 3, sunflower: 0, tomato: 0, strawberry: 0, pumpkin: 0 };
    s.basket = { lettuce: 2, radish: 2 };
    s.harvestedCount = 31;
    s.plantedCount = 40;
    fillPlot(s, 0, 'radish', 1.6, 60);
    fillPlot(s, 1, 'lettuce', 2.2, 55);
    fillPlot(s, 2, 'radish', 2, 45);
    fillPlot(s, 4, 'lettuce', 1, 70);
    fillPlot(s, 5, 'radish', 0.6, 65);
    fillPlot(s, 8, 'lettuce', 3, 40);
    fillPlot(s, 9, 'radish', 1.2, 50);
    s.plots[3] = { crop: 'tomato', growth: 1, moisture: 20, dryDays: 0, wilted: true };
    s.weather = 'rain';
    s.weatherNote = 'Cold rain — hardy crops only now.';
    s.log = ['Winter Day 35 — only radish and lettuce brave the cold.', 'A tomato wilted in the frost.'];
  } else {
    return null;
  }
  return s;
}
