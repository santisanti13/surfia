import { describe, it, expect } from "vitest";
import { isPreviewHostname } from "@/lib/pwa";

describe("isPreviewHostname", () => {
  it("refuses the service worker on Lovable editor previews", () => {
    expect(isPreviewHostname("id-preview--000dd77c-ca2e-43dd-a418-849c33a24849.lovable.app")).toBe(true);
    expect(isPreviewHostname("preview-2--000dd77c-ca2e-43dd-a418-849c33a24849.lovable.app")).toBe(true);
    expect(isPreviewHostname("project--abc123-dev.lovable.app")).toBe(true);
  });

  it("keeps the published app and the custom domain eligible", () => {
    expect(isPreviewHostname("surfia.lovable.app")).toBe(false);
    expect(isPreviewHostname("project--abc123.lovable.app")).toBe(false);
    expect(isPreviewHostname("surfiaa.com")).toBe(false);
    expect(isPreviewHostname("www.surfiaa.com")).toBe(false);
  });
});
