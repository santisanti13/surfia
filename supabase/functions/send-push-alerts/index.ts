import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { authenticateCronRequest } from "../_shared/cron-auth.ts";
import { fetchOpenMeteoHours, degToCompass } from "../_shared/stormglass.ts";
import { matchesSurfAlert } from "../_shared/alert-conditions.ts";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/firebase_messaging";
const COOLDOWN_MS = 6 * 60 * 60 * 1000;
const APP_ORIGIN = "https://surfiaa.com";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json" },
});

interface AlertRow {
  id: string;
  user_id: string;
  spot_id: string;
  min_wave_height: number | null;
  max_wind_speed: number | null;
  preferred_wind_direction: string | null;
}

interface SpotRow { id: string; name: string; lat: number; lng: number }
interface DeviceRow { id: string; user_id: string; token: string }

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  const denied = authenticateCronRequest(req);
  if (denied) return denied;

  const lovableKey = Deno.env.get("LOVABLE_API_KEY");
  const connectionKey = Deno.env.get("FIREBASE_MESSAGING_API_KEY");
  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!lovableKey || !connectionKey || !supabaseUrl || !serviceKey) {
    return json({ error: "Push server configuration is incomplete" }, 500);
  }

  const supabase = createClient(supabaseUrl, serviceKey);
  let sent = 0;
  let matched = 0;
  let staleDevices = 0;
  let failed = 0;

  try {
    const { data: alerts, error: alertsError } = await supabase
      .from("user_alerts")
      .select("id,user_id,spot_id,min_wave_height,max_wind_speed,preferred_wind_direction")
      .eq("is_active", true)
      .limit(1000);
    if (alertsError) throw alertsError;
    if (!alerts?.length) return json({ sent: 0, matched: 0, message: "No active alerts" });

    const userIds = [...new Set((alerts as AlertRow[]).map((alert) => alert.user_id))];
    const spotIds = [...new Set((alerts as AlertRow[]).map((alert) => alert.spot_id))];
    const [{ data: devices, error: devicesError }, { data: spots, error: spotsError }] = await Promise.all([
      supabase.from("push_devices").select("id,user_id,token").in("user_id", userIds),
      supabase.from("surf_spots").select("id,name,lat,lng").in("id", spotIds),
    ]);
    if (devicesError) throw devicesError;
    if (spotsError) throw spotsError;
    if (!devices?.length) return json({ sent: 0, matched: 0, message: "No registered devices" });

    const devicesByUser = new Map<string, DeviceRow[]>();
    for (const device of devices as DeviceRow[]) {
      devicesByUser.set(device.user_id, [...(devicesByUser.get(device.user_id) ?? []), device]);
    }
    const spotsById = new Map((spots as SpotRow[]).map((spot) => [spot.id, spot]));
    const weatherCache = new Map<string, Awaited<ReturnType<typeof fetchOpenMeteoHours>>>();
    const cutoff = new Date(Date.now() - COOLDOWN_MS).toISOString();

    for (const alert of alerts as AlertRow[]) {
      const alertDevices = devicesByUser.get(alert.user_id) ?? [];
      const spot = spotsById.get(alert.spot_id);
      if (!alertDevices.length || !spot) continue;

      if (!weatherCache.has(spot.id)) {
        weatherCache.set(spot.id, await fetchOpenMeteoHours(spot.lat, spot.lng, 1));
      }
      const current = weatherCache.get(spot.id)?.[0];
      if (!current || !matchesSurfAlert({
        minWaveHeight: alert.min_wave_height,
        maxWindSpeed: alert.max_wind_speed,
        preferredWindDirection: alert.preferred_wind_direction,
      }, current)) continue;
      matched += 1;

      // Claim the alert atomically so overlapping scheduled runs cannot notify twice.
      await supabase.from("push_alert_states").upsert(
        { alert_id: alert.id, last_sent_at: null },
        { onConflict: "alert_id", ignoreDuplicates: true },
      );
      const claimedAt = new Date().toISOString();
      const { data: claim, error: claimError } = await supabase
        .from("push_alert_states")
        .update({ last_sent_at: claimedAt })
        .eq("alert_id", alert.id)
        .or(`last_sent_at.is.null,last_sent_at.lt.${cutoff}`)
        .select("alert_id,last_sent_at");
      if (claimError) throw claimError;
      if (!claim?.length) continue;

      let delivered = 0;
      for (const device of alertDevices) {
        const response = await fetch(`${GATEWAY_URL}/v1/projects/_/messages:send`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${lovableKey}`,
            "X-Connection-Api-Key": connectionKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: {
              token: device.token,
              data: {
                title: `Buenas condiciones en ${spot.name}`,
                body: `Olas de ${current.waveHeight?.toFixed(1)} m · viento ${Math.round((current.windSpeed ?? 0) * 3.6)} km/h ${degToCompass(current.windDirection)}`,
                path: `/spots?spot=${spot.id}`,
                alertId: alert.id,
              },
              webpush: {
                headers: { Urgency: "high" },
                fcm_options: { link: `${APP_ORIGIN}/spots?spot=${spot.id}` },
              },
            },
          }),
        });
        if (response.ok) {
          delivered += 1;
          sent += 1;
          continue;
        }

        failed += 1;
        const errorBody = await response.text();
        console.error(`FCM send failed [${response.status}]: ${errorBody}`);
        if (response.status === 404 || (response.status === 400 && /UNREGISTERED|INVALID_ARGUMENT/.test(errorBody))) {
          await supabase.from("push_devices").delete().eq("id", device.id);
          staleDevices += 1;
        }
      }

      if (delivered === 0) {
        // Release the claim so a temporary gateway failure can be retried next run.
        await supabase.from("push_alert_states")
          .update({ last_sent_at: null })
          .eq("alert_id", alert.id)
          .eq("last_sent_at", claimedAt);
      }
    }

    return json({ sent, matched, failed, staleDevices });
  } catch (error) {
    console.error("send-push-alerts:", error instanceof Error ? error.message : "error");
    return json({ error: "Could not process push alerts", sent, matched, failed }, 500);
  }
});
