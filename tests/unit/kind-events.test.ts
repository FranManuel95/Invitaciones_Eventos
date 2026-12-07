import { describe, expect, it } from "vitest";
import { KIND_DEMO_IDS, kindDemo } from "@/data/demo/kind-events";
import { eventContentSchema } from "@/lib/domain/event-schema";
import { EVENT_KINDS } from "@/lib/event-kind";

describe("eventos de ejemplo que no son bodas", () => {
  it("hay uno por cada tipo que no es boda, con su tipo puesto", () => {
    expect([...KIND_DEMO_IDS].sort()).toEqual(EVENT_KINDS.filter((k) => k !== "boda").sort());
    for (const kind of KIND_DEMO_IDS) expect(kindDemo(kind)?.event.kind).toBe(kind);
    expect(kindDemo("boda")).toBeNull();
    expect(kindDemo(undefined)).toBeNull();
    expect(kindDemo("cualquiera")).toBeNull();
  });

  it("cada uno pasa el esquema del contenido y tiene su ciudad y sus textos", () => {
    const events = KIND_DEMO_IDS.map((kind) => kindDemo(kind)!.event);
    for (const event of events) {
      expect(eventContentSchema.safeParse(event).success, event.id).toBe(true);
    }
    expect(new Set(events.map((e) => e.city)).size).toBe(events.length);
    expect(new Set(events.map((e) => e.cardMessage)).size).toBe(events.length);
  });

  it("fuera del aniversario, ninguno habla de boda, novios ni pareja", () => {
    for (const kind of KIND_DEMO_IDS.filter((k) => k !== "aniversario")) {
      const text = JSON.stringify(kindDemo(kind));
      expect(text, kind).not.toMatch(/\b(boda|novios?|casamos|se casan|pareja)\b/i);
    }
  });
});

describe("páginas de venta por tipo", () => {
  it("cada tipo que no es boda tiene su página, con ruta, textos y plantilla de ejemplo", async () => {
    const { KIND_LANDINGS, LANDING_KINDS } = await import("@/lib/sales/kinds");
    const { TEMPLATE_IDS } = await import("@/lib/theme");
    expect([...LANDING_KINDS].sort()).toEqual([...KIND_DEMO_IDS].sort());
    const paths = LANDING_KINDS.map((k) => KIND_LANDINGS[k].path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const kind of LANDING_KINDS) {
      const landing = KIND_LANDINGS[kind];
      expect(landing.path).toMatch(/^\/[a-z]+$/);
      expect(TEMPLATE_IDS as readonly string[]).toContain(landing.demoTemplate);
      expect(landing.faqs.length).toBeGreaterThan(1);
      if (kind !== "aniversario") expect(JSON.stringify(landing), kind).not.toMatch(/\bboda\b/i);
    }
  });

  it("la solicitud llega marcada con el tipo", async () => {
    const { withKind } = await import("@/lib/sales/kinds");
    expect(withKind("Hola", "comunion")).toBe("Tipo: Primera comunión.\n\nHola");
    expect(withKind("Hola", "")).toBe("Hola");
    expect(withKind("Hola", "<script>")).toBe("Hola");
    expect(withKind("x".repeat(2000), "bautizo")).toHaveLength(2000);
  });
});
