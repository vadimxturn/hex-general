// /calculator pricing. Every number the bathroom price calculator uses lives here,
// so HEX can tune prices without touching the component.
//
// How a price is built:
//   1. Start from the project's base range (mid-range finishes, standard full bath,
//      same layout). Ranges include demo & haul-away, permits, waterproofing,
//      materials and licensed install.
//   2. Multiply by the bathroom size factor. Shower/tub-only projects feel size less,
//      so they get `sizeWeight` of the size effect.
//   3. Multiply by the finish level factor.
//   4. Add the layout change cost.
//   5. Round to the nearest $500.
//
// Starting point (Dec 2026): Sacramento-area market ranges for 2026. Replace with
// HEX's real job numbers as they come in.

export const ROUND_TO = 500;
export const MIN_PRICE = 5000;

export const PROJECTS = [
  { value: 'Full Bathroom Remodel', desc: 'New shower or tub, vanity, flooring, lighting and fixtures.', img: '/images/lp2/full-remodel.webp', low: 22000, high: 32000, sizeWeight: 1 },
  { value: 'Shower Remodel', desc: 'New tile, glass door, fixtures, niche or bench.', img: '/images/lp2/shower-remodel.webp', low: 11000, high: 17000, sizeWeight: 0.4 },
  { value: 'Tub-to-Shower Conversion', desc: 'Swap the old tub for a walk-in shower.', img: '/images/lp2/tub-to-shower.webp', low: 10000, high: 16000, sizeWeight: 0.4 },
  { value: 'Bathtub Replacement', desc: 'New soaking, freestanding or built-in tub.', img: '/images/lp2/bathtub.webp', low: 6500, high: 11000, sizeWeight: 0.3 },
  { value: 'Cosmetic Bathroom Refresh', desc: 'Same layout: new vanity, counters, paint, lighting.', img: '/images/lp2/cosmetic.webp', low: 7000, high: 12000, sizeWeight: 0.8 },
  { value: 'Accessible Bathroom Remodel', desc: 'Curbless shower, grab bars, slip-resistant floors.', img: '/images/lp2/accessible.webp', low: 14000, high: 24000, sizeWeight: 0.8 },
];

export const SIZES = [
  { value: 'Small hall or guest bath', desc: 'About 5 x 8 ft or less', factor: 0.85 },
  { value: 'Standard full bath', desc: 'About 5 x 10 ft', factor: 1 },
  { value: 'Primary bathroom', desc: 'About 8 x 12 ft, double vanity', factor: 1.3 },
  { value: 'Large primary suite', desc: 'Over 120 sq ft, separate tub and shower', factor: 1.6 },
];

export const FINISHES = [
  { value: 'Essential', desc: 'Clean, durable builder-grade tile and fixtures', factor: 0.85 },
  { value: 'Mid-range', desc: 'Porcelain tile, quartz top, frameless glass. Most popular', factor: 1 },
  { value: 'Premium', desc: 'Designer tile, custom vanity, high-end fixtures', factor: 1.35 },
];

export const LAYOUTS = [
  { value: 'Keep the same layout', desc: 'Shower, toilet and vanity stay where they are', low: 0, high: 0 },
  { value: 'Move things around', desc: 'Relocate the shower, toilet or vanity', low: 3000, high: 6500 },
  { value: 'Not sure yet', desc: 'We will figure it out together', low: 0, high: 3000 },
];

export const TIMELINES = ['As soon as possible', 'Within 1-3 months', 'In 3-6 months', 'Just researching prices'];

export const INCLUDED = [
  'Demo and haul-away',
  'City permits and inspections',
  'Waterproofing done to code',
  'Materials at your finish level',
  'Licensed, insured install crew',
  'Final cleanup and walkthrough',
];

const round = (n) => Math.max(MIN_PRICE, Math.round(n / ROUND_TO) * ROUND_TO);

export function estimate({ project, size, finish, layout }) {
  const p = PROJECTS.find((x) => x.value === project);
  const s = SIZES.find((x) => x.value === size);
  const f = FINISHES.find((x) => x.value === finish);
  const l = LAYOUTS.find((x) => x.value === layout);
  if (!p || !s || !f || !l) return null;
  const sizeFactor = 1 + (s.factor - 1) * p.sizeWeight;
  const low = round(p.low * sizeFactor * f.factor + l.low);
  const high = round(p.high * sizeFactor * f.factor + l.high);
  return { low, high: Math.max(high, low + ROUND_TO) };
}

export const money = (n) => '$' + n.toLocaleString('en-US');
