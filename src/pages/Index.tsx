import { Waves, Wind, Thermometer, ArrowRight, MapPin, ChevronDown, Compass, BarChart3, Radio, Bell } from "lucide-react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useSpring, type Easing } from "framer-motion";
import { useRef } from "react";
import { KineticTitle, Marquee, TiltCard, Counter } from "@/components/landing/Motion";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import SpotCard from "@/components/SpotCard";
import Footer from "@/components/Footer";
import StickyMobileCta from "@/components/StickyMobileCta";
import Seo from "@/components/Seo";
import { useLiveConditions } from "@/components/seo/LiveConditions";
import { formatReading, readingNumber } from "@/lib/surf-score";

// Coordinates match the approved spots in the database; the figures come from today's forecast.
const spots = [
  {
    id: "298a927a-eec3-4c92-bd31-cdcbc3d331a7",
    name: "Mundaka",
    location: "Vizcaya, País Vasco",
    image: "https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=80&w=2070&auto=format&fit=crop",
    lat: 43.4073,
    lng: -2.6981,
  },
  {
    id: "48685975-3f3e-44bc-92fe-bc5875adaf53",
    name: "Zarautz",
    location: "Gipuzkoa, País Vasco",
    image: "https://images.unsplash.com/photo-1515404929826-76fff9fef6fe?q=80&w=2070&auto=format&fit=crop",
    lat: 43.2847,
    lng: -2.1694,
  },
  {
    id: "2704be1b-0e26-4829-a3fe-0a460c1982c0",
    name: "El Confital",
    location: "Gran Canaria, Canarias",
    image: "https://images.unsplash.com/photo-1526342122811-2a9c8512023d?q=80&w=2070&auto=format&fit=crop",
    lat: 28.1597,
    lng: -15.4397,
  },
];
const featuredSpot = spots[1];

const features = [
  { icon: BarChart3, title: "Previsiones a 16 días" },
  { icon: Compass, title: "Modelado costero de alta resolución" },
  { icon: Radio, title: "Viento y mareas en tiempo real" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, duration: 0.6, ease: [0.25, 0.1, 0.25, 1] as Easing },
  }),
};

const Index = () => {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroP } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const imgScale = useTransform(heroP, [0, 1], [1, 1.25]);
  const imgY = useTransform(heroP, [0, 1], ["0%", "20%"]);
  const contentY = useTransform(heroP, [0, 1], ["0%", "-40%"]);
  const contentOpacity = useTransform(heroP, [0, 0.7], [1, 0]);
  const live = useLiveConditions(featuredSpot.lat, featuredSpot.lng);
  const swellHeight = readingNumber(live.data?.oleaje?.altura);
  const swellPeriod = readingNumber(live.data?.oleaje?.periodo);
  const pending = live.isLoading ? "…" : "—";
  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Seo
        title="SurfIA — Previsión de surf en tiempo real en España"
        description="Encuentra olas allá donde estés. Previsión de oleaje, viento y mareas en tiempo real para los mejores spots de surf de España, con alertas inteligentes."
        path="/"
      />
      <Navbar />

      {/* Hero */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ scale: imgScale, y: imgY }} className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1502680390469-be75c86b636f?q=80&w=2070&auto=format&fit=crop"
            alt="Surfer catching a wave"
            width={2070}
            height={1380}
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/85 via-background/70 to-background" />
        </motion.div>

        <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 text-center px-4 max-w-4xl">
          <h1 className="text-[6.5rem] sm:text-[8rem] md:text-[12rem] leading-none font-display tracking-tight text-gradient-ocean overflow-hidden">
            <KineticTitle text="SURFIA" />
            <span className="sr-only">SURFIA</span>
            <span className="sr-only"> — Previsión de surf en tiempo real en España</span>
          </h1>
          <motion.p
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { delayChildren: 0.4, staggerChildren: 0.04 } },
            }}
            className="text-lg md:text-xl text-foreground max-w-2xl mx-auto mt-6 font-body font-medium leading-relaxed"
          >
            {"Previsión de olas en tiempo real cerca de ti. Consulta oleaje, viento y marejada en los mejores spots de surf."
              .split(" ")
              .flatMap((word, i) => [i > 0 ? " " : "", (
                <motion.span
                  key={i}
                  variants={{
                    hidden: { opacity: 0, y: 12, filter: "blur(4px)" },
                    visible: { opacity: 1, y: 0, filter: "blur(0px)" },
                  }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="inline-block"
                >
                  {word}
                </motion.span>
              )])}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="mt-8"
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/spots">
                <Button variant="hero" size="lg" className="rounded-full px-10 py-6 text-base">
                  Explorar Spots <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/alerts">
                <Button variant="glass" size="lg" className="rounded-full px-10 py-6 text-base">
                  <Bell className="mr-2 h-5 w-5" /> Ver Alertas
                </Button>
              </Link>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-muted-foreground"
        >
          <ChevronDown className="h-8 w-8" />
        </motion.div>
      </section>

      <Marquee items={["Mundaka", "Zarautz", "El Confital", "Rodiles", "Somo", "El Palmar", "La Santa", "Pantín", "Sopelana"]} />

      {/* Trending Spots */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
            className="flex items-end justify-between mb-12"
          >
            <div>
              <span className="text-primary font-body text-sm font-semibold tracking-widest uppercase">Tendencia</span>
              <h2 className="text-5xl md:text-7xl font-display tracking-tight mt-2">
                Mejores <span className="text-gradient-ocean">Spots</span>
              </h2>
            </div>
            <Link to="/spots" className="text-muted-foreground hover:text-primary transition-colors font-body text-sm tracking-wide uppercase flex items-center gap-2">
              Ver todos <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {spots.map((spot, i) => (
              <motion.div
                key={spot.name}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                variants={fadeUp}
                custom={i + 1}
              >
                <TiltCard className="rounded-2xl">
                  <SpotCard {...spot} />
                </TiltCard>
              </motion.div>
            ))}
          </div>
          <p className="mt-8 text-center font-body">
            <Link to="/prevision-surf/zarautz" className="text-primary hover:underline">Previsión de surf hoy en Zarautz →</Link>
          </p>
        </div>
      </section>

      {/* Forecasting */}
      <section className="py-24 px-4 bg-ocean-gradient">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={0}
          >
            <span className="text-primary font-body text-sm font-semibold tracking-widest uppercase">Precisión</span>
            <h2 className="text-5xl md:text-7xl font-display tracking-tight mt-2 mb-6">
              Previsión
            </h2>
            <p className="text-muted-foreground font-body leading-relaxed text-lg mb-8">
              Nuestros modelos combinan datos de boyas y batimetría local para ofrecerte las predicciones de olas más precisas.
            </p>
            <div className="space-y-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  variants={fadeUp}
                  custom={i + 1}
                  className="flex items-center gap-4"
                >
                  <div className="w-10 h-10 rounded-xl glass-card flex items-center justify-center">
                    <f.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="font-body text-foreground/90">{f.title}</span>
                </motion.div>
              ))}
            </div>
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeUp}
              custom={4}
              className="mt-8"
            >
              <Link to="/spots">
                <Button variant="hero" size="lg" className="rounded-full px-8 py-5">
                  Ver Previsiones <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeUp}
            custom={2}
          >
          <TiltCard className="glass-card rounded-2xl p-8 glow-primary">
            <div className="text-center mb-8">
              <p className="text-sm text-muted-foreground uppercase tracking-widest font-body">Mar de fondo ahora en {featuredSpot.name}</p>
              <p className="text-7xl font-display mt-2 text-gradient-ocean" data-testid="live-swell">
                {swellHeight != null ? <Counter to={swellHeight} decimals={1} suffix=" m" /> : pending}
              </p>
              <p className="text-muted-foreground font-body mt-1">
                {swellPeriod != null
                  ? <>@ <Counter to={swellPeriod} /> s {live.data?.oleaje?.direccion}</>
                  : live.isLoading ? "Cargando la previsión de hoy…" : "Previsión no disponible ahora mismo"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Waves, label: "Oleaje", value: formatReading(live.data?.oleaje?.altura) },
                { icon: Wind, label: "Viento", value: formatReading(live.data?.viento?.velocidad) },
                { icon: Thermometer, label: "Agua", value: formatReading(live.data?.temperatura?.agua) },
              ].map((item) => (
                <div key={item.label} className="text-center p-4 rounded-xl glass-card glass-hover">
                  <item.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground font-body uppercase tracking-wider">{item.label}</p>
                  <p className="text-lg font-display mt-1">{item.value ?? pending}</p>
                </div>
              ))}
            </div>
          </TiltCard>
          </motion.div>
        </div>
      </section>

      <StickyMobileCta />
      <Footer />
    </div>
  );
};

export default Index;
