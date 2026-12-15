export interface SurfZone {
  slug: string;
  name: string; // "el norte", "Valencia"...
  label: string; // título corto
  kind: "zona" | "ciudad" | "playa";
  lat: number;
  lng: number;
  regionSlug?: string;
  intro: string;
  spots: string[];
  bestConditions: string;
}

export const surfZones: SurfZone[] = [
  { slug: "norte", name: "el norte de España", label: "Norte", kind: "zona", lat: 43.45, lng: -4.4, intro: "El Cantábrico y Galicia reciben los swells del Atlántico norte casi todo el año. Es la costa con más días de olas de España, desde Hondarribia hasta Fisterra.", spots: ["Mundaka", "Somo", "Rodiles", "Razo", "Pantín"], bestConditions: "Swell del NO con viento del S, de octubre a abril." },
  { slug: "sur", name: "el sur de España", label: "Sur", kind: "zona", lat: 36.3, lng: -6.1, regionSlug: "andalucia", intro: "El Atlántico andaluz, sobre todo Cádiz, se activa con las borrascas de poniente. Agua templada y sesiones muy limpias con levante.", spots: ["El Palmar", "Caños de Meca", "La Fontanilla", "Cortadura"], bestConditions: "Mar del O–SO con levante flojo, de noviembre a marzo." },
  { slug: "mediterraneo", name: "el Mediterráneo", label: "Mediterráneo", kind: "zona", lat: 39.5, lng: -0.2, intro: "En el Mediterráneo las olas llegan con temporales cortos de levante. Hay que estar atento a la previsión: los días buenos duran poco pero merecen la pena.", spots: ["Patacona", "El Saler", "Barceloneta", "Cullera"], bestConditions: "Temporales de levante (E–NE) en otoño e invierno." },
  { slug: "galicia", name: "Galicia", label: "Galicia", kind: "zona", lat: 43.2, lng: -8.6, regionSlug: "galicia", intro: "La costa gallega es la más expuesta al Atlántico: siempre hay alguna playa con olas, desde la Costa da Morte hasta Ferrolterra.", spots: ["Pantín", "Doniños", "Razo", "A Lanzada"], bestConditions: "Swell del O–NO con viento del E." },
  { slug: "cantabria", name: "Cantabria", label: "Cantabria", kind: "zona", lat: 43.45, lng: -3.8, regionSlug: "cantabria", intro: "Playas abiertas y ensenadas protegidas a pocos kilómetros: casi siempre hay un pico que funciona.", spots: ["Somo", "Liencres", "Los Locos", "Berria"], bestConditions: "Swell del NO con viento S–SO." },
  { slug: "asturias", name: "Asturias", label: "Asturias", kind: "zona", lat: 43.55, lng: -5.6, regionSlug: "asturias", intro: "Costa salvaje con rías, desembocaduras y playas abiertas. Rodiles y Salinas son sus clásicos.", spots: ["Rodiles", "Salinas", "Tapia", "Xagó"], bestConditions: "Swell del NO con viento del S." },
  { slug: "pais-vasco", name: "el País Vasco", label: "País Vasco", kind: "zona", lat: 43.38, lng: -2.6, regionSlug: "pais-vasco", intro: "Izquierdas de clase mundial y playas urbanas para todos los niveles en muy pocos kilómetros.", spots: ["Mundaka", "Bakio", "Sopelana", "Zarautz", "Zurriola"], bestConditions: "Swell largo del NO con viento del S." },
  { slug: "canarias", name: "Canarias", label: "Canarias", kind: "zona", lat: 28.6, lng: -15.8, regionSlug: "canarias", intro: "Surf todo el año con agua templada y fondos de lava. El invierno trae los swells más potentes.", spots: ["Las Canteras", "El Confital", "La Santa", "Famara"], bestConditions: "Swell del NO, de octubre a abril." },
  { slug: "valencia", name: "Valencia", label: "Valencia", kind: "ciudad", lat: 39.5, lng: -0.31, intro: "Valencia tiene olas pocos días, pero cuando entra levante las playas de Patacona, Pinedo y El Saler se llenan de surfistas.", spots: ["Patacona", "Pinedo", "El Saler", "Cullera"], bestConditions: "Temporal de levante con mar del E." },
  { slug: "barcelona", name: "Barcelona", label: "Barcelona", kind: "ciudad", lat: 41.38, lng: 2.2, intro: "La Barceloneta, el Bogatell y el Masnou funcionan con temporales de levante y llevante. Sesiones cortas y urbanas.", spots: ["Barceloneta", "Bogatell", "El Masnou"], bestConditions: "Mar del E–SE con viento flojo." },
  { slug: "malaga", name: "Málaga", label: "Málaga", kind: "ciudad", lat: 36.7, lng: -4.42, intro: "La Costa del Sol tiene olas con levante fuerte o con temporales del SO. Pocos días, pero agua templada.", spots: ["La Misericordia", "El Palo", "Torremolinos"], bestConditions: "Levante fuerte o mar del SO." },
  { slug: "cadiz", name: "Cádiz", label: "Cádiz", kind: "ciudad", lat: 36.5, lng: -6.28, regionSlug: "andalucia", intro: "Cortadura, Santa María del Mar y la Victoria son las playas urbanas; El Palmar, a media hora, es el gran clásico.", spots: ["Cortadura", "Santa María del Mar", "El Palmar"], bestConditions: "Poniente con levante flojo." },
  { slug: "san-sebastian", name: "San Sebastián", label: "San Sebastián", kind: "ciudad", lat: 43.33, lng: -1.97, regionSlug: "pais-vasco", intro: "La Zurriola es la playa surfera de Donostia, con olas casi a diario en invierno y ambiente de ciudad.", spots: ["Zurriola", "Zarautz", "Orio"], bestConditions: "Swell del NO con viento del S." },
  { slug: "santander", name: "Santander", label: "Santander", kind: "ciudad", lat: 43.47, lng: -3.79, regionSlug: "cantabria", intro: "Desde Santander tienes Somo, Loredo y Liencres a menos de 20 minutos, con opciones para cualquier viento.", spots: ["Somo", "Loredo", "Liencres", "El Sardinero"], bestConditions: "Swell del NO con viento S–SO." },
  { slug: "gijon", name: "Gijón", label: "Gijón", kind: "ciudad", lat: 43.54, lng: -5.66, regionSlug: "asturias", intro: "San Lorenzo es la playa urbana de Gijón; Rodiles y Xagó quedan a menos de media hora.", spots: ["San Lorenzo", "Rodiles", "Xagó"], bestConditions: "Swell del NO con viento del S." },
  { slug: "a-coruna", name: "A Coruña", label: "A Coruña", kind: "ciudad", lat: 43.37, lng: -8.4, regionSlug: "galicia", intro: "Orzán y Riazor reciben swell en plena ciudad, y Razo y Doniños están a un paso.", spots: ["Orzán", "Razo", "Doniños"], bestConditions: "Swell del O–NO con viento del S–E." },
  { slug: "zarautz", name: "Zarautz", label: "Zarautz", kind: "playa", lat: 43.29, lng: -2.17, regionSlug: "pais-vasco", intro: "Zarautz es la playa más larga del País Vasco, con más de dos kilómetros de arena en Gipuzkoa y varios picos repartidos a lo largo de ella. Es una de las playas con más tradición surfera de España y sirve tanto para aprender como para surfistas con experiencia.", spots: ["Zarautz", "Orio", "Zurriola", "Getaria"], bestConditions: "Swell del NO con viento del S." },
];

export const getZone = (slug?: string) => surfZones.find((z) => z.slug === slug);
