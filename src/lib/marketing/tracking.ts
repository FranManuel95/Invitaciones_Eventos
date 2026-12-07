import { z } from "zod";

/*
 * Medición de la página de venta, sin React: de dónde viene cada visita (las etiquetas utm_* del
 * enlace por el que entra, o la web que la manda), en qué aparato, los enlaces etiquetados de cada
 * canal y el formato de lo que el navegador manda a /api/medir.
 */

/** Canales donde se publica: cada uno con su origen y su tipo, para las etiquetas del enlace. */
export const CHANNELS = [
  { id: "ig-bio", label: "Instagram: enlace de la bio", source: "instagram", medium: "bio" },
  { id: "ig-historia", label: "Instagram: historia", source: "instagram", medium: "historia" },
  {
    id: "ig-post",
    label: "Instagram: publicación o reel",
    source: "instagram",
    medium: "organico",
  },
  { id: "ig-anuncio", label: "Instagram: anuncio", source: "instagram", medium: "anuncio" },
  { id: "fb-post", label: "Facebook: publicación", source: "facebook", medium: "organico" },
  { id: "fb-anuncio", label: "Facebook: anuncio", source: "facebook", medium: "anuncio" },
  { id: "tt-bio", label: "TikTok: enlace de la bio", source: "tiktok", medium: "bio" },
  { id: "tt-anuncio", label: "TikTok: anuncio", source: "tiktok", medium: "anuncio" },
  { id: "google-anuncio", label: "Google: anuncio", source: "google", medium: "anuncio" },
  { id: "pinterest", label: "Pinterest", source: "pinterest", medium: "organico" },
  { id: "whatsapp", label: "WhatsApp: mensaje o estado", source: "whatsapp", medium: "mensaje" },
  { id: "correo", label: "Correo", source: "correo", medium: "mensaje" },
  { id: "qr", label: "QR impreso (tarjeta, feria, cartel)", source: "qr", medium: "impreso" },
  {
    id: "colaboracion",
    label: "Colaboración (fotógrafo, finca, wedding planner)",
    source: "colaboracion",
    medium: "recomendacion",
  },
] as const;

export type ChannelId = (typeof CHANNELS)[number]["id"];

/** Nombre de campaña o de pieza: minúsculas, sin acentos ni espacios (así se agrupan bien). */
export function slug(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/**
 * Enlace etiquetado para publicar en un canal. `campaign` agrupa (por ejemplo «navidad-2026») y
 * `piece` distingue piezas de la misma campaña (por ejemplo «reel-sobre-3d»).
 */
export function campaignLink(
  base: string,
  channel: ChannelId,
  {
    campaign = "",
    piece = "",
    path = "/",
  }: { campaign?: string; piece?: string; path?: string } = {},
) {
  const found = CHANNELS.find((c) => c.id === channel);
  if (!found) throw new Error(`Canal desconocido: ${channel}`);
  const url = new URL(path, base);
  url.searchParams.set("utm_source", found.source);
  url.searchParams.set("utm_medium", found.medium);
  if (slug(campaign)) url.searchParams.set("utm_campaign", slug(campaign));
  if (slug(piece)) url.searchParams.set("utm_content", slug(piece));
  return url.toString();
}

/** Webs que mandan visitas, con el nombre del canal que se usa en el informe. */
const REFERRERS: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "instagram"],
  [/(^|\.)facebook\.com$|(^|\.)fb\.me$/, "facebook"],
  [/(^|\.)tiktok\.com$/, "tiktok"],
  [/(^|\.)pinterest\.[a-z.]+$|(^|\.)pin\.it$/, "pinterest"],
  [/(^|\.)whatsapp\.com$|^wa\.me$/, "whatsapp"],
  [/(^|\.)google\.[a-z.]+$/, "google"],
  [/(^|\.)bing\.com$/, "bing"],
  [/(^|\.)t\.co$|(^|\.)x\.com$|(^|\.)twitter\.com$/, "x"],
  [/(^|\.)youtube\.com$|^youtu\.be$/, "youtube"],
];

export interface Attribution {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
  term: string | null;
  /** Web que mandó la visita (sin «www.»), si no es la nuestra. */
  referrer: string | null;
}

/**
 * De dónde viene la visita. Mandan las etiquetas del enlace; si no hay, la web de origen (que
 * también da el canal: un clic desde Instagram cuenta como Instagram aunque el enlace no lleve
 * etiquetas).
 */
export function readAttribution(href: string, referrer: string, ownHost: string): Attribution {
  const url = new URL(href);
  const param = (name: string) => url.searchParams.get(name)?.trim().slice(0, 120) || null;
  let host: string | null = null;
  try {
    host = referrer ? new URL(referrer).hostname.replace(/^www\./, "") : null;
  } catch {
    host = null;
  }
  if (host && (host === ownHost.replace(/^www\./, "") || host === "localhost")) host = null;
  const known = host ? (REFERRERS.find(([pattern]) => pattern.test(host!))?.[1] ?? null) : null;
  return {
    source: param("utm_source") ?? param("ref") ?? known,
    medium:
      param("utm_medium") ??
      (known ? (known === "google" || known === "bing" ? "buscador" : "referencia") : null),
    campaign: param("utm_campaign"),
    content: param("utm_content"),
    term: param("utm_term"),
    referrer: host,
  };
}

/** Tipo de aparato, por el navegador y el ancho de la pantalla. */
export function deviceOf(userAgent: string, width: number): "movil" | "tableta" | "ordenador" {
  if (/ipad|tablet|(android(?!.*mobile))/i.test(userAgent)) return "tableta";
  if (/mobi|iphone|android/i.test(userAgent) || width < 640) return "movil";
  return "ordenador";
}

/** Navegadores automáticos (buscadores, vistas previas de enlaces, pruebas): no cuentan. */
export const isBot = (userAgent: string) =>
  !userAgent ||
  /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse|vercel/i.test(
    userAgent,
  );

/** Clics que importan, con el nombre con el que salen en el informe. */
export const EVENTS = {
  pedir: "pedir",
  paquete: "pedir-paquete",
  ejemplo: "abrir-ejemplo",
  ejemplos: "ver-ejemplos",
  demo: "abrir-demo-movil",
  apertura: "ver-apertura",
  externo: "enlace-externo",
} as const;

const text = (max: number) => z.string().trim().max(max).optional().nullable();

/** Lo que manda el navegador a /api/medir. */
export const TrackPayload = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("visita"),
    path: z.string().trim().min(1).max(200),
    source: text(120),
    medium: text(120),
    campaign: text(120),
    content: text(120),
    term: text(120),
    referrer: text(120),
    device: z.enum(["movil", "tableta", "ordenador"]).optional(),
  }),
  z.object({
    type: z.literal("evento"),
    path: z.string().trim().min(1).max(200),
    name: z.string().regex(/^[a-z0-9-]{1,40}$/),
    detail: text(120),
  }),
]);

export type TrackPayload = z.infer<typeof TrackPayload>;

/** Qué clic es: por su atributo data-track o, si no lo tiene, por adónde lleva. */
export function eventForLink(
  href: string,
  track: string | null,
): { name: string; detail?: string } | null {
  if (track) {
    const [name, detail] = track.split(":");
    return name && /^[a-z0-9-]{1,40}$/.test(name) ? { name, detail: detail || undefined } : null;
  }
  if (href === "#pedir") return { name: EVENTS.pedir };
  if (href.startsWith("/i/")) return { name: EVENTS.ejemplo, detail: href.slice(3, 120) };
  if (href.startsWith("/ejemplos")) return { name: EVENTS.ejemplos };
  if (/^https?:\/\//.test(href)) {
    try {
      return { name: EVENTS.externo, detail: new URL(href).hostname.replace(/^www\./, "") };
    } catch {
      return null;
    }
  }
  return null;
}
