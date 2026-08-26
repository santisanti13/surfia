import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const VISIT_KEY = "surfia.visitId";
const ATTR_KEY = "surfia.attribution";

type Attribution = {
  visit_id: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  utm_term: string | null;
  referrer: string | null;
  landing_path: string;
};

/** Infers a channel from the referrer when no UTM tags are present. */
function inferSource(referrer: string): string | null {
  if (!referrer) return null;
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "");
    if (host.includes("instagram")) return "instagram";
    if (host.includes("tiktok")) return "tiktok";
    if (host.includes("youtube") || host.includes("youtu.be")) return "youtube";
    if (host.includes("twitter") || host === "t.co" || host === "x.com") return "x";
    if (host.includes("facebook") || host.includes("fb.")) return "facebook";
    if (host.includes("reddit")) return "reddit";
    if (host.includes("linkedin") || host === "lnkd.in") return "linkedin";
    if (host.includes("google")) return "google";
    if (host.includes("bing")) return "bing";
    if (host.includes("surfiaa.com")) return null;
    if (host.includes("lovable.app") || host.includes("lovableproject.com")) return null;
    return host;
  } catch {
    return null;
  }
}

function readStored(): Attribution | null {
  try {
    const raw = sessionStorage.getItem(ATTR_KEY);
    return raw ? (JSON.parse(raw) as Attribution) : null;
  } catch {
    return null;
  }
}

/**
 * Captures UTM parameters / referrer on the first page of a session,
 * persists them, and links the visit to the user once they sign in.
 */
export function useTrafficAttribution() {
  const location = useLocation();
  const { user } = useAuth();
  const captured = useRef(false);
  const linked = useRef<string | null>(null);

  // Capture once per session
  useEffect(() => {
    if (captured.current) return;
    captured.current = true;

    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(VISIT_KEY)) return;

    const params = new URLSearchParams(window.location.search);
    const referrer = document.referrer || "";
    const source = params.get("utm_source") || inferSource(referrer);
    const medium = params.get("utm_medium") || (source ? "referral" : null);

    // Nothing worth attributing: direct visit with no referrer
    if (!source && !referrer) {
      sessionStorage.setItem(VISIT_KEY, "direct");
      return;
    }

    const visitId =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

    const attribution: Attribution = {
      visit_id: visitId,
      utm_source: source,
      utm_medium: medium,
      utm_campaign: params.get("utm_campaign"),
      utm_content: params.get("utm_content"),
      utm_term: params.get("utm_term"),
      referrer: referrer || null,
      landing_path: window.location.pathname,
    };

    sessionStorage.setItem(VISIT_KEY, visitId);
    sessionStorage.setItem(ATTR_KEY, JSON.stringify(attribution));

    void supabase
      .from("traffic_attribution")
      .insert(attribution)
      .then(({ error }) => {
        if (error) console.warn("attribution insert failed", error.message);
      });
  }, [location.pathname]);

  // Attach the visit to the account once the user signs in / signs up
  useEffect(() => {
    if (!user) return;
    if (linked.current === user.id) return;

    const stored = readStored();
    if (!stored) return;

    linked.current = user.id;
    void supabase
      .from("traffic_attribution")
      .update({ user_id: user.id })
      .eq("visit_id", stored.visit_id)
      .is("user_id", null)
      .then(({ error }) => {
        if (error) console.warn("attribution link failed", error.message);
      });
  }, [user]);
}

export default useTrafficAttribution;
