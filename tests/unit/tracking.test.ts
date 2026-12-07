import { describe, expect, it } from "vitest";
import {
  campaignLink,
  deviceOf,
  eventForLink,
  isBot,
  readAttribution,
  slug,
  TrackPayload,
} from "@/lib/marketing/tracking";
import {
  channelName,
  demoReport,
  periodOf,
  rangeOf,
  summarizeChannels,
  totals,
} from "@/lib/marketing/report";

const SITE = "https://invitaciones.efeleeventos.com";

describe("enlaces etiquetados", () => {
  it("lleva el origen y el tipo del canal, y la campaña y la pieza limpias", () => {
    const url = new URL(
      campaignLink(SITE, "ig-historia", { campaign: "Navidad 2026", piece: "Reel: sobre 3D" }),
    );
    expect(url.origin + url.pathname).toBe(`${SITE}/`);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      utm_source: "instagram",
      utm_medium: "historia",
      utm_campaign: "navidad-2026",
      utm_content: "reel-sobre-3d",
    });
  });

  it("puede llevar a otra página y sin campaña", () => {
    expect(campaignLink(SITE, "qr", { path: "/ejemplos" })).toBe(
      `${SITE}/ejemplos?utm_source=qr&utm_medium=impreso`,
    );
  });

  it("los nombres quedan sin acentos ni espacios", () => {
    expect(slug("  Época de BODAS ¡2027!  ")).toBe("epoca-de-bodas-2027");
  });
});

describe("de dónde viene la visita", () => {
  it("mandan las etiquetas del enlace", () => {
    expect(
      readAttribution(
        `${SITE}/?utm_source=instagram&utm_medium=anuncio&utm_campaign=navidad`,
        "https://l.instagram.com/",
        "invitaciones.efeleeventos.com",
      ),
    ).toEqual({
      source: "instagram",
      medium: "anuncio",
      campaign: "navidad",
      content: null,
      term: null,
      referrer: "l.instagram.com",
    });
  });

  it("sin etiquetas, la web de origen da el canal", () => {
    const from = (referrer: string) =>
      readAttribution(`${SITE}/`, referrer, "invitaciones.efeleeventos.com");
    expect(from("https://www.google.es/")).toMatchObject({ source: "google", medium: "buscador" });
    expect(from("https://l.instagram.com/?u=x")).toMatchObject({
      source: "instagram",
      medium: "referencia",
    });
    expect(from("https://www.bodas.net/foro")).toMatchObject({
      source: null,
      referrer: "bodas.net",
    });
  });

  it("las visitas desde la propia web no cuentan como origen", () => {
    expect(
      readAttribution(`${SITE}/ejemplos`, `${SITE}/`, "invitaciones.efeleeventos.com").referrer,
    ).toBeNull();
  });

  it("acepta «ref» como atajo del origen", () => {
    expect(readAttribution(`${SITE}/?ref=fotografo-lucia`, "", "x").source).toBe("fotografo-lucia");
  });
});

describe("aparato y navegadores automáticos", () => {
  it("distingue móvil, tableta y ordenador", () => {
    expect(deviceOf("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0)", 390)).toBe("movil");
    expect(deviceOf("Mozilla/5.0 (iPad; CPU OS 18_0)", 820)).toBe("tableta");
    expect(deviceOf("Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)", 1440)).toBe("ordenador");
  });

  it("no cuenta buscadores ni vistas previas de enlaces", () => {
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("WhatsApp/2.23")).toBe(true);
    expect(isBot("facebookexternalhit/1.1")).toBe(true);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) Safari")).toBe(false);
  });
});

describe("clics que importan", () => {
  it("se reconocen por adónde llevan", () => {
    expect(eventForLink("#pedir", null)).toEqual({ name: "pedir" });
    expect(eventForLink("/i/familia-garcia?plantilla=dorada", null)).toEqual({
      name: "abrir-ejemplo",
      detail: "familia-garcia?plantilla=dorada",
    });
    expect(eventForLink("https://www.instagram.com/efele", null)).toEqual({
      name: "enlace-externo",
      detail: "instagram.com",
    });
    expect(eventForLink("#precio", null)).toBeNull();
  });

  it("o por su atributo data-track", () => {
    expect(eventForLink("#pedir", "pedir-paquete:todo")).toEqual({
      name: "pedir-paquete",
      detail: "todo",
    });
    expect(eventForLink("#x", "Mal Nombre")).toBeNull();
  });
});

describe("lo que manda el navegador", () => {
  it("acepta visitas y clics bien formados", () => {
    expect(TrackPayload.safeParse({ type: "visita", path: "/", source: "qr" }).success).toBe(true);
    expect(TrackPayload.safeParse({ type: "evento", path: "/", name: "pedir" }).success).toBe(true);
  });

  it("rechaza lo demás", () => {
    expect(TrackPayload.safeParse({ type: "evento", path: "/", name: "DROP TABLE" }).success).toBe(
      false,
    );
    expect(TrackPayload.safeParse({ type: "visita", path: "" }).success).toBe(false);
  });
});

describe("informe de campañas", () => {
  const rows = [
    {
      source: "instagram",
      medium: "anuncio",
      campaign: "navidad",
      visitors: 200,
      clicked: 20,
      leads: 4,
    },
    { source: "directo", medium: "", campaign: "", visitors: 0, clicked: 0, leads: 1 },
  ];

  it("calcula la conversión y, con el gasto apuntado, el coste de cada solicitud", () => {
    const [ads, direct] = summarizeChannels(rows, { "instagram|anuncio|navidad": 60 });
    expect(ads).toMatchObject({ clickRate: 10, leadRate: 2, costPerVisitor: 0.3, costPerLead: 15 });
    expect(direct).toMatchObject({ leadRate: null, spend: null, costPerLead: null });
  });

  it("suma los totales del periodo", () => {
    expect(totals({ ...demoReport(7), channels: rows, leads: 5 })).toEqual({
      visitors: 200,
      clicked: 20,
      leads: 5,
      clickRate: 10,
      leadRate: 2.5,
    });
  });

  it("solo admite los periodos ofrecidos y da las fechas del rango", () => {
    expect(periodOf("90")).toBe(90);
    expect(periodOf("1000")).toBe(30);
    expect(rangeOf(7, new Date("2026-12-07T10:00:00Z"))).toEqual({
      since: "2026-12-01",
      until: "2026-12-07",
    });
  });

  it("los canales tienen un nombre legible", () => {
    expect(channelName({ source: "instagram", medium: "anuncio", campaign: "x" })).toBe(
      "Instagram, anuncio",
    );
    expect(channelName({ source: "directo", medium: "", campaign: "" })).toMatch(/^Directo/);
    expect(channelName({ source: "colaboracion", medium: "recomendacion", campaign: "" })).toBe(
      "Colaboración, recomendación",
    );
  });
});
