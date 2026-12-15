import { describe, expect, it } from "vitest";
import { formatReading, getScoreLabel, readingNumber } from "@/lib/surf-score";

describe("surf score wording", () => {
  it("rates a spot from its 1-10 score", () => {
    expect(getScoreLabel(8)).toBe("ÉPICO");
    expect(getScoreLabel(7)).toBe("BUENO");
    expect(getScoreLabel(4)).toBe("REGULAR");
    expect(getScoreLabel(3)).toBe("POBRE");
  });
});

describe("forecast readings", () => {
  it("shows real readings in Spanish format", () => {
    expect(formatReading("1.4m")).toBe("1,4 m");
    expect(formatReading("6 km/h")).toBe("6 km/h");
    expect(readingNumber("1.4m")).toBe(1.4);
  });

  it("never invents a value when the forecast has none", () => {
    expect(formatReading("N/D")).toBeNull();
    expect(formatReading(undefined)).toBeNull();
    expect(readingNumber("N/D")).toBeNull();
  });
});
