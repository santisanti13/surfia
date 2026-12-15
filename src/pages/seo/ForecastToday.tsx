import { Link, useParams } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileCta from "@/components/StickyMobileCta";
import Seo from "@/components/Seo";
import NotFound from "@/pages/NotFound";
import LiveConditions from "@/components/seo/LiveConditions";
import { getZone, surfZones } from "@/data/surfZones";

const today = () => new Date().toLocaleDateString("es-ES", { weekday: "long", day: "numeric", month: "long" });

const ForecastToday = () => {
  const { slug } = useParams();
  const z = getZone(slug);
  if (!z) return <NotFound />;
  const path = `/prevision-surf/${z.slug}`;
  const faqs = [
    { q: `¿Hay olas hoy en ${z.label}?`, a: `Arriba tienes la previsión actualizada de oleaje, periodo y viento para ${z.name}. Las mejores condiciones suelen darse con: ${z.bestConditions}` },
    { q: `¿Dónde hacer surf en ${z.name}?`, a: `Los spots más conocidos son ${z.spots.join(", ")}. En el mapa de SurfIA puedes ver la previsión de cada uno.` },
  ];
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Inicio", item: "https://surfiaa.com/" },
      { "@type": "ListItem", position: 2, name: "Dónde hacer surf hoy", item: "https://surfiaa.com/donde-hacer-surf-hoy" },
      { "@type": "ListItem", position: 3, name: `Previsión de surf en ${z.label}`, item: `https://surfiaa.com${path}` },
    ] },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    { "@context": "https://schema.org", "@type": "Place", name: `Surf en ${z.label}`, geo: { "@type": "GeoCoordinates", latitude: z.lat, longitude: z.lng } },
  ];
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Seo
        title={z.kind === "playa" ? `Surf forecast ${z.label}: previsión de olas hoy | SurfIA` : `Previsión de surf hoy en ${z.label} — olas y viento | SurfIA`}
        description={`¿Hay olas hoy en ${z.label}? Previsión de surf en tiempo real: altura de ola, periodo, viento y mejores spots de ${z.name}.`}
        path={path}
        jsonLd={jsonLd}
      />
      <Navbar />
      <main className="flex-1 pt-28 pb-16 px-4">
        <div className="max-w-4xl mx-auto">
          <p className="text-primary font-body text-xs uppercase tracking-widest flex items-center gap-2"><MapPin className="h-4 w-4" /> {z.kind === "ciudad" ? "Ciudad" : z.kind === "playa" ? "Playa" : "Zona costera"} · {today()}</p>
          <h1 className="font-display text-4xl md:text-6xl tracking-tight mt-2">Previsión de surf hoy en {z.label}</h1>
          <p className="mt-5 text-lg text-muted-foreground font-body leading-relaxed">{z.intro}</p>

          <section className="mt-10">
            <h2 className="font-display text-3xl tracking-tight mb-4">Olas y viento ahora en {z.label}</h2>
            <LiveConditions lat={z.lat} lng={z.lng} />
            <p className="mt-3 text-sm text-muted-foreground font-body">Mejores condiciones: {z.bestConditions}</p>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-3xl tracking-tight mb-4">{z.kind === "playa" ? `Playas cerca de ${z.name}` : `Dónde hacer surf en ${z.name}`}</h2>
            <ul className="grid sm:grid-cols-2 gap-3">
              {z.spots.map((s) => (
                <li key={s} className="glass-card rounded-xl p-4 font-body">{s}</li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-4">
              <Link to="/spots" className="inline-flex items-center gap-2 text-primary font-body">Ver previsión spot a spot en el mapa <ArrowRight className="h-4 w-4" /></Link>
              {z.regionSlug && <Link to={`/surf/${z.regionSlug}`} className="inline-flex items-center gap-2 text-primary font-body">Guía de surf de la zona <ArrowRight className="h-4 w-4" /></Link>}
            </div>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-3xl tracking-tight mb-4">Preguntas frecuentes</h2>
            {faqs.map((f) => (
              <div key={f.q} className="mb-4"><h3 className="font-body font-semibold">{f.q}</h3><p className="text-muted-foreground font-body mt-1">{f.a}</p></div>
            ))}
          </section>

          <nav className="mt-12" aria-label="Otras zonas">
            <h2 className="font-display text-2xl tracking-tight mb-3">Previsión de surf en otras zonas</h2>
            <div className="flex flex-wrap gap-2">
              {surfZones.filter((o) => o.slug !== z.slug).map((o) => (
                <Link key={o.slug} to={`/prevision-surf/${o.slug}`} className="glass-card rounded-full px-4 py-2 text-sm font-body hover:text-primary">{o.label}</Link>
              ))}
            </div>
          </nav>
        </div>
      </main>
      <StickyMobileCta />
      <Footer />
    </div>
  );
};

export default ForecastToday;
