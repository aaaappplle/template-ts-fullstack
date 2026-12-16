import { describe, expect, it } from "vitest";
import { formatNoteDate } from "./format";

describe("formatNoteDate", () => {
  it("shows day, short month and year", () => {
    expect(formatNoteDate("2026-02-03T12:00:00.000Z")).toBe("3 Feb 2026");
  });
});
