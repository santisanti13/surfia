import { NavLink } from "react-router-dom";
import { Home, Map, Compass, Bell } from "lucide-react";

const tabs = [
  { to: "/", label: "Inicio", icon: Home, end: true },
  { to: "/spots", label: "Mapa", icon: Map, end: false },
  { to: "/surf", label: "Zonas", icon: Compass, end: false },
  { to: "/alerts", label: "Alertas", icon: Bell, end: false },
];

/** Barra inferior fija en móvil: acceso rápido a inicio, mapa, zonas y alertas. */
const StickyMobileCta = () => (
  <nav aria-label="Navegación principal" className="md:hidden fixed bottom-0 left-0 right-0 z-40 px-4 pb-3 pt-2 bg-gradient-to-t from-background via-background/90 to-transparent">
    <div className="glass-panel rounded-full px-2 py-1.5 flex">
      {tabs.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.end}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-0.5 rounded-full py-1.5 font-body text-[11px] font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`
          }
        >
          <t.icon className="h-5 w-5" />
          {t.label}
        </NavLink>
      ))}
    </div>
  </nav>
);

export default StickyMobileCta;
