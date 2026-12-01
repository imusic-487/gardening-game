// Sunny Plot — crop and season tuning. One job: the numbers that make
// planting a real choice (fast cheap crops vs slow valuable ones, and
// seasons that reward planning ahead).
export const DAYS_PER_SEASON = 10;
export const TOTAL_DAYS = 40;
export const GOAL_COINS = 150;
export const PLOT_COUNT = 12;

export const SEASONS = [
  { id: 'spring', name: 'Spring', cn: '春', color: '#7ec850', rain: 0.25, desc: 'Mild rain, everything grows' },
  { id: 'summer', name: 'Summer', cn: '夏', color: '#f2a541', rain: 0.2, desc: 'Hot sun, soil dries fast' },
  { id: 'autumn', name: 'Autumn', cn: '秋', color: '#d97b2f', rain: 0.3, desc: 'Cool days, late harvests' },
  { id: 'winter', name: 'Winter', cn: '冬', color: '#7fb2d9', rain: 0.35, desc: 'Cold: only hardy crops grow' },
];

// growth: days of watered growth needed to mature.
// best: seasons where growth is doubled. ok: normal growth.
// Any other season: half growth; winter blocks tender crops entirely.
export const CROPS = [
  {
    id: 'radish', name: 'Cherry Radish', cn: '樱桃萝卜', seed: 3, sell: 8, days: 2,
    best: ['spring', 'autumn'], ok: ['summer', 'winter'],
    sprout: '#8fd14f', leaf: '#3f9e4d', fruit: '#e2496b',
    blurb: 'Fast and hardy — ready in 2 watered days.',
  },
  {
    id: 'lettuce', name: 'Leaf Lettuce', cn: '生菜', seed: 4, sell: 12, days: 3,
    best: ['spring'], ok: ['autumn', 'winter'],
    sprout: '#a8e063', leaf: '#5cb85c', fruit: '#cde77a',
    blurb: 'Leafy and quick — a steady earner.',
  },
  {
    id: 'sunflower', name: 'Golden Sunflower', cn: '金葵花', seed: 5, sell: 14, days: 3,
    best: ['summer'], ok: ['spring', 'autumn'],
    sprout: '#7cc24a', leaf: '#4c9a3f', fruit: '#f7c948',
    blurb: 'Loves the summer sun; bright and bold.',
  },
  {
    id: 'tomato', name: 'Sun Tomato', cn: '阳光番茄', seed: 6, sell: 20, days: 4,
    best: ['summer'], ok: ['spring'],
    sprout: '#7cc24a', leaf: '#3e8e41', fruit: '#e8543a',
    blurb: 'Juicy and worth the wait — hates the cold.',
  },
  {
    id: 'strawberry', name: 'Berry Strawberry', cn: '草莓', seed: 8, sell: 30, days: 5,
    best: ['spring', 'summer'], ok: ['autumn'],
    sprout: '#8fd14f', leaf: '#2f7d32', fruit: '#ef3f6e',
    blurb: 'Sweet and pricey — plan it in spring.',
  },
  {
    id: 'pumpkin', name: 'Moon Pumpkin', cn: '月亮南瓜', seed: 10, sell: 38, days: 6,
    best: ['autumn'], ok: ['summer'],
    sprout: '#7cc24a', leaf: '#2e7d32', fruit: '#f08c1e',
    blurb: 'The slow giant — plant early, harvest big.',
  },
];

export const cropById = (id) => CROPS.find((c) => c.id === id);
export const seasonOfDay = (day) => SEASONS[Math.min(3, Math.floor((day - 1) / DAYS_PER_SEASON))];
// Growth multiplier for a crop on a given day: 2 in its best season,
// 1 in an ok season, 0.5 elsewhere, 0 when winter blocks a tender crop.
export function growthRate(crop, day) {
  const season = seasonOfDay(day).id;
  if (crop.best.includes(season)) return 2;
  if (crop.ok.includes(season)) return 1;
  if (season === 'winter') return 0;
  return 0.5;
}
export function seasonLabel(day) {
  const s = seasonOfDay(day);
  const inSeason = ((day - 1) % DAYS_PER_SEASON) + 1;
  return `${s.name} · Day ${inSeason} of ${DAYS_PER_SEASON}`;
}
