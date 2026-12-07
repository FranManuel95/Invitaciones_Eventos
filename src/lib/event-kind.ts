/*
 * Tipos de evento. La invitación nació para bodas; con el tipo cambian las frases («se casan»,
 * «se bautiza»…) y puede haber un solo nombre (el bautizo o el cumpleaños de una persona).
 * Los eventos guardados antes no tienen tipo: son bodas.
 */

export const EVENT_KINDS = [
  "boda",
  "bautizo",
  "comunion",
  "cumpleanos",
  "quince",
  "aniversario",
] as const;
export type EventKind = (typeof EVENT_KINDS)[number];

interface KindWords {
  label: string;
  /** Con artículo: «la boda», «el bautizo». */
  noun: string;
  /** Qué pasa ese día, para una o dos personas: «se casan el», «se bautiza el». */
  verb: [one: string, two: string];
  /** ¿Hacen falta dos nombres? */
  pair: boolean;
  /** Sin artículo y corto, para rótulos y sellos: «boda», «cumple». */
  short: string;
  /** Exclamación de los sellos y titulares: «¡Boda!», «¡Cumple!». */
  shout: string;
  /** Título de la sección de la historia: «Nuestra historia», «Cómo ha crecido». */
  story: string;
  /** Quién protagoniza, para el editor: «Pareja», «Protagonista». */
  hosts: string;
  /** La foto principal, para el editor: «Foto de la pareja», «Foto del protagonista». */
  photo: string;
  /** Con artículo indeterminado: «una boda», «un bautizo». */
  one: string;
  /** El lema corto de las plantillas: «Sí, quiero», «Un año más». */
  motto: string;
  /** La carta del tarot que le toca: «Los enamorados», «La estrella». */
  tarot: string;
  /** La variedad del sobre de semillas: «Amor de María y Daniel», «Flor de Lucía». */
  seed: string;
}

export const KIND_WORDS: Record<EventKind, KindWords> = {
  boda: {
    label: "Boda",
    noun: "la boda",
    verb: ["se casa el", "se casan el"],
    pair: true,
    short: "boda",
    shout: "¡Boda!",
    story: "Nuestra historia",
    hosts: "Pareja",
    photo: "Foto de la pareja",
    one: "una boda",
    motto: "Sí, quiero",
    tarot: "Los enamorados",
    seed: "Amor",
  },
  bautizo: {
    label: "Bautizo",
    noun: "el bautizo",
    verb: ["se bautiza el", "se bautizan el"],
    pair: false,
    short: "bautizo",
    shout: "¡Bautizo!",
    story: "Cómo ha llegado",
    hosts: "Protagonista",
    photo: "Foto del bebé",
    one: "un bautizo",
    motto: "Bienvenido al mundo",
    tarot: "La estrella",
    seed: "Flor",
  },
  comunion: {
    label: "Primera comunión",
    noun: "la primera comunión",
    verb: ["hace su primera comunión el", "hacen su primera comunión el"],
    pair: false,
    short: "comunión",
    shout: "¡Comunión!",
    story: "Cómo ha crecido",
    hosts: "Protagonista",
    photo: "Foto del protagonista",
    one: "una primera comunión",
    motto: "Un día para recordar",
    tarot: "El sol",
    seed: "Flor",
  },
  cumpleanos: {
    label: "Cumpleaños",
    noun: "el cumpleaños",
    verb: ["celebra su cumpleaños el", "celebran su cumpleaños el"],
    pair: false,
    short: "cumple",
    shout: "¡Cumple!",
    story: "Su historia",
    hosts: "Protagonista",
    photo: "Foto del protagonista",
    one: "un cumpleaños",
    motto: "Un año más",
    tarot: "La rueda de la fortuna",
    seed: "Flor",
  },
  quince: {
    label: "XV años",
    noun: "los XV años",
    verb: ["celebra sus XV años el", "celebran sus XV años el"],
    pair: false,
    short: "XV años",
    shout: "¡XV años!",
    story: "Su historia",
    hosts: "Quinceañera",
    photo: "Foto de la quinceañera",
    one: "unos XV años",
    motto: "Quince primaveras",
    tarot: "La estrella",
    seed: "Flor",
  },
  aniversario: {
    label: "Aniversario",
    noun: "el aniversario",
    verb: ["celebra su aniversario el", "celebran su aniversario el"],
    pair: true,
    short: "aniversario",
    shout: "¡Aniversario!",
    story: "Nuestra historia",
    hosts: "Pareja",
    photo: "Foto de la pareja",
    one: "un aniversario",
    motto: "Otra vez, sí",
    tarot: "Los enamorados",
    seed: "Amor",
  },
};

export interface Hosts {
  first: string;
  second: string;
  kind?: EventKind;
}

export const kindOf = (hosts: { kind?: EventKind }): EventKind => hosts.kind ?? "boda";
const two = (hosts: Hosts) => hosts.second.trim() !== "";

/** «María & Daniel» o, con un solo nombre, «Lucía». */
export function hostNames(hosts: Hosts, joiner = " & "): string {
  return two(hosts) ? `${hosts.first}${joiner}${hosts.second}` : hosts.first;
}

/** «Boda de María y Daniel», «Bautizo de Lucía». */
export function eventTitle(hosts: Hosts): string {
  return `${KIND_WORDS[kindOf(hosts)].label} de ${hostNames(hosts, " y ")}`;
}

/** Los textos del tipo de un evento (sin tipo, los de la boda). */
export const kindWords = (hosts: { kind?: EventKind }) => KIND_WORDS[kindOf(hosts)];

/** «la boda», «el bautizo»… */
export const eventNoun = (hosts: { kind?: EventKind }) => KIND_WORDS[kindOf(hosts)].noun;

/** «de la boda», «del bautizo», «de los XV años». */
export function ofEvent(hosts: { kind?: EventKind }): string {
  const noun = eventNoun(hosts);
  return noun.startsWith("el ") ? `del ${noun.slice(3)}` : `de ${noun}`;
}

/** «a la boda», «al bautizo». */
export function toEvent(hosts: { kind?: EventKind }): string {
  const noun = eventNoun(hosts);
  return noun.startsWith("el ") ? `al ${noun.slice(3)}` : `a ${noun}`;
}

/** Frase de la portada antes de la fecha: «se casan el». */
export const coverVerb = (hosts: Hosts) => KIND_WORDS[kindOf(hosts)].verb[two(hosts) ? 1 : 0];

/** Lo que hacen, sin la fecha: «se casan», «se bautiza», «celebra su cumpleaños». */
export const eventVerb = (hosts: Hosts) => coverVerb(hosts).replace(/ el$/, "");

/** Para el mensaje de WhatsApp: «María y Daniel nos casamos», «Celebramos el bautizo de Lucía». */
export function announcement(hosts: Hosts): string {
  if (kindOf(hosts) === "boda") {
    return `${hostNames(hosts, " y ")} ${two(hosts) ? "nos casamos" : "me caso"}`;
  }
  return `Celebramos ${eventNoun(hosts)} de ${hostNames(hosts, " y ")}`;
}

/** Los anfitriones de un evento, con su tipo, para las funciones de arriba. */
export const hostsOf = (event: {
  couple: { first: string; second: string };
  kind?: EventKind;
}) => ({
  first: event.couple.first,
  second: event.couple.second,
  kind: event.kind,
});
