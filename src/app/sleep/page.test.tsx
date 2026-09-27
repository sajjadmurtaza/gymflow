/** @vitest-environment jsdom */
import "fake-indexeddb/auto";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ href, children }: { href: string; children: React.ReactNode }) => <a href={href}>{children}</a>,
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/en/sleep" }));

import SleepPage from "@/app/sleep/page";
import { db } from "@/db";
import { dayKey } from "@/services/day";
import { loadSleepCheckin } from "@/services/lifestyle";

describe("sleep check-in", () => {
  beforeEach(async () => {
    await db.sleepCheckins.clear();
  });

  it("logs a chosen range without treating it as a recovery score", async () => {
    render(<SleepPage />);
    fireEvent.click(screen.getByRole("button", { name: "7–8h" }));
    fireEvent.click(screen.getByRole("button", { name: "Rested" }));
    fireEvent.click(screen.getByRole("button", { name: "Log sleep" }));
    expect(await screen.findByText("7+ hours")).toBeTruthy();
    const saved = await loadSleepCheckin(dayKey());
    expect(saved?.durationMinutes).toBe(420);
    expect(saved?.quality).toBe("rested");
    expect(saved && "sevenHoursMet" in saved).toBe(false);
  });
});
