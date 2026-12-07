/*
 * Informe de campañas (sin React): lo que devuelve la función marketing_report de la base de
 * datos, los totales, la conversión de cada canal y, si se apunta lo gastado, cuánto cuesta cada
 * solicitud. Con eso se decide dónde publicar y en qué anuncios invertir.
 */

export interface ChannelRow {
  source: string;
  medium: string;
  campaign: string;
  /** Personas distintas (por día) que llegaron por este canal. */
  visitors: number;
  /** De ellas, cuántas pulsaron algún «Pedir». */
  clicked: number;
  /** Solicitudes enviadas desde este canal. */
  leads: number;
}

export interface Report {
  channels: ChannelRow[];
  days: { day: string; visitors: number; visits: number }[];
  events: { name: string; detail: string; count: number; visitors: number }[];
  devices: Record<string, number>;
  pages: { path: string; visits: number }[];
  leads: number;
}

/** Clave de un canal (para apuntar su gasto). */
export const channelKey = (row: Pick<ChannelRow, "source" | "medium" | "campaign">) =>
  [row.source, row.medium, row.campaign].join("|");

/** Porcentaje redondeado a un decimal; nulo si no hay de dónde sacarlo. */
export const rate = (part: number, whole: number) =>
  whole > 0 ? Math.round((part / whole) * 1000) / 10 : null;

export interface ChannelSummary extends ChannelRow {
  key: string;
  /** % de visitantes que pulsaron «Pedir». */
  clickRate: number | null;
  /** % de visitantes que enviaron la solicitud. */
  leadRate: number | null;
  spend: number | null;
  /** Euros por visitante y por solicitud, si se apuntó lo gastado. */
  costPerVisitor: number | null;
  costPerLead: number | null;
}

/** Cada canal con sus tasas y, con el gasto apuntado, lo que cuesta cada visita y cada solicitud. */
export function summarizeChannels(
  rows: ChannelRow[],
  spend: Record<string, number> = {},
): ChannelSummary[] {
  return rows.map((row) => {
    const key = channelKey(row);
    const money = spend[key] && spend[key] > 0 ? spend[key] : null;
    return {
      ...row,
      key,
      clickRate: rate(row.clicked, row.visitors),
      leadRate: rate(row.leads, row.visitors),
      spend: money,
      costPerVisitor: money && row.visitors ? Math.round((money / row.visitors) * 100) / 100 : null,
      costPerLead: money && row.leads ? Math.round((money / row.leads) * 100) / 100 : null,
    };
  });
}

export function totals(report: Report) {
  const visitors = report.channels.reduce((sum, row) => sum + row.visitors, 0);
  const clicked = report.channels.reduce((sum, row) => sum + row.clicked, 0);
  return {
    visitors,
    clicked,
    leads: report.leads,
    clickRate: rate(clicked, visitors),
    leadRate: rate(report.leads, visitors),
  };
}

/** Cómo se escriben los orígenes y tipos conocidos (lo demás, con mayúscula inicial). */
const PRETTY: Record<string, string> = {
  tiktok: "TikTok",
  youtube: "YouTube",
  x: "X (Twitter)",
  qr: "QR",
  whatsapp: "WhatsApp",
  colaboracion: "Colaboración",
  correo: "Correo",
  organico: "orgánico",
  recomendacion: "recomendación",
  impreso: "impreso",
};

/** Nombre legible de un canal para el informe. */
export function channelName(row: Pick<ChannelRow, "source" | "medium" | "campaign">) {
  const source =
    row.source === "directo"
      ? "Directo (escrito a mano o sin origen)"
      : (PRETTY[row.source] ?? capitalize(row.source));
  const medium =
    row.medium && row.medium !== "referencia" ? (PRETTY[row.medium] ?? row.medium) : "";
  return [source, medium].filter(Boolean).join(", ");
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Periodos que se pueden elegir, en días. */
export const PERIODS = [7, 30, 90] as const;

export function periodOf(value: unknown): (typeof PERIODS)[number] {
  const n = Number(value);
  return (PERIODS as readonly number[]).includes(n) ? (n as (typeof PERIODS)[number]) : 30;
}

/** Fechas (AAAA-MM-DD) de los últimos `days` días, hoy incluido. */
export function rangeOf(days: number, today = new Date()) {
  const until = today.toISOString().slice(0, 10);
  const since = new Date(today.getTime() - (days - 1) * 86_400_000).toISOString().slice(0, 10);
  return { since, until };
}

/** Datos inventados para la demostración (sin base de datos): así se ve el informe. */
export function demoReport(days: number, today = new Date()): Report {
  const { since } = rangeOf(days, today);
  const start = new Date(`${since}T12:00:00Z`).getTime();
  return {
    channels: [
      { source: "instagram", medium: "bio", campaign: "", visitors: 214, clicked: 31, leads: 9 },
      {
        source: "instagram",
        medium: "anuncio",
        campaign: "navidad-2026",
        visitors: 388,
        clicked: 29,
        leads: 6,
      },
      { source: "google", medium: "buscador", campaign: "", visitors: 96, clicked: 18, leads: 5 },
      {
        source: "colaboracion",
        medium: "recomendacion",
        campaign: "fotografo-lucia",
        visitors: 41,
        clicked: 12,
        leads: 4,
      },
      { source: "directo", medium: "", campaign: "", visitors: 120, clicked: 9, leads: 2 },
      { source: "tiktok", medium: "bio", campaign: "", visitors: 73, clicked: 4, leads: 0 },
    ],
    days: Array.from({ length: days }, (_, i) => {
      const visitors = 18 + Math.round(10 * Math.sin(i / 2) + (i % 7 === 5 ? 14 : 0));
      return {
        day: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
        visitors,
        visits: Math.round(visitors * 1.4),
      };
    }),
    events: [
      {
        name: "abrir-ejemplo",
        detail: "familia-garcia?plantilla=dorada",
        count: 182,
        visitors: 140,
      },
      { name: "ver-ejemplos", detail: "", count: 151, visitors: 133 },
      { name: "pedir", detail: "", count: 97, visitors: 88 },
      { name: "abrir-demo-movil", detail: "", count: 76, visitors: 70 },
      { name: "pedir-paquete", detail: "todo", count: 21, visitors: 19 },
      { name: "solicitud-enviada", detail: "todo", count: 14, visitors: 14 },
    ],
    devices: { movil: 701, ordenador: 214, tableta: 17 },
    pages: [
      { path: "/", visits: 1104 },
      { path: "/ejemplos", visits: 287 },
    ],
    leads: 26,
  };
}
