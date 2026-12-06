// Data + pricing for the interactive cart builder (/cart).
// Mirrors the approved cart-builder design prototype.

export const WHATSAPP_NUMBER = "60164897728";

export const PACKAGES = {
  basic: { id: "basic", name: "Basic", price: 1088, tubs: 3, hrs: 2, pax: "100–150 pax", scoopers: 1 },
  popular: { id: "popular", name: "Popular", price: 1388, tubs: 4, hrs: 3, pax: "200–300 pax", scoopers: 2 },
  grand: { id: "grand", name: "Grand", price: 1688, tubs: 5, hrs: 3, pax: "300+ pax", scoopers: 2 },
};

export const FLAVOURS = [
  { id: "vanilla", name: "French Vanilla", color: "#F6E7B8" },
  { id: "choc", name: "Dark Choc Honeycomb", color: "#6B3E26" },
  { id: "matcha", name: "Matcha", color: "#9DBF7A" },
  { id: "earl", name: "Earl Grey Brownie", color: "#B8A28E" },
  { id: "oolong", name: "Chocolate Oolong", color: "#7A5236" },
  { id: "lemon", name: "Lemon Basil Sorbet", color: "#EAF08A" },
  { id: "cnc", name: "Cookies & Cream", color: "#E4DED4" },
  { id: "caramel", name: "Salted Caramel Chips", color: "#D9A55B" },
  { id: "rum", name: "Rum & Raisins", color: "#E8D3B0", boozy: true },
  { id: "whiskey", name: "Smoked Choc Whiskey", color: "#4E2C1E", boozy: true },
  { id: "baileys", name: "Baileys Cookies", color: "#CDB396", boozy: true },
  { id: "tira", name: "Tiramisu", color: "#C49A6C", boozy: true },
  { id: "gin", name: "Yogurt Roku Gin", color: "#F3F1E8", boozy: true },
  { id: "apple", name: "Apple & Wine", color: "#E7B9A6", boozy: true },
];
export const FLAVOUR_BY_ID = Object.fromEntries(FLAVOURS.map((f) => [f.id, f]));

export const UMBRELLA_PRICE = 100;
export const BOARD_PRICE = 100;
export const EXTRA_TUB_PRICE = 180; // non-alcoholic 5L tub
export const EXTRA_TUB_BOOZY_PRICE = 280; // = 180 + 100 boozy
export const BOOZY_UPGRADE = 100; // per boozy tub already in the package
export const CONE_PRICE = 1.5;
export const MAX_EXTRA_TUBS = 4;
export const MAX_CONES = 3000;
export const CONE_STEP = 50;

export const fmt = (n) =>
  n % 1
    ? n.toLocaleString("en-MY", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : n.toLocaleString("en-MY");

export const scooperText = (n) => n + (n > 1 ? " scoopers" : " scooper");

export function computeCart({ pkgId, picks, extra, umbrella, board, cones }) {
  const pk = PACKAGES[pkgId];
  const cap = pk.tubs + extra;
  const chosen = picks.slice(0, cap);
  const boozyN = chosen.filter((id) => FLAVOUR_BY_ID[id].boozy).length;
  const exA = Math.min(boozyN, extra);
  const exN = extra - exA;
  const up = boozyN - exA;

  const lines = [{ label: `${pk.name} package · ${pk.tubs} tubs`, amt: fmt(pk.price) }];
  let total = pk.price;
  if (exN) { lines.push({ label: `${exN} × extra 5L tub (non-alcoholic)`, amt: fmt(exN * EXTRA_TUB_PRICE) }); total += exN * EXTRA_TUB_PRICE; }
  if (exA) { lines.push({ label: `${exA} × extra 5L tub (alcoholic)`, amt: fmt(exA * EXTRA_TUB_BOOZY_PRICE) }); total += exA * EXTRA_TUB_BOOZY_PRICE; }
  if (up) { lines.push({ label: `${up} × boozy upgrade on package tub`, amt: fmt(up * BOOZY_UPGRADE) }); total += up * BOOZY_UPGRADE; }
  if (umbrella) { lines.push({ label: "Cart umbrella", amt: fmt(UMBRELLA_PRICE) }); total += UMBRELLA_PRICE; }
  if (board) { lines.push({ label: "Custom board", amt: fmt(BOARD_PRICE) }); total += BOARD_PRICE; }
  if (cones) { lines.push({ label: `${cones} cones × RM1.50`, amt: fmt(cones * CONE_PRICE) }); total += cones * CONE_PRICE; }

  return { pk, cap, chosen, lines, total, deposit: Math.round(total / 2) };
}
