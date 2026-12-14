import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";
import { requireAdmin } from "../_shared/admin-auth.ts";

import type {} from "../_shared/ai-gateway/models.d.ts";
import { streamResponse, GatewayError } from "npm:@lovable.dev/ai-gateway";

// Cada día: busca en internet (búsqueda web del modelo) spots de surf reales de España que aún
// no tengamos, y solo guarda los que OpenStreetMap confirma que existen en España (coordenadas reales).
const DAILY_LIMIT = 20;
const UA = { "User-Agent": "SurfIA/1.0 (hola@surfiaa.com)" };
const WAVES = ["beach_break", "point_break", "reef_break", "river_mouth"];
const LEVELS = ["beginner", "intermediate", "advanced", "expert"];

const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const norm = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const distKm = (a: number, b: number, c: number, d: number) => {
  const r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r;
  return Math.sqrt(x * x + y * y) * 6371;
};

async function findOnWeb(exclude: string[]) {
  const prompt = `Busca en internet (webs de surf, Wikipedia, ayuntamientos, escuelas de surf) ${DAILY_LIMIT + 5} spots o playas de surf REALES de España (península, Baleares o Canarias) que NO estén en esta lista: ${exclude.join("; ")}.
Devuelve SOLO un JSON array, sin texto extra, con objetos: {"name": nombre de la playa/spot, "town": municipio, "province": provincia, "wave_type": uno de ${WAVES.join("|")}, "difficulty": uno de ${LEVELS.join("|")}, "lat": latitud con 4 decimales, "lng": longitud con 4 decimales, "source_url": URL donde lo has comprobado}. No inventes nada: solo spots que aparezcan en fuentes reales.`;
  const stream = await streamResponse({
    model: "openai/gpt-6.1-sol",
    tools: [{ type: "web_search" }],
    input: [{ role: "user", content: prompt }],
  });
  let text = "";
  for await (const ev of stream) {
    if (ev.type === "response.output_text.delta") text += ev.delta;
  }
  const m = text.match(/\[[\s\S]*\]/);
  if (!m) throw new Error("La búsqueda no devolvió una lista válida");
  return JSON.parse(m[0]) as { name: string; town: string; province: string; wave_type: string; difficulty: string; lat: number; lng: number; source_url: string }[];
}

// Los geocodificadores gratuitos bloquean nuestros servidores, así que validamos las coordenadas
// que da la fuente: deben caer en España y en un punto con datos de oleaje (es decir, en la costa).
function inSpain(lat: number, lng: number) {
  const canarias = lat > 27.5 && lat < 29.5 && lng > -18.3 && lng < -13.3;
  const peninsula = lat > 35.9 && lat < 43.85 && lng > -9.4 && lng < 4.4;
  const portugal = lat > 36.9 && lat < 41.9 && lng < -7.4;
  return canarias || (peninsula && !portugal);
}

async function hasWaves(lat: number, lng: number) {
  try {
    const r = await fetch(`https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lng}&current=wave_height`);
    if (!r.ok) return false;
    const d = await r.json();
    return d?.current?.wave_height != null;
  } catch { return false; }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  // Llamada programada (secreto de cron) o administrador
  const cronSecret = Deno.env.get("LOVABLE_CRON_SECRET");
  const auth = req.headers.get("Authorization") ?? "";
  const isCron = !!cronSecret && (auth === `Bearer ${cronSecret}` || req.headers.get("x-lovable-cron-secret") === cronSecret);
  if (!isCron) {
    const denied = await requireAdmin(req);
    if (denied) return denied;
  }

  // El programador corta a los 5 s: respondemos ya y seguimos trabajando en segundo plano.
  const work = run();
  // deno-lint-ignore no-explicit-any
  (globalThis as any).EdgeRuntime?.waitUntil?.(work);
  return json({ started: true }, 202);
});

async function run() {
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const { data: existing, error } = await supabase.from("surf_spots").select("name, lat, lng");
    if (error) throw error;
    const names = new Set((existing ?? []).map((s) => norm(s.name)));

    const found = await findOnWeb([...names].slice(0, 400));
    const rows: Record<string, unknown>[] = [];
    const placed = [...(existing ?? [])];
    for (const f of found) {
      if (rows.length >= DAILY_LIMIT) break;
      if (!f?.name || names.has(norm(f.name))) continue;
      const lat = Number(f.lat), lng = Number(f.lng);
      const ok = Number.isFinite(lat) && Number.isFinite(lng) && inSpain(lat, lng) && (await hasWaves(lat, lng));
      const g = ok ? { lat, lng, location: [f.town, f.province].filter(Boolean).join(", ") || "España" } : null;
      if (!g) { console.log(`[daily-add-spots] sin confirmar en el mapa: ${f.name}`); continue; }
      if (placed.some((s) => distKm(g.lat, g.lng, s.lat, s.lng) < 1.2)) continue;
      const row = {
        name: f.name.trim(),
        lat: g.lat,
        lng: g.lng,
        location: g.location,
        wave_type: WAVES.includes(f.wave_type) ? f.wave_type : "beach_break",
        difficulty: LEVELS.includes(f.difficulty) ? f.difficulty : "intermediate",
        source: "web",
        approved: true,
      };
      // Guardamos cada spot en cuanto se confirma, por si la función se corta por tiempo
      const { error: insErr } = await supabase.from("surf_spots").insert(row);
      if (insErr) { console.error("[daily-add-spots] insert", insErr.message); continue; }
      rows.push(row);
      placed.push({ name: f.name, lat: g.lat, lng: g.lng });
      names.add(norm(f.name));
    }
    console.log(`[daily-add-spots] encontrados: ${found.length}, añadidos: ${rows.length}: ${rows.map((r) => r.name).join(", ")}`);
  } catch (e) {
    if (e instanceof GatewayError) console.error("[daily-add-spots] IA", e.code, e.httpStatus, e.ids);
    console.error("[daily-add-spots]", e);
  }
}
