import type { Item } from "./types";

const GUEST_COUNT = 12;
const ITEM_COUNT = 400;

const MENU: { name: string; priceCents: number }[] = [
  { name: "Pad thai", priceCents: 1400 },
  { name: "Green curry", priceCents: 1500 },
  { name: "Spring rolls", priceCents: 700 },
  { name: "Thai iced tea", priceCents: 500 },
  { name: "Mango sticky rice", priceCents: 800 },
  { name: "Pho", priceCents: 1300 },
  { name: "Banh mi", priceCents: 1000 },
  { name: "Boba tea", priceCents: 600 },
  { name: "Dumplings", priceCents: 900 },
  { name: "Fried rice", priceCents: 1200 },
  { name: "Miso soup", priceCents: 400 },
  { name: "Edamame", priceCents: 600 },
  { name: "Ramen", priceCents: 1400 },
  { name: "Sushi roll", priceCents: 1300 },
  { name: "Gyoza", priceCents: 800 },
];

// Seeded, so everyone gets the same bill every time.
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seedItems(): Item[] {
  const rand = rng(7);
  const pick = (n: number) => Math.floor(rand() * n);
  return Array.from({ length: ITEM_COUNT }, (_, index) => {
    const dish = MENU[pick(MENU.length)];
    return {
      id: `item-${String(index + 1).padStart(4, "0")}`,
      guestId: `g${String(pick(GUEST_COUNT) + 1).padStart(2, "0")}`,
      name: dish.name,
      priceCents: dish.priceCents,
      paid: rand() < 0.35,
    };
  });
}

const items = seedItems();

export function listItems(limit?: number): Item[] {
  return limit ? items.slice(0, limit) : items;
}
