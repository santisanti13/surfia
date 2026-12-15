import { describe, expect, it } from "vitest";
import { matchesSurfAlert, windDirection8 } from "../../supabase/functions/_shared/alert-conditions";
import { senderIdFromAppId } from "@/lib/firebase-push";

describe("matchesSurfAlert", () => {
  const rule = { minWaveHeight: 1, maxWindSpeed: 25, preferredWindDirection: null };

  it("accepts waves of 1.5 m and wind of 18 km/h for a 1 m / 25 km/h alert", () => {
    expect(matchesSurfAlert(rule, { waveHeight: 1.5, windSpeed: 5, windDirection: 225 })).toBe(true);
  });

  it("rejects waves below the configured one-metre minimum", () => {
    expect(matchesSurfAlert(rule, { waveHeight: 0.9, windSpeed: 5 })).toBe(false);
  });

  it("rejects 36 km/h wind when the maximum is 25 km/h", () => {
    expect(matchesSurfAlert(rule, { waveHeight: 1.5, windSpeed: 10 })).toBe(false);
  });

  it("honours a preferred south-west wind direction", () => {
    const southWestRule = { ...rule, preferredWindDirection: "SW" };
    expect(matchesSurfAlert(southWestRule, { waveHeight: 1.5, windSpeed: 5, windDirection: 225 })).toBe(true);
    expect(matchesSurfAlert(southWestRule, { waveHeight: 1.5, windSpeed: 5, windDirection: 0 })).toBe(false);
  });

  it("does not notify when live weather values are missing", () => {
    expect(matchesSurfAlert(rule, { waveHeight: undefined, windSpeed: 5 })).toBe(false);
  });
});

describe("Firebase web configuration", () => {
  it("extracts the messaging sender ID from the Firebase web app ID", () => {
    expect(senderIdFromAppId("1:123456789:web:abc123")).toBe("123456789");
    expect(senderIdFromAppId("invalid")).toBe("");
  });

  it("maps 225 degrees to south-west", () => {
    expect(windDirection8(225)).toBe("SW");
  });
});
