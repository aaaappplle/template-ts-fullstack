import { describe, expect, it } from "vitest";
import { formatNoteDate } from "./format";

describe("formatNoteDate", () => {
  it("shows day, short month and year", () => {
    // Noon local time, so the date is the same in every time zone.
    expect(formatNoteDate(new Date(2026, 1, 3, 12).toISOString())).toBe("3 Feb 2026");
  });
});
