import { describe, expect, it } from "vitest";
import { parseForecastInput } from "../../supabase/functions/_shared/forecast-input";
import { sanitizeSearchTerm } from "@/lib/mcp/filters";
import { photoStoragePath } from "@/components/spots/SpotPhotos";

describe("parseForecastInput", () => {
  it("accepts coordinates on the Spanish coast", () => {
    expect(parseForecastInput({ lat: 43.29, lng: -2.17 })).toEqual({ ok: true, playaId: null, lat: 43.29, lng: -2.17 });
  });

  it("rejects coordinates outside Spain", () => {
    expect(parseForecastInput({ lat: 21.66, lng: -158.05 }).ok).toBe(false);
  });

  it("rejects beach ids that are not a numeric AEMET code", () => {
    expect(parseForecastInput({ playa_id: "../../admin" }).ok).toBe(false);
    expect(parseForecastInput({ playa_id: "2006903" }).ok).toBe(true);
  });

  it("treats a null beach id as absent", () => {
    expect(parseForecastInput({ playa_id: null, lat: 36.3, lng: -6.1 }).ok).toBe(true);
    expect(parseForecastInput({ playa_id: null }).ok).toBe(false);
  });
});

describe("sanitizeSearchTerm", () => {
  it("removes filter syntax so a search cannot add conditions", () => {
    expect(sanitizeSearchTerm('x%,approved.eq.false),or(name.ilike.*"')).toBe("x approved.eq.false or name.ilike.");
  });

  it("keeps a normal beach name intact", () => {
    expect(sanitizeSearchTerm("  El Palmar ")).toBe("El Palmar");
  });
});

describe("photoStoragePath", () => {
  it("extracts the file path from an old public link", () => {
    expect(photoStoragePath("https://x.supabase.co/storage/v1/object/public/spot-photos/u1/s1/1.jpg")).toBe("u1/s1/1.jpg");
  });

  it("keeps a stored file path as is", () => {
    expect(photoStoragePath("u1/s1/2.png")).toBe("u1/s1/2.png");
  });
});
