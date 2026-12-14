export type Social = {
  label: string;
  handle: string;
  url: string;
  /** utm_source used when linking back to surfiaa.com from this network */
  source: string;
};

/** Buzón oficial de contacto de Surfia. */
export const CONTACT_EMAIL = "hola@surfiaa.com";

/**
 * Perfiles oficiales de Surfia. Actualiza las URLs cuando se creen las cuentas.
 * Los enlaces de la bio deben incluir ?utm_source=<source>&utm_medium=bio
 */
export const SOCIALS: Social[] = [
  {
    label: "Instagram",
    handle: "@surfia.es",
    url: "https://instagram.com/surfia.es",
    source: "instagram",
  },
  {
    label: "TikTok",
    handle: "@surfia.es",
    url: "https://tiktok.com/@surfia.es",
    source: "tiktok",
  },
  {
    label: "YouTube",
    handle: "@surfia",
    url: "https://youtube.com/@surfia",
    source: "youtube",
  },
  {
    label: "X",
    handle: "@surfia_es",
    url: "https://x.com/surfia_es",
    source: "x",
  },
];

/** Enlace a surfiaa.com etiquetado para medir el canal de origen. */
export const trackedLink = (source: string, medium = "bio", campaign?: string) => {
  const params = new URLSearchParams({ utm_source: source, utm_medium: medium });
  if (campaign) params.set("utm_campaign", campaign);
  return `https://surfiaa.com/?${params.toString()}`;
};
