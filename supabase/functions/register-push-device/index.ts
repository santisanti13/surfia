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
    // A token already registered by another account is never reassigned: the
    // caller cannot prove the device is theirs, so the app must mint a new one.
    const { data: existing, error: lookupError } = await admin
      .from("push_devices").select("id,user_id").eq("token", body.token).limit(1);
    if (lookupError) {
      console.error("push device lookup failed:", lookupError.message);
      return json({ error: "Could not register device" }, 500);
    }
    const current = existing?.[0];
    if (current && current.user_id !== userId) return json({ error: "token_in_use" }, 409);

    const { error } = current
      ? await admin.from("push_devices")
        .update({ device_label: deviceLabel, updated_at: now, last_seen_at: now })
        .eq("id", current.id).eq("user_id", userId)
      : await admin.from("push_devices").insert({
        user_id: userId,
        token: body.token,
        platform: "web",
        device_label: deviceLabel,
        updated_at: now,
        last_seen_at: now,
      });
    if (error?.code === "23505") return json({ error: "token_in_use" }, 409);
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
