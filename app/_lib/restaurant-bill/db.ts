import { newItemError, withTotals } from "./rules";
import type { Guest, Item, NewItem } from "./types";

const ITEM_COUNT = 400;

const guests = [
  "Avery", "Blake", "Casey", "Devon", "Emery", "Finley",
  "Gray", "Harper", "Indy", "Jules", "Kai", "Logan",
].map((name, index) => ({ id: `g${String(index + 1).padStart(2, "0")}`, name }));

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

const itemId = (n: number) => `item-${String(n).padStart(4, "0")}`;

function seedItems(): Item[] {
  const rand = rng(7);
  const pick = (n: number) => Math.floor(rand() * n);
  return Array.from({ length: ITEM_COUNT }, (_, index) => {
    const dish = MENU[pick(MENU.length)];
    return {
      id: itemId(index + 1),
      guestId: guests[pick(guests.length)].id,
      name: dish.name,
      priceCents: dish.priceCents,
      paid: rand() < 0.35,
    };
  });
}

let items = seedItems();
let nextItemNumber = ITEM_COUNT + 1;

export function resetBill() {
  items = seedItems();
  nextItemNumber = ITEM_COUNT + 1;
}

export function listItems(limit?: number): Item[] {
  return limit ? items.slice(0, limit) : items;
}

export function listGuests(): Guest[] {
  return guests.map((guest) => withTotals(guest, items));
}

export function getGuest(id: string): Guest | undefined {
  const guest = guests.find((candidate) => candidate.id === id);
  return guest && withTotals(guest, items);
}

export function setPaid(id: string, paid: boolean): Item | undefined {
  const item = items.find((candidate) => candidate.id === id);
  if (item) item.paid = paid;
  return item;
}

// Someone pays at the counter or from another phone.
export function payRandom(): Item | undefined {
  const unpaid = items.filter((item) => !item.paid);
  const item = unpaid[Math.floor(Math.random() * unpaid.length)];
  if (item) item.paid = true;
  return item;
}

// Returns the new item, or a message saying what is wrong with the input.
export function createItem(input: NewItem): Item | string {
  const error = newItemError(input, guests);
  if (error) return error;
  const { guestId, name, priceCents } = input;
  const item: Item = { id: itemId(nextItemNumber++), guestId, name: name.trim(), priceCents, paid: false };
  items = [item, ...items];
  return item;
}
