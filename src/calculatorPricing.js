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
// Numbers from HEX_Calculator_Pricing.xlsx (HEX's own pricing, Dec 2026).
// Cosmetic Bathroom Refresh skips the layout step.

export const ROUND_TO = 500;
export const MIN_PRICE = 5000;

export const PROJECTS = [
  { value: 'Full Bathroom Remodel', desc: 'Replace everything: shower or tub, vanity, toilet, floor, lights and paint.', img: '/images/calculator/full-remodel.webp', low: 21000, high: 28000, sizeWeight: 1 },
  { value: 'Tub-to-Shower Conversion', desc: 'Replace your tub with a walk-in shower. Grab bars and a seat available. The rest of the bathroom stays.', img: '/images/calculator/tub-to-shower.webp', low: 13500, high: 18000, sizeWeight: 0.4 },
  { value: 'Shower Remodel', desc: 'Replace the shower you have now: new tile, glass door and fixtures. The rest of the bathroom stays.', img: '/images/calculator/shower-remodel.webp', low: 13000, high: 18000, sizeWeight: 0.5 },
  { value: 'Accessible Bathroom Remodel', desc: 'Full remodel for easier access: step-free shower, grab bars and slip-resistant floor.', img: '/images/calculator/accessible.webp', low: 24000, high: 33000, sizeWeight: 0.8 },
  { value: 'Cosmetic Bathroom Refresh', desc: 'Keep your shower and tub. New vanity, countertop, paint and lights.', img: '/images/calculator/cosmetic.webp', low: 8000, high: 13000, sizeWeight: 0.8, skipLayout: true },
];

export const SIZES = [
  { value: 'Small hall or guest bath', img: '/images/calculator/size-guest.webp', desc: 'About 5 x 8 ft or smaller, with one sink', factor: 0.85 },
  { value: 'Standard full bath', img: '/images/calculator/size-standard.webp', desc: 'About 5 x 10 ft, a little bigger than most hall baths', factor: 1 },
  { value: 'Primary bathroom', img: '/images/calculator/size-primary.webp', desc: 'Your main (master) bathroom, about 8 x 12 ft with two sinks', factor: 1.4 },
  { value: 'Large primary suite', img: '/images/calculator/size-large-suite.webp', desc: 'Bigger than 10 x 12 ft, with a separate tub and shower', factor: 1.75 },
];

export const FINISHES = [
  { value: 'Essential', desc: 'Basic tile, a ready-made vanity and a sliding glass door', factor: 0.85 },
  { value: 'Mid-range', desc: 'Porcelain tile, quartz countertop and frameless glass. Most popular', factor: 1 },
  { value: 'Premium', desc: 'Designer tile, a custom-built vanity and high-end fixtures', factor: 1.4 },
];

// Cosmetic Bathroom Refresh skips this step and adds $0 (see skipLayout above).
export const SAME_LAYOUT = 'Keep the same layout';
export const LAYOUTS = [
  { value: SAME_LAYOUT, desc: 'The shower, toilet and sink stay where they are', low: 0, high: 0 },
  { value: 'Move things around', desc: 'Move the shower, toilet or sink to a new spot. The walls stay.', low: 3500, high: 7500 },
  { value: 'Move walls or make it bigger', desc: 'Move or remove a wall, or use space from a closet or bedroom', low: 12000, high: 18000 },
  { value: 'Not sure yet', desc: 'We will figure it out together', low: 0, high: 3500 },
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
