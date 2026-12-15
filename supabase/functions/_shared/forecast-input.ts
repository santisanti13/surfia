// Validation for the public forecast endpoints. Pure module (no Deno APIs) so
// it can be unit-tested from the app's test suite.

// AEMET beach ids are short numeric codes; anything else never reaches AEMET.
export const PLAYA_ID_RE = /^\d{5,8}$/;

// Mainland Spain, Balearics, Canaries, Ceuta and Melilla.
const SPAIN_BOUNDS = { minLat: 27, maxLat: 44.5, minLng: -18.5, maxLng: 4.7 };

export function isInsideSpain(lat: number, lng: number): boolean {
  return lat >= SPAIN_BOUNDS.minLat && lat <= SPAIN_BOUNDS.maxLat &&
    lng >= SPAIN_BOUNDS.minLng && lng <= SPAIN_BOUNDS.maxLng;
}

export type ForecastInput =
  | { ok: true; playaId: string | null; lat: number | null; lng: number | null }
  | { ok: false; error: string };

export function parseForecastInput(body: unknown): ForecastInput {
  const b = (body && typeof body === "object" ? body : {}) as Record<string, unknown>;

  let playaId: string | null = null;
  if (b.playa_id != null) {
    if (typeof b.playa_id !== "string" || !PLAYA_ID_RE.test(b.playa_id)) {
      return { ok: false, error: "invalid playa_id" };
    }
    playaId = b.playa_id;
  }

  let lat: number | null = null;
  let lng: number | null = null;
  if (b.lat != null || b.lng != null) {
    if (typeof b.lat !== "number" || typeof b.lng !== "number" ||
      !Number.isFinite(b.lat) || !Number.isFinite(b.lng) || !isInsideSpain(b.lat, b.lng)) {
      return { ok: false, error: "invalid coordinates" };
    }
    lat = b.lat;
    lng = b.lng;
  }

  if (!playaId && lat == null) return { ok: false, error: "playa_id or lat/lng required" };
  return { ok: true, playaId, lat, lng };
}
