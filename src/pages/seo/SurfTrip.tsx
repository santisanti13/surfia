import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileCta from "@/components/StickyMobileCta";
import Seo from "@/components/Seo";

const rutas = [
  { t: "Surf trip por el norte: Euskadi → Cantabria → Asturias", d: "7–10 días. Empieza en Zarautz y Mundaka, cruza a Somo y Liencres y termina en Rodiles y Salinas. Mejor de septiembre a noviembre: agua aún templada y swells constantes.", links: [["/surf/pais-vasco", "País Vasco"], ["/surf/cantabria", "Cantabria"], ["/surf/asturias", "Asturias"]] },
  { t: "Surf trip por Galicia", d: "5–7 días entre Ferrol (Pantín, Doniños), la Costa da Morte (Razo) y O Grove (A Lanzada). La costa más consistente de España, con playas vacías fuera de agosto.", links: [["/surf/galicia", "Galicia"]] },
  { t: "Surf trip por el sur: Cádiz", d: "4–6 días entre Cádiz, Conil, El Palmar y Caños de Meca. Ideal en invierno con poniente. Ojo al levante fuerte: limpia las olas pero baja el tamaño.", links: [["/surf/andalucia", "Andalucía"]] },
  { t: "Surf trip a Canarias", d: "Una semana en Lanzarote (Famara, La Santa) o Gran Canaria (Las Canteras, El Confital). Surf todo el año con 20 °C de agua.", links: [["/surf/canarias", "Canarias"]] },
];

const SurfTrip = () => (
  <div className="min-h-screen bg-background flex flex-col">
    <Seo
      title="Surf trip por España: rutas, spots y mejor época | SurfIA"
      description="Planifica tu surf trip por España: rutas por el norte, Galicia, Cádiz y Canarias, con los mejores spots, época ideal y previsión de olas en tiempo real."
      path="/surf-trip-espana"
      ogType="article"
      jsonLd={{ "@context": "https://schema.org", "@type": "Article", headline: "Surf trip por España: rutas, spots y mejor época", inLanguage: "es", author: { "@type": "Organization", name: "SurfIA" } }}
    />
    <Navbar />
    <main className="flex-1 pt-28 pb-16 px-4">
      <article className="max-w-3xl mx-auto">
        <h1 className="font-display text-4xl md:text-6xl tracking-tight">Surf trip por España</h1>
        <p className="mt-5 text-lg text-muted-foreground font-body leading-relaxed">España tiene tres mares y más de 8.000 km de costa. Estas son las rutas clásicas para un viaje de surf, con la época en que mejor funcionan. Antes de salir, mira <Link to="/donde-hacer-surf-hoy" className="text-primary">dónde hay olas hoy</Link>.</p>
        {rutas.map((r) => (
          <section key={r.t} className="mt-10">
            <h2 className="font-display text-3xl tracking-tight">{r.t}</h2>
            <p className="mt-3 text-muted-foreground font-body leading-relaxed">{r.d}</p>
            <p className="mt-3 font-body text-sm">Guías: {r.links.map(([to, l], i) => <span key={to}>{i > 0 && " · "}<Link to={to} className="text-primary">{l}</Link></span>)}</p>
          </section>
        ))}
      </article>
    </main>
    <StickyMobileCta />
    <Footer />
  </div>
);

export default SurfTrip;
