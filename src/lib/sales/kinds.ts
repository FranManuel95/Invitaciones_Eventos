import { KIND_WORDS, type EventKind } from "../event-kind";
import type { TemplateId } from "../theme";

/*
 * Las páginas de venta de los eventos que no son bodas: una por tipo, con sus textos, la plantilla
 * con la que se enseña el ejemplo y sus preguntas. Los precios están pendientes: mientras sean
 * null, la página no enseña cifras y pide que escriban para darles presupuesto.
 */

export type LandingKind = Exclude<EventKind, "boda">;

export interface KindLanding {
  kind: LandingKind;
  /** Ruta de la página, sin barra final. */
  path: string;
  /** Cómo se nombra en los menús: «Cumpleaños», «Comuniones». */
  nav: string;
  /** El titular de la portada. */
  title: string;
  /** La entradilla, debajo del titular. */
  lead: string;
  /** Título y descripción para buscadores. */
  metaTitle: string;
  metaDescription: string;
  /** La plantilla con la que se abre el ejemplo del móvil. */
  demoTemplate: TemplateId;
  /** Lo que se cuenta del ejemplo bajo el móvil. */
  demoCaption: string;
  /** Precio único, en euros, o null mientras esté pendiente. */
  price: number | null;
  /** Lo que incluye, en frases cortas. */
  includes: string[];
  faqs: { q: string; a: string }[];
}

const COMMON_INCLUDES = [
  "Una invitación para cada familia, con su nombre y sus plazas",
  "Confirmaciones con menús, alergias y quién viene",
  "Cambios ilimitados, también después de enviarla",
  "Ayuda por correo para dejarla a vuestro gusto",
];

const COMMON_FAQS = [
  {
    q: "¿Los invitados tienen que instalar algo?",
    a: "No. Es un enlace que se abre en el navegador del móvil o del ordenador. Se lo podéis mandar por WhatsApp, por correo o como queráis.",
  },
  {
    q: "¿Podemos cambiar algo después de enviarla?",
    a: "Sí, cuando queráis. Los invitados ven siempre la última versión con el mismo enlace.",
  },
];

export const KIND_LANDINGS: Record<LandingKind, KindLanding> = {
  cumpleanos: {
    kind: "cumpleanos",
    path: "/cumpleanos",
    nav: "Cumpleaños",
    title: "Invitaciones de cumpleaños que dan ganas de ir",
    lead: "Para el cumple de los peques o para celebrar los cuarenta: una invitación en el móvil que se abre con un gesto, y la lista de quién viene sin perseguir a nadie por WhatsApp.",
    metaTitle: "Invitaciones de cumpleaños digitales | eFeLe",
    metaDescription:
      "Invitaciones de cumpleaños para el móvil, infantiles o de adultos: se abren con un gesto, cada familia confirma en un minuto y vosotros sabéis quién viene.",
    demoTemplate: "premio",
    demoCaption: "El cumple de Lucía, con la plantilla Premio: se rasca para ver la fecha.",
    price: null,
    includes: [...COMMON_INCLUDES, "Para cumpleaños infantiles y de adultos"],
    faqs: [
      {
        q: "¿Sirve para un cumpleaños infantil?",
        a: "Sí. Las familias confirman cuántos niños y mayores van, y si alguno tiene alguna alergia para la merienda.",
      },
      ...COMMON_FAQS,
    ],
  },
  comunion: {
    kind: "comunion",
    path: "/comuniones",
    nav: "Comuniones",
    title: "Invitaciones de comunión para guardar de recuerdo",
    lead: "La misa, el restaurante y el menú de cada invitado en una sola invitación. Llega al móvil con su nombre y confirma en un minuto.",
    metaTitle: "Invitaciones de primera comunión digitales | eFeLe",
    metaDescription:
      "Invitaciones de primera comunión para el móvil: misa, restaurante y menús en un solo enlace, con confirmación de asistencia para cada familia.",
    demoTemplate: "gaceta",
    demoCaption: "La comunión de Pablo, con la plantilla Gaceta: la noticia en primera página.",
    price: null,
    includes: [...COMMON_INCLUDES, "Menú infantil y alergias de cada invitado"],
    faqs: [
      {
        q: "¿Se puede poner la misa y el restaurante?",
        a: "Sí. Cada lugar sale con su hora, su dirección y su ruta en Maps o Waze.",
      },
      ...COMMON_FAQS,
    ],
  },
  bautizo: {
    kind: "bautizo",
    path: "/bautizos",
    nav: "Bautizos",
    title: "Invitaciones de bautizo para presentar al bebé",
    lead: "Una invitación tierna y sin complicaciones: la iglesia, la comida y quién viene, en un enlace que la familia abre desde el móvil.",
    metaTitle: "Invitaciones de bautizo digitales | eFeLe",
    metaDescription:
      "Invitaciones de bautizo para el móvil: iglesia, comida y confirmaciones de cada familia en un solo enlace, fácil de mandar por WhatsApp.",
    demoTemplate: "postal",
    demoCaption: "El bautizo de Martín, con la plantilla Postal: se le da la vuelta para leerla.",
    price: null,
    includes: [...COMMON_INCLUDES, "Menú infantil en las confirmaciones"],
    faqs: [
      {
        q: "¿Pueden confirmar los abuelos sin complicaciones?",
        a: "Sí. Es abrir el enlace y tocar «Sí, asistiré». No hace falta instalar nada ni crear una cuenta.",
      },
      ...COMMON_FAQS,
    ],
  },
  quince: {
    kind: "quince",
    path: "/quince",
    nav: "XV años",
    title: "Invitaciones de XV años para una noche que no se olvida",
    lead: "El vals, la cena y la pista en una invitación que se abre como un regalo. Cada invitado confirma y elige menú desde el móvil.",
    metaTitle: "Invitaciones de XV años digitales | eFeLe",
    metaDescription:
      "Invitaciones de XV años para el móvil: vals, cena y fiesta en un solo enlace, con confirmación y menú para cada invitado.",
    demoTemplate: "tarot",
    demoCaption: "Los XV de Valeria, con la plantilla Tarot: se le da la vuelta a la carta.",
    price: null,
    includes: [...COMMON_INCLUDES, "Lista de canciones que piden los invitados"],
    faqs: [
      {
        q: "¿Los invitados pueden pedir canciones?",
        a: "Sí. Al confirmar pueden dejar la canción que no puede faltar, y vosotros veis la lista.",
      },
      ...COMMON_FAQS,
    ],
  },
  aniversario: {
    kind: "aniversario",
    path: "/aniversarios",
    nav: "Aniversarios",
    title: "Invitaciones de aniversario para volver a decir que sí",
    lead: "Bodas de plata, de oro o los años que sean: una invitación con vuestra historia, la comida y quién viene, para toda la familia.",
    metaTitle: "Invitaciones de aniversario y bodas de oro digitales | eFeLe",
    metaDescription:
      "Invitaciones de aniversario para el móvil, de bodas de plata a bodas de oro: vuestra historia, la celebración y las confirmaciones en un solo enlace.",
    demoTemplate: "semillas",
    demoCaption: "Las bodas de oro de Carmen y José, con la plantilla Semillas.",
    price: null,
    includes: [...COMMON_INCLUDES, "Vuestra historia, año a año"],
    faqs: [
      {
        q: "¿Se puede contar nuestra historia?",
        a: "Sí. Hay una sección con los momentos que queráis, del día que os conocisteis a hoy.",
      },
      ...COMMON_FAQS,
    ],
  },
};

export const LANDING_KINDS = Object.keys(KIND_LANDINGS) as LandingKind[];

/** Marca el tipo de evento en el mensaje de la solicitud, delante de todo. */
export function withKind(message: string, kind: string): string {
  const landing = (KIND_LANDINGS as Record<string, KindLanding | undefined>)[kind];
  return (landing ? `Tipo: ${KIND_WORDS[landing.kind].label}.\n\n${message}` : message).slice(
    0,
    2000,
  );
}
