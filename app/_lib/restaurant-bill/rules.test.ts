// @vitest-environment node
import { describe, expect, it } from "vitest";
import { flakyFailuresAfter, newItemError, withTotals } from "./rules";
import type { Item } from "./types";

const avery = { id: "g01", name: "Avery" };
const item = (guestId: string, priceCents: number, paid: boolean): Item => ({ id: `${guestId}-${priceCents}`, guestId, name: "Pho", priceCents, paid });

describe("withTotals", () => {
  it("counts all of the guest's items and adds up the unpaid ones", () => {
    const items = [item("g01", 1300, false), item("g01", 700, false), item("g01", 500, true)];
    expect(withTotals(avery, items)).toEqual({ ...avery, itemCount: 3, owesCents: 2000 });
  });

  it("leaves out other guests' items", () => {
    expect(withTotals(avery, [item("g02", 1300, false)])).toEqual({ ...avery, itemCount: 0, owesCents: 0 });
  });
});

describe("newItemError", () => {
  it("accepts a named item with a price for a known guest", () => {
    expect(newItemError({ guestId: "g01", name: "Pho", priceCents: 1300 }, [avery])).toBeNull();
  });

  it("refuses a price that is not a whole number of cents", () => {
    expect(newItemError({ guestId: "g01", name: "Pho", priceCents: 12.5 }, [avery])).toBe("Price must be positive");
  });
});

describe("flakyFailuresAfter", () => {
  it("counts another failure on a low roll", () => {
    expect(flakyFailuresAfter(1, 0)).toBe(2);
  });

  it("gets through and starts over on a high roll", () => {
    expect(flakyFailuresAfter(1, 0.9)).toBe(0);
  });

  it("never fails three times in a row", () => {
    expect(flakyFailuresAfter(2, 0)).toBe(0);
  });
});
