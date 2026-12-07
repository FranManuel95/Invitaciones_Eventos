import type { EventKind } from "@/lib/event-kind";
import type { WeddingEvent } from "@/lib/domain/types";
import { demoEvent } from "./event";
import { guestbook, type DemoVariant } from "./wedding-builder";

/*
 * Eventos ficticios que no son bodas: un cumpleaños, una comunión, un bautizo, unos XV años y un
 * aniversario. Sirven para la demo (`/i/familia-garcia?tipo=bautizo`) y para las páginas de venta
 * de cada tipo. Nombres, lugares, teléfonos y cuentas son inventados; no hay fotos de personas
 * (las secciones enseñan sus ilustraciones).
 */

/** Lo que cambia de un evento a otro; lo demás se toma de la boda de ejemplo y se vacía. */
type KindEventInput = Pick<
  WeddingEvent,
  | "couple"
  | "date"
  | "city"
  | "region"
  | "rsvpDeadline"
  | "hashtag"
  | "cardMessage"
  | "welcomeMessage"
  | "thankYouMessage"
  | "venues"
  | "program"
  | "menu"
  | "faqs"
  | "story"
  | "gift"
> & { id: string; kind: Exclude<EventKind, "boda"> };

function kindEvent(input: KindEventInput): WeddingEvent {
  return {
    ...demoEvent,
    ...input,
    // Sin autobuses, alojamiento ni código de vestimenta: no suelen hacer falta.
    busRoutes: [],
    accommodation: [],
    dressCode: { ...demoEvent.dressCode, enabled: false },
    coverPhoto: null,
    coverDepthMap: null,
    coverVideo: null,
    banquetPhoto: null,
    climate: null,
    contactPhone: "+34 600 000 000",
  };
}

const childMenu = {
  id: "infantil" as const,
  label: "Infantil",
  description: "Macarrones, filete empanado y helado",
  childrenOnly: true,
};

const KIND_EVENTS: Record<Exclude<EventKind, "boda">, DemoVariant> = {
  cumpleanos: {
    event: kindEvent({
      id: "evt-demo-cumple-lucia",
      kind: "cumpleanos",
      couple: { first: "Lucía", second: "", monogram: "L" },
      date: "2027-03-13T17:00:00+01:00",
      city: "Getafe",
      region: "Madrid",
      rsvpDeadline: "2027-03-06T23:59:00+01:00",
      hashtag: "#LucíaCumple7",
      cardMessage:
        "¡Lucía cumple siete años y lo celebramos con una tarde de juegos, tarta y piñata! Nos encantaría que vinieras.",
      welcomeMessage:
        "Habrá castillo hinchable, merienda y una piñata con sorpresa. Ven con ropa cómoda y muchas ganas de jugar.",
      thankYouMessage:
        "¡Gracias por venir a mi cumple! Aquí están las fotos de la tarde: la de la tarta es mi favorita.",
      venues: [
        {
          id: "parque",
          name: "Ludoteca El Trampolín",
          kind: "Juegos y merienda",
          address: "Calle de los Juegos, 12",
          city: "Getafe, Madrid",
          mapsQuery: "Getafe Madrid",
          note: "Hay aparcamiento en la puerta. Los papás y mamás pueden quedarse.",
          photo: null,
          photoAlt: "",
        },
      ],
      program: [
        {
          id: "juegos",
          time: "17:00",
          title: "Juegos",
          venueId: "parque",
          place: "Ludoteca El Trampolín",
          description: "Castillo hinchable, pintacaras y una gincana con premio.",
          icon: "party",
        },
        {
          id: "merienda",
          time: "18:30",
          title: "Merienda y tarta",
          venueId: "parque",
          place: "Sala de las mesas largas",
          description: "Sándwiches, zumos y la tarta de chocolate con las siete velas.",
          icon: "banquet",
        },
        {
          id: "pinata",
          time: "19:30",
          title: "Piñata",
          venueId: "parque",
          place: "En el patio",
          description: "Cada uno con su bolsa para las chuches. Recogida a las 20:00.",
          icon: "cocktail",
        },
      ],
      menu: [
        { id: "carne", label: "Para mayores", description: "Bocadillos, empanada y café" },
        childMenu,
      ],
      faqs: [
        {
          question: "¿Pueden venir los hermanos?",
          answer: "¡Claro! Apúntalos al confirmar para que haya bolsa de chuches para todos.",
        },
        {
          question: "¿Hay que llevar algo?",
          answer: "Solo ropa cómoda y calcetines para el castillo hinchable.",
        },
        {
          question: "¿Alguna alergia?",
          answer: "Indícala al confirmar y prepararemos una merienda aparte.",
        },
      ],
      story: {
        intro: "Siete años, dos dientes menos y un dinosaurio favorito.",
        couplePhoto: null,
        moments: [
          {
            year: "2020",
            title: "Llegó Lucía",
            text: "Pesó tres kilos y medio y no dejó dormir a nadie durante un mes.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "2023",
            title: "El cole",
            text: "Primer día de clase, con la mochila más grande que ella.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "Hoy",
            title: "Siete",
            text: "Lee sola, nada sin manguitos y quiere ser paleontóloga.",
            photo: null,
            photoAlt: "",
          },
        ],
      },
      gift: {
        message:
          "Lo mejor es que vengas. Si quieres traer algo, a Lucía le encantan los libros de dinosaurios y los juegos de mesa.",
        holder: "Familia de Lucía",
        iban: "ES00 0000 0000 0000 0000 0000",
        bizum: "",
        items: [],
      },
    }),
    guestbook: guestbook(
      [
        ["Abuela Pilar", "¡Siete ya! Qué rápido pasa el tiempo. Te queremos mucho."],
        ["Mateo (clase de 2.º B)", "¡Feliz cumple! Te traigo una sorpresa."],
      ],
      ["Cumpleaños feliz", "La gallina Turuleca"],
    ),
  },
  comunion: {
    event: kindEvent({
      id: "evt-demo-comunion-pablo",
      kind: "comunion",
      couple: { first: "Pablo", second: "", monogram: "P" },
      date: "2027-05-08T12:00:00+02:00",
      city: "Medina del Campo",
      region: "Valladolid",
      rsvpDeadline: "2027-04-24T23:59:00+02:00",
      hashtag: "#ComuniónDePablo",
      cardMessage:
        "Pablo hace su primera comunión y queremos celebrarlo contigo. Nos hace mucha ilusión que nos acompañes.",
      welcomeMessage:
        "Después de la misa comeremos todos juntos en el restaurante. Aquí tienes los horarios, el sitio y el menú.",
      thankYouMessage:
        "Gracias por acompañarnos en un día tan bonito. Aquí están las fotos que hicisteis.",
      venues: [
        {
          id: "parroquia",
          name: "Parroquia de Santiago",
          kind: "Misa",
          address: "Plaza de Santiago, 3",
          city: "Medina del Campo, Valladolid",
          mapsQuery: "Medina del Campo Valladolid",
          note: "Conviene llegar un cuarto de hora antes para encontrar sitio.",
          photo: null,
          photoAlt: "",
        },
        {
          id: "restaurante",
          name: "Restaurante La Alameda",
          kind: "Comida",
          address: "Paseo de la Alameda, 20",
          city: "Medina del Campo, Valladolid",
          mapsQuery: "Medina del Campo Valladolid",
          note: "A diez minutos andando de la parroquia.",
          photo: null,
          photoAlt: "",
        },
      ],
      program: [
        {
          id: "misa",
          time: "12:00",
          title: "Misa",
          venueId: "parroquia",
          place: "Parroquia de Santiago",
          description: "Pablo recibe su primera comunión con sus compañeros de catequesis.",
          icon: "ceremony",
        },
        {
          id: "aperitivo",
          time: "14:00",
          title: "Aperitivo",
          venueId: "restaurante",
          place: "Terraza del restaurante",
          description: "Un refresco al sol mientras llegan todos.",
          icon: "cocktail",
        },
        {
          id: "comida",
          time: "14:45",
          title: "Comida",
          venueId: "restaurante",
          place: "Salón de la Alameda",
          description: "Con el menú que elijas al confirmar y un mago para los peques.",
          icon: "banquet",
        },
      ],
      menu: [
        { id: "carne", label: "Carne", description: "Lechazo asado con ensalada" },
        { id: "pescado", label: "Pescado", description: "Merluza a la romana" },
        childMenu,
      ],
      faqs: [
        {
          question: "¿Hay sitio para aparcar?",
          answer: "Sí, en la plaza Mayor, a cinco minutos andando de la parroquia.",
        },
        {
          question: "¿Hasta cuándo puedo confirmar?",
          answer: "Hasta el 24 de abril de 2027, desde este mismo enlace.",
        },
      ],
      story: {
        intro: "Nueve años de risas, fútbol en el patio y preguntas sin fin.",
        couplePhoto: null,
        moments: [
          {
            year: "2018",
            title: "El bautizo",
            text: "En la misma parroquia, con toda la familia y un gorrito de punto.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "2025",
            title: "La catequesis",
            text: "Dos cursos de sábados por la mañana con sus amigos de siempre.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "Hoy",
            title: "Su primera comunión",
            text: "Con traje nuevo, zapatos que aprietan y muchas ganas de que llegue el día.",
            photo: null,
            photoAlt: "",
          },
        ],
      },
      gift: {
        message:
          "Lo importante es que estés. Si quieres hacerle un regalo, Pablo está ahorrando para una bicicleta.",
        holder: "Familia de Pablo",
        iban: "ES00 0000 0000 0000 0000 0000",
        bizum: "600 000 000",
        items: [],
      },
    }),
    guestbook: guestbook(
      [
        ["Tía Rosa", "¡Qué mayor estás, Pablo! Disfruta mucho de tu día."],
        ["Padrinos", "Contad con nosotros para todo. Un abrazo enorme."],
      ],
      ["Color esperanza", "Resistiré"],
    ),
  },
  bautizo: {
    event: kindEvent({
      id: "evt-demo-bautizo-martin",
      kind: "bautizo",
      couple: { first: "Martín", second: "", monogram: "M" },
      date: "2027-06-19T12:30:00+02:00",
      city: "Ribadesella",
      region: "Asturias",
      rsvpDeadline: "2027-06-05T23:59:00+02:00",
      hashtag: "#BautizoDeMartín",
      cardMessage:
        "Martín ya está aquí y queremos celebrarlo con las personas que más queremos. ¿Nos acompañas en su bautizo?",
      welcomeMessage:
        "Una ceremonia corta y una comida tranquila junto al mar. Aquí tienes todo lo que necesitas saber.",
      thankYouMessage:
        "Gracias por acompañarnos en el bautizo de Martín. Estas son las fotos de un día para recordar.",
      venues: [
        {
          id: "iglesia",
          name: "Iglesia de Santa María",
          kind: "Bautizo",
          address: "Calle de la Marina, 5",
          city: "Ribadesella, Asturias",
          mapsQuery: "Ribadesella Asturias",
          note: "La ceremonia dura media hora. Hay sitio para los carritos.",
          photo: null,
          photoAlt: "",
        },
        {
          id: "llagar",
          name: "Casa de comidas El Puerto",
          kind: "Comida",
          address: "Muelle, 8",
          city: "Ribadesella, Asturias",
          mapsQuery: "Ribadesella Asturias",
          note: "Con terraza frente a la ría y una sala tranquila para las siestas.",
          photo: null,
          photoAlt: "",
        },
      ],
      program: [
        {
          id: "bautizo",
          time: "12:30",
          title: "Bautizo",
          venueId: "iglesia",
          place: "Iglesia de Santa María",
          description: "Con sus padrinos, Ana y Jorge.",
          icon: "ceremony",
        },
        {
          id: "comida",
          time: "14:00",
          title: "Comida",
          venueId: "llagar",
          place: "Casa de comidas El Puerto",
          description: "Fabes, pescado del día y una tarta con su nombre.",
          icon: "banquet",
        },
      ],
      menu: [
        { id: "carne", label: "Carne", description: "Cachopo con patatas" },
        { id: "pescado", label: "Pescado", description: "Merluza a la sidra" },
        childMenu,
      ],
      faqs: [
        {
          question: "¿Puedo llevar a los niños?",
          answer: "Sí, si aparecen en tu invitación. Habrá tronas y una sala para jugar.",
        },
        {
          question: "¿Dónde aparco?",
          answer: "En el aparcamiento del puerto, gratuito los sábados.",
        },
      ],
      story: {
        intro: "Tres meses, muchas noches en vela y una sonrisa que lo compensa todo.",
        couplePhoto: null,
        moments: [
          {
            year: "2027",
            title: "Llegó Martín",
            text: "Un martes de marzo, con tres kilos y doscientos gramos y los ojos de su abuelo.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "Hoy",
            title: "Su bautizo",
            text: "Con el faldón de la familia, que ya han llevado su madre y su abuela.",
            photo: null,
            photoAlt: "",
          },
        ],
      },
      gift: {
        message:
          "Vuestra compañía es el mejor regalo. Si queréis tener un detalle, hemos abierto una hucha para sus primeros años.",
        holder: "Familia de Martín",
        iban: "ES00 0000 0000 0000 0000 0000",
        bizum: "",
        items: [],
      },
    }),
    guestbook: guestbook(
      [
        ["Abuelo Ramón", "Bienvenido, Martín. Ya tengo preparada la caña de pescar."],
        ["Ana (madrina)", "Prometo estar siempre. ¡Qué ilusión!"],
      ],
      ["Nana del mar", "Here comes the sun"],
    ),
  },
  quince: {
    event: kindEvent({
      id: "evt-demo-quince-valeria",
      kind: "quince",
      couple: { first: "Valeria", second: "", monogram: "V" },
      date: "2027-09-25T20:00:00+02:00",
      city: "Elche",
      region: "Alicante",
      rsvpDeadline: "2027-09-10T23:59:00+02:00",
      hashtag: "#XVdeValeria",
      cardMessage:
        "Valeria cumple quince años y lo celebramos con una noche de vals, cena y baile. Nos encantaría verte allí.",
      welcomeMessage:
        "Primero el vals, después la cena y luego la pista es vuestra. Aquí tienes los detalles.",
      thankYouMessage:
        "Gracias por bailar conmigo en mis XV. Aquí están las fotos de una noche que no voy a olvidar.",
      venues: [
        {
          id: "salon",
          name: "Salón Las Palmeras",
          kind: "Vals, cena y baile",
          address: "Avenida del Palmeral, 40",
          city: "Elche, Alicante",
          mapsQuery: "Elche Alicante",
          note: "Hay aparcamiento vigilado en la entrada.",
          photo: null,
          photoAlt: "",
        },
      ],
      program: [
        {
          id: "recepcion",
          time: "20:00",
          title: "Recepción",
          venueId: "salon",
          place: "Jardín del salón",
          description: "Fotos en el photocall y un refresco de bienvenida.",
          icon: "cocktail",
        },
        {
          id: "vals",
          time: "21:00",
          title: "El vals",
          venueId: "salon",
          place: "Salón principal",
          description: "Valeria baila con su padre y con su padrino.",
          icon: "ceremony",
        },
        {
          id: "cena",
          time: "21:30",
          title: "Cena",
          venueId: "salon",
          place: "Salón principal",
          description: "Con el menú que elijas al confirmar.",
          icon: "banquet",
        },
        {
          id: "baile",
          time: "23:00",
          title: "Baile",
          venueId: "salon",
          place: "La pista",
          description: "DJ hasta la una y media. Habrá zapatillas para quien las necesite.",
          icon: "party",
        },
      ],
      menu: [
        { id: "carne", label: "Carne", description: "Solomillo con salsa de setas" },
        { id: "pescado", label: "Pescado", description: "Dorada al horno" },
        { id: "vegetariano", label: "Vegetariano", description: "Lasaña de verduras" },
      ],
      faqs: [
        {
          question: "¿Hay que ir de etiqueta?",
          answer: "De fiesta, sin más. Valeria irá de rosa: mejor evitar ese color.",
        },
        {
          question: "¿Hasta qué hora es?",
          answer: "Hasta la una y media de la madrugada.",
        },
      ],
      story: {
        intro: "Quince años de baile, risas y canciones a todo volumen.",
        couplePhoto: null,
        moments: [
          {
            year: "2012",
            title: "El principio",
            text: "Llegó en septiembre, con la feria del pueblo en marcha.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "2020",
            title: "La primera clase de baile",
            text: "Se apuntó a danza y ya no paró.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "Hoy",
            title: "Sus XV",
            text: "Con el vestido elegido hace meses y el vals ensayado cien veces.",
            photo: null,
            photoAlt: "",
          },
        ],
      },
      gift: {
        message:
          "Que vengas ya es el regalo. Si quieres tener un detalle, Valeria está ahorrando para su viaje de fin de curso.",
        holder: "Familia de Valeria",
        iban: "ES00 0000 0000 0000 0000 0000",
        bizum: "600 000 000",
        items: [],
      },
    }),
    guestbook: guestbook(
      [
        ["Madrina Elena", "¡Mi niña, quince ya! Que esta noche sea solo el principio."],
        ["Irene", "¡Preparada para darlo todo en la pista!"],
      ],
      ["Vivir mi vida", "Dancing Queen"],
    ),
  },
  aniversario: {
    event: kindEvent({
      id: "evt-demo-aniversario-carmen-jose",
      kind: "aniversario",
      couple: { first: "Carmen", second: "José", monogram: "C&J" },
      date: "2027-10-16T13:30:00+02:00",
      city: "Úbeda",
      region: "Jaén",
      rsvpDeadline: "2027-10-01T23:59:00+02:00",
      hashtag: "#BodasDeOroCarmenYJosé",
      cardMessage:
        "Cincuenta años después, volvemos a celebrarlo con vosotros. Nos haría mucha ilusión que vinierais.",
      welcomeMessage:
        "Una comida familiar en el cortijo de siempre, con los nietos, la música de entonces y alguna sorpresa.",
      thankYouMessage:
        "Gracias por celebrar con nosotros estos cincuenta años. Aquí están las fotos del día.",
      venues: [
        {
          id: "cortijo",
          name: "Cortijo Los Olivares",
          kind: "Comida y baile",
          address: "Carretera de Baeza, km 4",
          city: "Úbeda, Jaén",
          mapsQuery: "Úbeda Jaén",
          note: "A diez minutos del centro. Hay sitio para aparcar dentro.",
          photo: null,
          photoAlt: "",
        },
      ],
      program: [
        {
          id: "aperitivo",
          time: "13:30",
          title: "Aperitivo",
          venueId: "cortijo",
          place: "Patio de los olivos",
          description: "Con las fotos de la boda de 1977 colgadas entre los árboles.",
          icon: "cocktail",
        },
        {
          id: "comida",
          time: "14:30",
          title: "Comida",
          venueId: "cortijo",
          place: "Salón del cortijo",
          description: "Con el menú que elijas al confirmar.",
          icon: "banquet",
        },
        {
          id: "baile",
          time: "17:30",
          title: "Baile",
          venueId: "cortijo",
          place: "La era",
          description: "El primer baile, cincuenta años después, y luego todos a la pista.",
          icon: "party",
        },
      ],
      menu: [
        { id: "carne", label: "Carne", description: "Cordero a la miel" },
        { id: "pescado", label: "Pescado", description: "Bacalao con pisto" },
        childMenu,
      ],
      faqs: [
        {
          question: "¿Podemos llevar a los niños?",
          answer: "¡Claro! Los nietos y bisnietos son los que más se lo van a pasar.",
        },
        {
          question: "¿Hay que llevar regalo?",
          answer: "No hace falta. Si queréis, traed una foto antigua con nosotros para el álbum.",
        },
      ],
      story: {
        intro: "Cincuenta años, cuatro hijos, nueve nietos y la misma casa.",
        couplePhoto: null,
        moments: [
          {
            year: "1974",
            title: "La verbena",
            text: "Se conocieron en las fiestas del pueblo. Él no sabía bailar; ella le enseñó.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "1977",
            title: "La boda",
            text: "En la iglesia de Santa María, con todo el pueblo en la puerta.",
            photo: null,
            photoAlt: "",
          },
          {
            year: "Hoy",
            title: "Bodas de oro",
            text: "Siguen bailando en la cocina cuando suena la radio.",
            photo: null,
            photoAlt: "",
          },
        ],
      },
      gift: {
        message:
          "El mejor regalo es teneros cerca. Si queréis tener un detalle, nos encantaría una foto vuestra para el álbum familiar.",
        holder: "Carmen y José",
        iban: "ES00 0000 0000 0000 0000 0000",
        bizum: "",
        items: [],
      },
    }),
    guestbook: guestbook(
      [
        ["Nieta Sara", "¡Cincuenta años y seguís igual de enamorados! Os queremos."],
        ["Paco y Lola", "Qué suerte celebrarlo con vosotros. Por otros cincuenta."],
      ],
      ["Contigo aprendí", "Bésame mucho"],
    ),
  },
};

/** El evento de ejemplo de un tipo (`?tipo=bautizo`), o null si es una boda o no existe. */
export function kindDemo(kind: string | undefined): DemoVariant | null {
  return kind && kind in KIND_EVENTS ? KIND_EVENTS[kind as keyof typeof KIND_EVENTS] : null;
}

export const KIND_DEMO_IDS = Object.keys(KIND_EVENTS) as Exclude<EventKind, "boda">[];
