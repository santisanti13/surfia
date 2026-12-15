import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileCta from "@/components/StickyMobileCta";
import Seo from "@/components/Seo";
import { useLiveConditions } from "@/components/seo/LiveConditions";
import { surfZones, type SurfZone } from "@/data/surfZones";

const ZoneRow = ({ z }: { z: SurfZone }) => {
  const { data, isLoading } = useLiveConditions(z.lat, z.lng);
  return (
    <Link to={`/prevision-surf/${z.slug}`} className="glass-card rounded-2xl p-5 flex items-center justify-between gap-4 hover:border-primary/50">
      <div>
        <h3 className="font-display text-2xl tracking-tight">Surf en {z.name}</h3>
        <p className="text-sm text-muted-foreground font-body">{z.spots.slice(0, 3).join(" · ")}</p>
      </div>
      <div className="text-right font-body">
        <p className="font-display text-2xl text-primary">{isLoading ? "…" : data?.oleaje?.altura ?? "—"}</p>
        <p className="text-xs text-muted-foreground">{data?.score != null ? `Score ${data.score}/10` : "Ver previsión"}</p>
      </div>
    </Link>
  );
};

const DondeSurfHoy = () => {
  const zonas = surfZones.filter((z) => z.kind === "zona");
  const ciudades = surfZones.filter((z) => z.kind === "ciudad");
  const playas = surfZones.filter((z) => z.kind === "playa");
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Seo
        title="Dónde hacer surf hoy en España — olas en tiempo real | SurfIA"
        description="¿Dónde hay olas hoy? Compara en tiempo real el oleaje en el norte, sur, Mediterráneo, Galicia, Canarias y las principales ciudades costeras de España."
        path="/donde-hacer-surf-hoy"
        jsonLd={{ "@context": "https://schema.org", "@type": "ItemList", name: "Dónde hacer surf hoy en España", itemListElement: surfZones.map((z, i) => ({ "@type": "ListItem", position: i + 1, name: `Previsión de surf hoy en ${z.label}`, url: `https://surfiaa.com/prevision-surf/${z.slug}` })) }}
      />
      <Navbar />
      <main className="flex-1 pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <h1 className="font-display text-4xl md:text-6xl tracking-tight">Dónde hacer surf hoy</h1>
          <p className="mt-5 text-lg text-muted-foreground font-body leading-relaxed">
            La altura de ola de hoy en cada costa de España, actualizada en tiempo real. Entra en tu zona para ver viento, periodo y los mejores spots, o abre el mapa y usa tu ubicación para encontrar la playa con olas más cercana.
          </p>
          <Link to="/spots" className="mt-6 inline-flex items-center gap-2 text-primary font-body">Buscar olas cerca de mí <ArrowRight className="h-4 w-4" /></Link>

          <h2 className="font-display text-3xl tracking-tight mt-12 mb-4">Olas hoy por zona costera</h2>
          <div className="grid gap-3">{zonas.map((z) => <ZoneRow key={z.slug} z={z} />)}</div>

          <h2 className="font-display text-3xl tracking-tight mt-12 mb-4">Previsión de surf hoy por ciudad</h2>
          <div className="grid gap-3 sm:grid-cols-2">{ciudades.map((z) => <ZoneRow key={z.slug} z={z} />)}</div>

          <h2 className="font-display text-3xl tracking-tight mt-12 mb-4">Previsión de surf hoy por playa</h2>
          <div className="grid gap-3 sm:grid-cols-2">{playas.map((z) => <ZoneRow key={z.slug} z={z} />)}</div>

          <p className="mt-12 font-body text-muted-foreground">¿Planeando un viaje? Lee nuestra <Link to="/surf-trip-espana" className="text-primary">guía de surf trip por España</Link>.</p>
        </div>
      </main>
      <StickyMobileCta />
      <Footer />
    </div>
  );
};

export default DondeSurfHoy;
