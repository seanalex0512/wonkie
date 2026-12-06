// Data + pricing for the interactive cart builder (/cart).
// Package / flavour / surcharge values mirror src/app/quote/page.js.
// Prices marked PLACEHOLDER are not in the existing site -- confirm with Wonkie.

export const WHATSAPP_NUMBER = "60164897728";

export const TBC_FLAVOUR = "To be confirmed after sampling";

export const FLAVOURS = [
  { name: "French Vanilla", colour: "#f3e2b3", alcoholic: false },
  { name: "Dark Chocolate Honeycomb", colour: "#4a2c1d", alcoholic: false },
  { name: "Matcha", colour: "#8fb35c", alcoholic: false },
  { name: "Earl Grey Brownie", colour: "#7d6a7f", alcoholic: false },
  { name: "Chocolate Oolong", colour: "#6b4a36", alcoholic: false },
  { name: "Lemon Basil Sorbet", colour: "#e3ee7e", alcoholic: false },
  { name: "Cookies & Cream", colour: "#d8d4cf", alcoholic: false },
  { name: "Salted Caramel Potato Chips", colour: "#d9a04a", alcoholic: false },
  { name: "Rum & Raisins", colour: "#a8734f", alcoholic: true },
  { name: "Smoked Chocolate Whiskey", colour: "#3b2a24", alcoholic: true },
  { name: "Baileys Cookies", colour: "#c9b29a", alcoholic: true },
  { name: "Tiramisu", colour: "#cdaa86", alcoholic: true },
  { name: "Yogurt Roku Gin", colour: "#cfe8d8", alcoholic: true },
  { name: "Apple & Wine", colour: "#b5465f", alcoholic: true },
];

export const FLAVOUR_BY_NAME = Object.fromEntries(FLAVOURS.map((f) => [f.name, f]));

export const PACKAGES = [
  { id: "basic", name: "Basic", guests: "100 — 150", maxGuests: 150, tubs: 3, price: 1088, hours: 2,
    blurb: "Intimate weddings and smaller celebrations." },
  { id: "popular", name: "Popular", guests: "200 — 300", maxGuests: 300, tubs: 4, price: 1388, hours: 3, popular: true,
    blurb: "Our most-loved package for medium to large celebrations." },
  { id: "grand", name: "Grand", guests: "300+", maxGuests: Infinity, tubs: 5, price: 1688, hours: 3, storyCardsIncluded: true,
    blurb: "The full Wonkie experience, flavour story cards included." },
];

export const ALCOHOLIC_SURCHARGE = 100; // per alcoholic tub
export const EXTRA_TUB_PRICE = 180;
export const EXTRA_HOUR_PRICE = 20; // "Extra Labour/Hour" on the quote page
export const MAX_EXTRA_TUBS = 4;
export const MAX_EXTRA_HOURS = 3;

// PLACEHOLDER prices -- not on the current site.
export const UMBRELLA_PRICE = 80;
export const NAME_BOARD_PRICE = 60;
export const STORY_CARDS_PRICE = 50;

export function recommendPackage(guests) {
  const n = parseInt(guests, 10);
  if (!Number.isInteger(n) || n <= 0) return null;
  return (PACKAGES.find((p) => n <= p.maxGuests) || PACKAGES[2]).id;
}

export function computeTotals({ pkg, extraTubs, slots, umbrella, nameBoard, storyCards, extraHours }) {
  const base = pkg ? pkg.price : 0;
  const alcCount = slots.filter((f) => f && FLAVOUR_BY_NAME[f]?.alcoholic).length;
  const lines = [];
  if (pkg) lines.push({ label: `${pkg.name} package (${pkg.tubs} tubs)`, amount: base });
  if (extraTubs > 0) lines.push({ label: `Extra tubs x${extraTubs}`, amount: extraTubs * EXTRA_TUB_PRICE });
  if (alcCount > 0) lines.push({ label: `Alcoholic flavours x${alcCount}`, amount: alcCount * ALCOHOLIC_SURCHARGE });
  if (umbrella) lines.push({ label: "Cart umbrella", amount: UMBRELLA_PRICE });
  if (nameBoard) lines.push({ label: "Custom name board", amount: NAME_BOARD_PRICE });
  if (storyCards && !pkg?.storyCardsIncluded) lines.push({ label: "Flavour story cards", amount: STORY_CARDS_PRICE });
  if (extraHours > 0) lines.push({ label: `Extra service hour x${extraHours}`, amount: extraHours * EXTRA_HOUR_PRICE });
  const total = lines.reduce((s, l) => s + l.amount, 0);
  return { lines, total, alcCount };
}
