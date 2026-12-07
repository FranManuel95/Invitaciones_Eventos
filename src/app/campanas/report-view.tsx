"use client";

import { clsx } from "clsx";
import { Check, Copy } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  channelName,
  PERIODS,
  rate,
  summarizeChannels,
  totals,
  type Report,
} from "@/lib/marketing/report";
import { campaignLink, CHANNELS, type ChannelId } from "@/lib/marketing/tracking";

/** Lo que significa cada clic, tal como sale en el informe. */
const EVENT_LABELS: Record<string, string> = {
  pedir: "Pulsan «Pedir»",
  "pedir-paquete": "Eligen un paquete",
  "solicitud-enviada": "Envían la solicitud",
  "abrir-ejemplo": "Abren una invitación de ejemplo",
  "ver-ejemplos": "Van a los ejemplos",
  "abrir-demo-movil": "Abren la invitación del móvil",
  "enlace-externo": "Salen a otra web",
};

const DEVICE_LABELS: Record<string, string> = {
  movil: "Móvil",
  ordenador: "Ordenador",
  tableta: "Tableta",
  desconocido: "Sin saber",
};

const SPEND_KEY = "efele-campanas-gasto";
const number = new Intl.NumberFormat("es-ES");
const euros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" });
const percent = (value: number | null) =>
  value === null ? "—" : `${value.toLocaleString("es-ES")} %`;

export function ReportView({
  report,
  days,
  base,
  demo = false,
}: {
  report: Report;
  days: number;
  base: string;
  demo?: boolean;
}) {
  // Lo gastado en cada canal se apunta aquí y se guarda solo en este navegador.
  const [spend, setSpend] = useState<Record<string, number>>({});
  useEffect(() => {
    try {
      const saved = localStorage.getItem(SPEND_KEY);
      // Leer lo guardado al montar: el servidor no lo conoce.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (saved) setSpend(JSON.parse(saved) as Record<string, number>);
    } catch {
      // Sin almacenamiento: se apunta, pero no se recuerda.
    }
  }, []);
  const saveSpend = (key: string, value: string) => {
    const amount = Number(value.replace(",", "."));
    const next = { ...spend, [key]: Number.isFinite(amount) && amount > 0 ? amount : 0 };
    setSpend(next);
    try {
      localStorage.setItem(SPEND_KEY, JSON.stringify(next));
    } catch {
      // Sin almacenamiento.
    }
  };

  const channels = useMemo(() => summarizeChannels(report.channels, spend), [report, spend]);
  const all = totals(report);
  const peak = Math.max(1, ...report.days.map((d) => d.visitors));
  const deviceTotal = Object.values(report.devices).reduce((sum, n) => sum + n, 0);

  return (
    <main className="min-h-dvh bg-ivory text-ink">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-[2.5rem] leading-none">Campañas</h1>
            <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-ink-soft">
              De dónde llega la gente a la página de venta, qué hace y qué solicitudes trae cada
              canal.
              {demo ? " Son datos de ejemplo: aún no hay base de datos conectada." : null}
            </p>
          </div>
          <nav
            aria-label="Periodo"
            className="flex gap-1 rounded-full border border-line bg-paper p-1"
          >
            {PERIODS.map((p) => (
              <Link
                key={p}
                href={`/campanas?dias=${p}`}
                aria-current={p === days ? "page" : undefined}
                className={clsx(
                  "rounded-full px-3.5 py-1.5 text-[0.875rem] transition-colors",
                  p === days ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
                )}
              >
                {p} días
              </Link>
            ))}
          </nav>
        </header>

        <section aria-label="Resumen" className="mt-8 grid gap-3 sm:grid-cols-3">
          <Figure label="Personas que entraron" value={number.format(all.visitors)} />
          <Figure
            label="Pulsaron «Pedir»"
            value={number.format(all.clicked)}
            note={`${percent(all.clickRate)} de las que entraron`}
          />
          <Figure
            label="Enviaron la solicitud"
            value={number.format(all.leads)}
            note={`${percent(all.leadRate)} de las que entraron`}
          />
        </section>

        <section aria-labelledby="dias" className="mt-10">
          <h2 id="dias" className="font-display text-[1.625rem]">
            Día a día
          </h2>
          <div
            role="img"
            aria-label={`Personas por día: entre ${number.format(Math.min(...report.days.map((d) => d.visitors), 0))} y ${number.format(peak)}`}
            className="mt-4 flex h-36 items-end gap-[2px] rounded-[3px] border border-line bg-paper p-3"
          >
            {report.days.map((d) => (
              <div
                key={d.day}
                title={`${d.day}: ${d.visitors} personas`}
                className="flex-1 rounded-t-[2px] bg-gold/80"
                style={{ height: `${Math.max(2, (d.visitors / peak) * 100)}%` }}
              />
            ))}
          </div>
        </section>

        <section aria-labelledby="canales" className="mt-10">
          <h2 id="canales" className="font-display text-[1.625rem]">
            Por canal
          </h2>
          <p className="mt-1 max-w-[70ch] text-[0.875rem] text-ink-soft">
            Apunta lo que has gastado en cada anuncio en este periodo y verás cuánto te cuesta cada
            solicitud. Se guarda solo en este navegador.
          </p>
          <div
            role="region"
            aria-label="Tabla de canales"
            tabIndex={0}
            className="mt-4 overflow-x-auto"
          >
            <table className="w-full min-w-[56rem] border-collapse text-left text-[0.9375rem]">
              <thead>
                <tr className="border-b border-ink/25 text-[0.8125rem] text-ink-soft">
                  <th className="py-2 pr-3 font-medium">Canal</th>
                  <th className="py-2 pr-3 font-medium">Campaña</th>
                  <th className="py-2 pr-3 text-right font-medium">Personas</th>
                  <th className="py-2 pr-3 text-right font-medium">Pulsan «Pedir»</th>
                  <th className="py-2 pr-3 text-right font-medium">Solicitudes</th>
                  <th className="py-2 pr-3 text-right font-medium">Conversión</th>
                  <th className="py-2 pr-3 text-right font-medium">Gasto</th>
                  <th className="py-2 text-right font-medium">Por solicitud</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {channels.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-6 text-ink-soft">
                      Aún no hay visitas en este periodo. Publica un enlace del generador de abajo y
                      vuelve en unos días.
                    </td>
                  </tr>
                ) : null}
                {channels.map((row) => (
                  <tr key={row.key} className="border-b border-line">
                    <td className="py-2.5 pr-3">{channelName(row)}</td>
                    <td className="py-2.5 pr-3 text-ink-soft">{row.campaign || "—"}</td>
                    <td className="py-2.5 pr-3 text-right">{number.format(row.visitors)}</td>
                    <td className="py-2.5 pr-3 text-right">
                      {number.format(row.clicked)}{" "}
                      <span className="text-ink-soft">({percent(row.clickRate)})</span>
                    </td>
                    <td className="py-2.5 pr-3 text-right font-medium">
                      {number.format(row.leads)}
                    </td>
                    <td className="py-2.5 pr-3 text-right">{percent(row.leadRate)}</td>
                    <td className="py-2.5 pr-3 text-right">
                      <label className="sr-only" htmlFor={`gasto-${row.key}`}>
                        Gasto en {channelName(row)} {row.campaign}
                      </label>
                      <input
                        id={`gasto-${row.key}`}
                        inputMode="decimal"
                        placeholder="0 €"
                        defaultValue={spend[row.key] ? String(spend[row.key]) : ""}
                        key={`${row.key}-${spend[row.key] ?? 0}`}
                        onBlur={(e) => saveSpend(row.key, e.currentTarget.value)}
                        className="w-20 rounded-[3px] border border-line bg-paper px-2 py-1 text-right focus-visible:outline-2 focus-visible:outline-gold"
                      />
                    </td>
                    <td className="py-2.5 text-right">
                      {row.costPerLead !== null ? euros.format(row.costPerLead) : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <section aria-labelledby="clics">
            <h2 id="clics" className="font-display text-[1.625rem]">
              Qué hacen
            </h2>
            <ul className="mt-4 divide-y divide-line border-y border-line">
              {report.events.map((e) => (
                <li
                  key={`${e.name}-${e.detail}`}
                  className="flex items-baseline justify-between gap-4 py-2.5"
                >
                  <span>
                    {EVENT_LABELS[e.name] ?? e.name}
                    {e.detail ? (
                      <span className="block text-[0.8125rem] text-ink-soft">{e.detail}</span>
                    ) : null}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {number.format(e.visitors)}{" "}
                    <span className="text-[0.8125rem] text-ink-soft">personas</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="aparatos">
            <h2 id="aparatos" className="font-display text-[1.625rem]">
              Desde dónde miran
            </h2>
            <ul className="mt-4 grid gap-3">
              {Object.entries(report.devices)
                .sort((a, b) => b[1] - a[1])
                .map(([device, n]) => (
                  <li key={device}>
                    <div className="flex justify-between text-[0.9375rem]">
                      <span>{DEVICE_LABELS[device] ?? device}</span>
                      <span className="tabular-nums">{percent(rate(n, deviceTotal))}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-line">
                      <div
                        className="h-full rounded-full bg-ink"
                        style={{ width: `${rate(n, deviceTotal) ?? 0}%` }}
                      />
                    </div>
                  </li>
                ))}
            </ul>
            <h3 className="mt-8 text-[0.9375rem] font-medium">Páginas por las que entran</h3>
            <ul className="mt-2 text-[0.9375rem]">
              {report.pages.map((p) => (
                <li key={p.path} className="flex justify-between border-b border-line py-1.5">
                  <span>{p.path === "/" ? "Inicio" : p.path}</span>
                  <span className="tabular-nums">{number.format(p.visits)}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <LinkBuilder base={base} />

        <p className="mt-12 max-w-[75ch] text-[0.8125rem] leading-relaxed text-ink-soft">
          Cómo se cuenta: cada persona cuenta una vez al día, con el canal por el que entró primero
          ese día. Sin cookies: la persona no se puede seguir de un día para otro, así que si vuelve
          otro día por otro camino cuenta en los dos. Las solicitudes llevan el canal de esa misma
          visita. Para que tus propias visitas no cuenten, abre una vez la web en cada aparato con
          «?no-medir» al final de la dirección.
        </p>
      </div>
    </main>
  );
}

function Figure({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-[3px] border border-line bg-paper p-5">
      <p className="text-[0.875rem] text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-[2.5rem] leading-none tabular-nums">{value}</p>
      {note ? <p className="mt-2 text-[0.8125rem] text-ink-soft">{note}</p> : null}
    </div>
  );
}

/** Genera el enlace etiquetado de cada sitio donde se publica. */
function LinkBuilder({ base }: { base: string }) {
  const [channel, setChannel] = useState<ChannelId>("ig-bio");
  const [campaign, setCampaign] = useState("");
  const [piece, setPiece] = useState("");
  const [path, setPath] = useState("/");
  const [copied, setCopied] = useState(false);
  const link = campaignLink(base, channel, { campaign, piece, path });

  return (
    <section
      aria-labelledby="enlaces"
      className="mt-12 rounded-[3px] border border-line bg-paper p-5 sm:p-8"
    >
      <h2 id="enlaces" className="font-display text-[1.625rem]">
        Enlace para publicar
      </h2>
      <p className="mt-1 max-w-[70ch] text-[0.875rem] text-ink-soft">
        Usa un enlace distinto en cada sitio (la bio, cada anuncio, el QR de una feria…). Así este
        informe sabe por dónde llegó cada persona. Para comparar dos anuncios de la misma campaña,
        dales nombres de pieza distintos.
      </p>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Field label="Dónde lo publicas">
          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value as ChannelId)}
            className={inputClass}
          >
            {CHANNELS.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Campaña (opcional)" hint="Por ejemplo: navidad-2026">
          <input
            value={campaign}
            onChange={(e) => setCampaign(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field label="Pieza (opcional)" hint="Por ejemplo: reel-sobre-3d">
          <input value={piece} onChange={(e) => setPiece(e.target.value)} className={inputClass} />
        </Field>
        <Field label="A qué página lleva">
          <select value={path} onChange={(e) => setPath(e.target.value)} className={inputClass}>
            <option value="/">Inicio</option>
            <option value="/ejemplos">Ejemplos</option>
          </select>
        </Field>
      </div>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <output
          aria-label="Enlace etiquetado"
          className="min-w-0 flex-1 rounded-[3px] border border-line bg-ivory px-3 py-2.5 font-mono text-[0.8125rem] break-all"
        >
          {link}
        </output>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(link).then(() => {
              setCopied(true);
              window.setTimeout(() => setCopied(false), 2000);
            });
          }}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-ink px-5 text-[0.9375rem] font-medium text-paper hover:bg-ink-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          {copied ? (
            <Check aria-hidden className="size-4" />
          ) : (
            <Copy aria-hidden className="size-4" />
          )}
          {copied ? "Copiado" : "Copiar enlace"}
        </button>
      </div>
    </section>
  );
}

const inputClass =
  "mt-1 w-full rounded-[3px] border border-line bg-ivory px-3 py-2 text-[0.9375rem] focus-visible:outline-2 focus-visible:outline-gold";

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-[0.875rem]">
      <span className="font-medium">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-[0.8125rem] text-ink-soft">{hint}</span> : null}
    </label>
  );
}
