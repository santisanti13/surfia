import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) return json({ error: "Unauthorized" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: "Server configuration error" }, 500);

    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const tokenJwt = authHeader.replace("Bearer ", "");
    const { data: claimsData, error: claimsError } = await authClient.auth.getClaims(tokenJwt);
    const userId = claimsData?.claims?.sub as string | undefined;
    if (claimsError || !userId) return json({ error: "Unauthorized" }, 401);

    const body = await req.json().catch(() => ({})) as { token?: unknown; deviceLabel?: unknown };
    if (typeof body.token !== "string" || body.token.length < 50 || body.token.length > 4096 || /[\u0000-\u001f]/.test(body.token)) {
      return json({ error: "Invalid device token" }, 400);
    }
    const deviceLabel = typeof body.deviceLabel === "string" ? body.deviceLabel.trim().slice(0, 80) : null;
    const now = new Date().toISOString();

    const admin = createClient(supabaseUrl, serviceKey);
    const { error } = await admin.from("push_devices").upsert({
      user_id: userId,
      token: body.token,
      platform: "web",
      device_label: deviceLabel,
      updated_at: now,
      last_seen_at: now,
    }, { onConflict: "token" });
    if (error) {
      console.error("push device registration failed:", error.message);
      return json({ error: "Could not register device" }, 500);
    }
    return json({ registered: true });
  } catch (error) {
    console.error("register-push-device:", error instanceof Error ? error.message : "error");
    return json({ error: "Could not register device" }, 500);
  }
});
