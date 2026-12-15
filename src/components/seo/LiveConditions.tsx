import { useQuery } from "@tanstack/react-query";
import { Waves, Wind, Timer, Gauge } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Props { lat: number; lng: number; compact?: boolean }

export const useLiveConditions = (lat: number, lng: number) =>
  useQuery({
    queryKey: ["live-conditions", lat, lng],
    staleTime: 30 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.functions.invoke("aemet-weather", { body: { lat, lng } });
      if (error || !data || data.error) throw new Error("sin datos");
      return data as { oleaje?: { altura: string; periodo: string; direccion: string }; viento?: { velocidad: string; direccion: string }; temperatura?: { agua?: string }; score?: number };
    },
  });

const LiveConditions = ({ lat, lng, compact }: Props) => {
  const { data, isLoading, isError } = useLiveConditions(lat, lng);
  if (isLoading) return <p className="text-sm text-muted-foreground font-body">Cargando previsión de hoy…</p>;
  if (isError || !data) return <p className="text-sm text-muted-foreground font-body">Previsión no disponible ahora mismo. Consulta el mapa.</p>;
  const items = [
    { icon: Waves, label: "Olas", value: `${data.oleaje?.altura ?? "—"} ${data.oleaje?.direccion ?? ""}` },
    { icon: Timer, label: "Periodo", value: data.oleaje?.periodo ?? "—" },
    { icon: Wind, label: "Viento", value: `${data.viento?.velocidad ?? "—"} ${data.viento?.direccion ?? ""}` },
    { icon: Gauge, label: "Surf score", value: data.score != null ? `${data.score}/10` : "—" },
  ];
  return (
    <div className={`grid ${compact ? "grid-cols-2" : "grid-cols-2 md:grid-cols-4"} gap-3`}>
      {items.map((i) => (
        <div key={i.label} className="glass-card rounded-xl p-3">
          <i.icon className="h-4 w-4 text-primary" />
          <p className="text-xs uppercase tracking-wider text-muted-foreground font-body mt-1">{i.label}</p>
          <p className="font-display text-xl">{i.value}</p>
        </div>
      ))}
    </div>
  );
};

export default LiveConditions;
