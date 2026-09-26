/** @vitest-environment jsdom */
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({ path: "/de/program" as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.path }));

import { localeFromPath, prefixedPath, useCopy, useLocale } from "@/i18n/client";

describe("client locale", () => {
  it("reads the locale from the path and prefixes links", () => {
    expect(localeFromPath("")).toBe("en");
    expect(localeFromPath("/")).toBe("en");
    expect(localeFromPath("/ja/workout")).toBe("ja");
    expect(prefixedPath("ar", "/")).toBe("/ar");
    expect(prefixedPath("ar", "/gym")).toBe("/ar/gym");
    const { result } = renderHook(() => useCopy());
    expect(useLocale()).toBe("de");
    expect(result.current.href("/progress")).toBe("/de/progress");
    expect(result.current.guide.chest.length).toBeGreaterThan(0);
    nav.path = null;
    expect(useLocale()).toBe("en");
  });
});
