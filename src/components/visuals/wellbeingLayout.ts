export type WellbeingLayout = "tile" | "wide";

/** Odd counts give the last card the full row. Even counts stay two equal columns. */
export function wellbeingLayout(index: number, count: number): WellbeingLayout {
  if (count <= 1) return "wide";
  if (count % 2 === 1 && index === count - 1) return "wide";
  return "tile";
}
