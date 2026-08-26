import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw } from "lucide-react";

type Row = {
  id: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  referrer: string | null;
  landing_path: string | null;
  user_id: string | null;
  created_at: string;
};

const RANGES = [
  { label: "7 días", days: 7 },
  { label: "30 días", days: 30 },
  { label: "90 días", days: 90 },
];

export default function AdminTraffic() {
  const { user, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [checking, setChecking] = useState(true);
  const [rows, setRows] = useState<Row[]>([]);
  const [loadingRows, setLoadingRows] = useState(false);
  const [days, setDays] = useState(30);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setIsAdmin(false);
      setChecking(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .eq("role", "admin")
        .maybeSingle();
      setIsAdmin(!!data);
      setChecking(false);
    })();
  }, [user, authLoading]);

  const load = async () => {
    setLoadingRows(true);
    const since = new Date(Date.now() - days * 86400000).toISOString();
    const { data, error } = await supabase
      .from("traffic_attribution")
      .select("id, utm_source, utm_medium, utm_campaign, referrer, landing_path, user_id, created_at")
      .gte("created_at", since)
      .order("created_at", { ascending: false })
      .limit(1000);
    if (!error) setRows((data as Row[]) ?? []);
    setLoadingRows(false);
  };

  useEffect(() => {
    if (isAdmin) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, days]);

  const byChannel = useMemo(() => {
    const map = new Map<string, { visits: number; signups: number }>();
    for (const r of rows) {
      const key = r.utm_source || "directo";
      const entry = map.get(key) ?? { visits: 0, signups: 0 };
      entry.visits += 1;
      if (r.user_id) entry.signups += 1;
      map.set(key, entry);
    }
    return [...map.entries()].sort((a, b) => b[1].visits - a[1].visits);
  }, [rows]);

  const totals = useMemo(
    () => ({
      visits: rows.length,
      signups: rows.filter((r) => r.user_id).length,
    }),
    [rows]
  );

  if (authLoading || checking) {
    return (
      <div className="p-8 flex items-center gap-2">
        <Loader2 className="animate-spin" /> Cargando…
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 max-w-md mx-auto space-y-4">
        <h1 className="text-2xl font-bold">Trackeo de canales</h1>
        <p>Inicia sesión para continuar.</p>
        <Link className="underline text-primary" to="/auth">
          Ir a login
        </Link>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="p-8 max-w-md mx-auto space-y-3">
        <h1 className="text-2xl font-bold">Trackeo de canales</h1>
        <p className="text-muted-foreground">Necesitas permisos de administrador.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl tracking-wide">TRACKEO DE CANALES</h1>
          <p className="text-sm text-muted-foreground">
            De dónde llega la gente a Surfia (redes sociales, buscadores y campañas).
          </p>
        </div>
        <div className="flex items-center gap-2">
          {RANGES.map((r) => (
            <Button
              key={r.days}
              size="sm"
              variant={days === r.days ? "default" : "outline"}
              onClick={() => setDays(r.days)}
            >
              {r.label}
            </Button>
          ))}
          <Button size="sm" variant="outline" onClick={() => void load()} aria-label="Recargar datos">
            <RefreshCw className={`h-4 w-4 ${loadingRows ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Visitas atribuidas</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{totals.visits}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Altas desde esas visitas</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{totals.signups}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Por canal</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Canal</TableHead>
                <TableHead className="text-right">Visitas</TableHead>
                <TableHead className="text-right">Altas</TableHead>
                <TableHead className="text-right">Conversión</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {byChannel.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-6">
                    Todavía no hay visitas atribuidas en este periodo.
                  </TableCell>
                </TableRow>
              )}
              {byChannel.map(([channel, v]) => (
                <TableRow key={channel}>
                  <TableCell className="font-medium">{channel}</TableCell>
                  <TableCell className="text-right">{v.visits}</TableCell>
                  <TableCell className="text-right">{v.signups}</TableCell>
                  <TableCell className="text-right">
                    {v.visits ? `${Math.round((v.signups / v.visits) * 100)}%` : "—"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Últimas visitas</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Fecha</TableHead>
                <TableHead>Origen</TableHead>
                <TableHead>Medio</TableHead>
                <TableHead>Campaña</TableHead>
                <TableHead>Entrada</TableHead>
                <TableHead>Alta</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, 100).map((r) => (
                <TableRow key={r.id}>
                  <TableCell className="whitespace-nowrap text-xs">
                    {new Date(r.created_at).toLocaleString("es-ES")}
                  </TableCell>
                  <TableCell>{r.utm_source ?? "—"}</TableCell>
                  <TableCell>{r.utm_medium ?? "—"}</TableCell>
                  <TableCell>{r.utm_campaign ?? "—"}</TableCell>
                  <TableCell className="text-xs">{r.landing_path ?? "—"}</TableCell>
                  <TableCell>{r.user_id ? "Sí" : "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
