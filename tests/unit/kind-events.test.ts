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
