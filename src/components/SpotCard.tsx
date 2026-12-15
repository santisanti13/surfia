import { MapPin, Waves, Wind, Thermometer } from "lucide-react";
import { Link } from "react-router-dom";
import { useLiveConditions } from "@/components/seo/LiveConditions";
import { formatReading, getScoreLabel } from "@/lib/surf-score";

interface SpotCardProps {
  id: string;
  name: string;
  location: string;
  image: string;
  lat: number;
  lng: number;
}

/** Landing card: every figure comes from today's forecast; with no forecast it shows a dash, never a made-up value. */
const SpotCard = ({ id, name, location, image, lat, lng }: SpotCardProps) => {
  const { data, isLoading } = useLiveConditions(lat, lng);
  const pending = isLoading ? "…" : "—";
  const withDirection = (value?: string, direction?: string) => {
    const reading = formatReading(value);
    return reading ? `${reading}${direction ? ` ${direction}` : ""}` : pending;
  };
  const rating = data?.score != null ? getScoreLabel(data.score) : null;

  return (
    <Link
      to={`/spots?spot=${id}`}
      aria-label={`Ver la previsión de ${name}`}
      className="group block glass-card glass-hover rounded-2xl overflow-hidden hover:glow-primary transition-all duration-500"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          src={image}
          alt={`Spot de surf ${name} en ${location}`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ocean-deep/80 via-transparent to-transparent" />
        {rating && (
          <span
            data-testid="spot-card-rating"
            className={`absolute top-4 right-4 text-xs font-body font-bold uppercase tracking-widest px-3 py-1 rounded-full ${
              rating === "ÉPICO" ? "bg-coral text-ocean-deep" : "bg-card text-ocean-deep"
            }`}
          >
            {rating} · {data?.score}/10
          </span>
        )}
        <div className="absolute bottom-4 left-4 text-primary-foreground">
          <h3 className="text-2xl font-display">{name}</h3>
          <p className="text-sm text-primary-foreground/85 font-body flex items-center gap-1 mt-1">
            <MapPin className="h-3 w-3" /> {location}
          </p>
        </div>
      </div>
      <div className="p-5 grid grid-cols-3 gap-3">
        {[
          { icon: Waves, label: "Olas", value: withDirection(data?.oleaje?.altura, data?.oleaje?.direccion) },
          { icon: Wind, label: "Viento", value: withDirection(data?.viento?.velocidad, data?.viento?.direccion) },
          { icon: Thermometer, label: "Agua", value: withDirection(data?.temperatura?.agua) },
        ].map((item) => (
          <div key={item.label} className="text-center">
            <item.icon className="h-4 w-4 text-primary mx-auto mb-1" />
            <p className="text-[10px] text-muted-foreground font-body uppercase tracking-wider">{item.label}</p>
            <p className="text-sm font-body font-medium mt-0.5" data-testid={`spot-card-${item.label.toLowerCase()}`}>{item.value}</p>
          </div>
        ))}
      </div>
    </Link>
  );
};

export default SpotCard;
