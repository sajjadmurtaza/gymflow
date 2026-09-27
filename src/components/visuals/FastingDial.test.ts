import { describe, expect, it } from "vitest";
import { dialTurn, ringPoint, zoneColor } from "@/components/visuals/FastingDial";

function distance(point: { x: number; y: number }): number {
  return Math.hypot(point.x - 60, point.y - 60);
}

describe("fasting marker", () => {
  it("keeps the head on the ring at the start, the middle, and the end", () => {
    expect(ringPoint(0)).toEqual({ x: 60, y: 16 });
    expect(distance(ringPoint(0.25))).toBeCloseTo(44, 1);
    expect(ringPoint(0.25).x).toBeGreaterThan(60);
    expect(ringPoint(0.5).y).toBeGreaterThan(60);
    expect(distance(ringPoint(1))).toBeCloseTo(44, 1);
    expect(ringPoint(dialTurn(0, 0.5))).toEqual({ x: 60, y: 16 });
    expect(distance(ringPoint(dialTurn(1, 12 / 24)))).toBeCloseTo(44, 1);
  });

  it("clamps a fast that has not started, has finished, or has a bad number", () => {
    expect(dialTurn(-1, 0.5)).toBe(0);
    expect(dialTurn(2, 0.5)).toBe(0.5);
    expect(dialTurn(0.5, 0)).toBeCloseTo(0.025);
    expect(dialTurn(0.5, 2)).toBeCloseTo(0.475);
    expect(dialTurn(Number.NaN, 0.5)).toBe(0);
    expect(dialTurn(0.5, Number.NaN)).toBeCloseTo(0.25);
  });

  it("keeps an eating window moving after the fast, still on the ring", () => {
    const turn = dialTurn(0.26, 0.5, "eating");
    expect(turn).toBeGreaterThan(0.5);
    expect(turn).toBeLessThan(1);
    const head = ringPoint(turn);
    const arrow = ringPoint(turn + 24 / 360);
    expect(distance(head)).toBeCloseTo(44, 1);
    expect(distance(arrow)).toBeCloseTo(44, 1);
    expect(Math.hypot(arrow.x - head.x, arrow.y - head.y)).toBeLessThan(20);
    expect(Math.hypot(arrow.x - head.x, arrow.y - head.y)).toBeGreaterThan(4);
  });

  it("colors a short fast green and a long fast green, then yellow, then red", () => {
    expect(zoneColor(0.9, 4)).toBe("early");
    expect(zoneColor(0.2, 14)).toBe("early");
    expect(zoneColor(0.5, 14)).toBe("mid");
    expect(zoneColor(0.9, 14)).toBe("deep");
    expect(zoneColor(0.99, 1)).toBe("early");
    expect(zoneColor(0.2, 16)).toBe("early");
    expect(zoneColor(0.5, 16)).toBe("mid");
    expect(zoneColor(0.9, 16)).toBe("deep");
    expect(zoneColor(1, 23)).toBe("deep");
  });
});
