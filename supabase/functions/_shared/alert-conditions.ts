export interface SurfAlertRule {
  minWaveHeight: number | null;
  maxWindSpeed: number | null;
  preferredWindDirection: string | null;
}

export interface CurrentSurfConditions {
  waveHeight?: number;
  windSpeed?: number;
  windDirection?: number;
}

export function windDirection8(degrees?: number): string | null {
  if (degrees == null || !Number.isFinite(degrees)) return null;
  const directions = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return directions[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

export function matchesSurfAlert(
  rule: SurfAlertRule,
  conditions: CurrentSurfConditions,
): boolean {
  const { waveHeight, windSpeed } = conditions;
  if (waveHeight == null || windSpeed == null) return false;
  if (!Number.isFinite(waveHeight) || !Number.isFinite(windSpeed)) return false;

  const windKmh = windSpeed * 3.6;
  if (waveHeight < (rule.minWaveHeight ?? 0)) return false;
  if (windKmh > (rule.maxWindSpeed ?? Number.POSITIVE_INFINITY)) return false;

  const preferred = rule.preferredWindDirection?.trim().toUpperCase();
  if (preferred && windDirection8(conditions.windDirection) !== preferred) return false;
  return true;
}
