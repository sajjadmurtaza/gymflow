import { describe, expect, it } from "vitest";
import { wellbeingLayout } from "./wellbeingLayout";

describe("wellbeingLayout", () => {
  it("gives a single card the full row", () => {
    expect(wellbeingLayout(0, 1)).toBe("wide");
  });

  it("keeps even counts in equal columns", () => {
    expect([0, 1, 2, 3].map((index) => wellbeingLayout(index, 4))).toEqual(["tile", "tile", "tile", "tile"]);
    expect([0, 1, 2, 3, 4, 5].map((index) => wellbeingLayout(index, 6))).toEqual([
      "tile",
      "tile",
      "tile",
      "tile",
      "tile",
      "tile",
    ]);
  });

  it("lets only the last card span when the count is odd", () => {
    expect([0, 1, 2].map((index) => wellbeingLayout(index, 3))).toEqual(["tile", "tile", "wide"]);
    expect([0, 1, 2, 3, 4].map((index) => wellbeingLayout(index, 5))).toEqual(["tile", "tile", "tile", "tile", "wide"]);
    expect([0, 1, 2, 3, 4, 5, 6].map((index) => wellbeingLayout(index, 7))).toEqual([
      "tile",
      "tile",
      "tile",
      "tile",
      "tile",
      "tile",
      "wide",
    ]);
  });
});
