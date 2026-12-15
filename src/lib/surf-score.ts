/** Shared wording for the 1-10 surf score, so every screen rates a spot the same way. */
export function getScoreLabel(score: number): string {
  if (score >= 8) return "ÉPICO";
  if (score >= 6) return "BUENO";
  if (score >= 4) return "REGULAR";
  return "POBRE";
}

/** "1.4m" -> "1,4 m", "15.1°C" -> "15,1 °C". Returns null for missing or "N/D" values. */
export function formatReading(value: string | null | undefined): string | null {
  if (!value) return null;
  const match = /^\s*(-?\d+(?:[.,]\d+)?)\s*(.*)$/.exec(value);
  if (!match) return null;
  const unit = match[2].trim();
  return `${match[1].replace(".", ",")}${unit ? ` ${unit}` : ""}`;
}

/** Numeric part of a reading such as "1.4m"; null when there is none. */
export function readingNumber(value: string | null | undefined): number | null {
  const match = /-?\d+(?:[.,]\d+)?/.exec(value ?? "");
  if (!match) return null;
  const n = Number(match[0].replace(",", "."));
  return Number.isFinite(n) ? n : null;
}
