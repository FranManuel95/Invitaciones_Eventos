import { describe, expect, it } from "vitest";
import { demoEvent } from "@/data/demo/event";
import { eventContentSchema } from "@/lib/domain/event-schema";
import {
  announcement,
  coverVerb,
  EVENT_KINDS,
  eventTitle,
  eventVerb,
  hostNames,
  KIND_WORDS,
  kindWords,
  ofEvent,
  toEvent,
} from "@/lib/event-kind";
import { FEATURED_TEMPLATE_IDS, templatesFor } from "@/lib/theme";
import { buildNewEventContent, slugFor, validateNewEvent } from "@/lib/events/new-event";

const today = new Date("2026-10-22T12:00:00Z");

describe("tipos de evento", () => {
  it("sin tipo (eventos de antes) es una boda", () => {
    const hosts = { first: "María", second: "Daniel" };
    expect(hostNames(hosts)).toBe("María & Daniel");
    expect(eventTitle(hosts)).toBe("Boda de María y Daniel");
    expect(coverVerb(hosts)).toBe("se casan el");
    expect(announcement(hosts)).toBe("María y Daniel nos casamos");
  });

  it("un bautizo con un solo nombre", () => {
    const hosts = { first: "Lucía", second: "", kind: "bautizo" as const };
    expect(hostNames(hosts)).toBe("Lucía");
    expect(eventTitle(hosts)).toBe("Bautizo de Lucía");
    expect(coverVerb(hosts)).toBe("se bautiza el");
    expect(ofEvent(hosts)).toBe("del bautizo");
    expect(toEvent(hosts)).toBe("al bautizo");
    expect(announcement(hosts)).toBe("Celebramos el bautizo de Lucía");
  });

  it("la comunión y el aniversario usan sus palabras", () => {
    expect(ofEvent({ kind: "comunion" })).toBe("de la primera comunión");
    expect(coverVerb({ first: "Ana", second: "Luis", kind: "aniversario" })).toBe(
      "celebran su aniversario el",
    );
  });

  it("los XV años con un solo nombre", () => {
    const hosts = { first: "Valeria", second: "", kind: "quince" as const };
    expect(eventTitle(hosts)).toBe("XV años de Valeria");
    expect(coverVerb(hosts)).toBe("celebra sus XV años el");
    expect(ofEvent(hosts)).toBe("de los XV años");
    expect(toEvent(hosts)).toBe("a los XV años");
    expect(announcement(hosts)).toBe("Celebramos los XV años de Valeria");
    const input = { first: "Valeria", second: "", date: "2027-06-12", kind: "quince" as const };
    expect(validateNewEvent(input, today)).toBeNull();
    expect(buildNewEventContent(input).cardMessage).toContain("los XV años de Valeria");
  });

  it("bodas y aniversarios necesitan dos nombres; un bautizo no", () => {
    const content = eventContentSchema.parse(demoEvent);
    const one = { ...content, couple: { ...content.couple, second: "" } };
    expect(eventContentSchema.safeParse(one).success).toBe(false);
    expect(eventContentSchema.safeParse({ ...one, kind: "bautizo" }).success).toBe(true);
    expect(eventContentSchema.safeParse({ ...one, kind: "aniversario" }).success).toBe(false);
  });

  it("el alta de un bautizo admite un nombre y adapta los textos de partida", () => {
    const input = { first: "Lucía", second: "", date: "2027-06-12", kind: "bautizo" as const };
    expect(validateNewEvent(input, today)).toBeNull();
    expect(validateNewEvent({ ...input, kind: "boda" }, today)).toBe("Escribe los dos nombres.");
    const content = buildNewEventContent(input);
    expect(content.kind).toBe("bautizo");
    expect(content.couple.monogram).toBe("L");
    expect(content.cardMessage).toContain("el bautizo de Lucía");
    expect(content.hashtag).toBe("#Lucía");
    expect(slugFor(input, "abc")).toBe("lucia-2027-abc");
  });
});

describe("los textos de cada tipo", () => {
  it("la boda conserva los de siempre", () => {
    const words = kindWords({});
    expect(words.story).toBe("Nuestra historia");
    expect(words.shout).toBe("¡Boda!");
    expect(words.motto).toBe("Sí, quiero");
    expect(eventVerb({ first: "María", second: "Daniel" })).toBe("se casan");
  });

  it("fuera de la boda y el aniversario, ningún texto habla de boda, novios ni amor", () => {
    for (const kind of EVENT_KINDS.filter((k) => k !== "boda" && k !== "aniversario")) {
      const words = KIND_WORDS[kind];
      const all = [
        words.short,
        words.shout,
        words.story,
        words.hosts,
        words.photo,
        words.one,
        words.motto,
        words.tarot,
        words.seed,
      ].join(" ");
      expect(all, kind).not.toMatch(/boda|novi|casa|amor|enamorad|pareja/i);
      // Todos los textos están rellenos.
      for (const text of all.split(" ")) expect(text.length, kind).toBeGreaterThan(0);
    }
    expect(eventVerb({ first: "Lucía", second: "", kind: "bautizo" })).toBe("se bautiza");
  });

  it("cada tipo tiene sus plantillas: las de todos y las suyas", () => {
    expect(templatesFor()).toEqual(
      [...FEATURED_TEMPLATE_IDS].filter((id) => templatesFor("boda").includes(id)),
    );
    for (const kind of EVENT_KINDS) {
      const ids = templatesFor(kind);
      expect(ids.length, kind).toBeGreaterThan(0);
      for (const id of ids) expect(FEATURED_TEMPLATE_IDS as readonly string[], id).toContain(id);
    }
  });
});
