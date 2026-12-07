"use client";

import { clsx } from "clsx";
import { ArrowDown, ArrowUp, Check, ChevronDown, Film, Play, Square } from "lucide-react";
import Image from "next/image";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { ChoiceCard } from "@/components/ui/fields";
import type { Stage } from "@/features/invitation/experience";
import {
  BlossomCorner,
  DecoCorner,
  EucalyptusCorner,
  OliveCorner,
  WaxSealArt,
} from "@/features/invitation/ornaments";
import {
  accentFor,
  applyTemplate,
  CALENDAR_IDS,
  COVER_EFFECT_IDS,
  COVER_EFFECTS,
  COVER_IDS,
  isShownCover,
  COVERS,
  CALENDARS,
  ENVELOPE_IDS,
  EDGE_IDS,
  EDGES,
  ENVELOPES,
  FILM_IDS,
  FILMS,
  filmFamily,
  type FilmId,
  FLAP_IDS,
  flapGeometry,
  FLAPS,
  FONT_IDS,
  FONTS,
  LAYOUT_IDS,
  LAYOUTS,
  LINER_IDS,
  MUSIC_IDS,
  MUSICS,
  linerBackground,
  LINERS,
  OPENINGS,
  ORNAMENT_IDS,
  ORNAMENTS,
  SEAL_MARK_IDS,
  SEAL_MARKS,
  SEAL_SHAPE_IDS,
  SEAL_SHAPES,
  SECTIONS,
  STYLE_IDS,
  STYLES,
  templatesFor,
  isConceptCover,
  type TemplateId,
  TEMPLATES,
  templateOf,
  TEXTURE_IDS,
  TEXTURES,
  WAX_IDS,
  WAXES,
  waxHex,
  WEIGHT_IDS,
  WEIGHTS,
  type SectionId,
  type Theme,
  MOTIF_IDS,
  MOTIFS,
} from "@/lib/theme";
import { isPaintedCover, type CoverId } from "@/lib/theme/cover";
import { SHOWN_OPENING_IDS } from "@/lib/theme/envelope";

// Pestaña «Estilo» del editor: plantillas y, por apartados, cada detalle del aspecto.
import { Group, useEditor } from "../fields";
import { startAmbient, stopAmbient } from "@/features/invitation/effects/ambient";
import { unlockAudio } from "@/features/invitation/effects/sound";
import { MediaField } from "../photo-field";

function Swatches({ colors }: { colors: string[] }) {
  return (
    <span aria-hidden className="flex shrink-0 -space-x-1.5">
      {colors.map((c, i) => (
        <span key={i} className="size-6 rounded-full ring-2 ring-paper" style={{ background: c }} />
      ))}
    </span>
  );
}

type ChoiceKey =
  | "style"
  | "envelope"
  | "wax"
  | "calendar"
  | "font"
  | "flap"
  | "weight"
  | "texture"
  | "liner"
  | "sealShape"
  | "sealMark"
  | "opening"
  | "film"
  | "cover"
  | "coverEffect"
  | "motif"
  | "musicStyle"
  | "layout"
  | "edge"
  | "ornament";

function Choice<K extends ChoiceKey>({
  name,
  value,
  label,
  description,
  swatch,
  extra,
  badge,
}: {
  name: K;
  value: Theme[K];
  label: string;
  description?: string;
  swatch: ReactNode;
  /** Etiqueta corta junto al nombre (p. ej. «Premium»). */
  badge?: string;
  /** Cambios que acompañan a la elección (p. ej. quitar el color propio al elegir un lacre). */
  extra?: Partial<Theme>;
}) {
  const { draft, setTheme } = useEditor();
  const checked = draft.theme[name] === value && (name !== "wax" || !draft.theme.waxColor);
  return (
    <ChoiceCard
      name={`tema-${name}`}
      value={value}
      checked={checked}
      onChange={() => setTheme({ ...draft.theme, [name]: value, ...extra })}
      label={
        <span className="flex items-center justify-between gap-3">
          <span className="flex flex-wrap items-center gap-2">
            {label}
            {badge ? <PremiumBadge>{badge}</PremiumBadge> : null}
          </span>
          {swatch}
        </span>
      }
      description={description}
    />
  );
}

function PremiumBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-gold/60 bg-gold/10 px-2 py-0.5 text-[0.6875rem] font-medium tracking-wide text-ink-soft uppercase">
      {children}
    </span>
  );
}

// Cada apartado lleva la vista previa a la pantalla donde se ve lo que se cambia. Van en dos
// filas: lo que afecta a toda la invitación y, después, cada pantalla en el orden en que la ve
// el invitado.
type Part = { id: string; label: string; Panel: () => ReactNode; stage?: Stage };
const PART_ROWS: readonly { title: string; parts: readonly Part[] }[] = [
  {
    title: "Para toda la invitación",
    parts: [
      { id: "plantillas", label: "Plantillas", Panel: TemplatesPart },
      { id: "colores", label: "Colores", Panel: ColorsPart },
      { id: "letra", label: "Tipografía", Panel: FontsPart, stage: "cover" },
    ],
  },
  {
    title: "Pantalla a pantalla, como la abren",
    parts: [
      { id: "portada", label: "Portada", Panel: CoverPart, stage: "cover" },
      { id: "apertura", label: "Apertura", Panel: OpeningPart, stage: "envelope" },
      { id: "sobre", label: "Sobre", Panel: EnvelopePart, stage: "envelope" },
      { id: "carta", label: "Carta", Panel: LetterPart, stage: "letter" },
      { id: "calendario", label: "Calendario", Panel: CalendarPart, stage: "content" },
      { id: "secciones", label: "Secciones y música", Panel: SectionsPart, stage: "content" },
    ],
  },
];
const PARTS = PART_ROWS.flatMap((row) => row.parts);

/** Estilo: se parte de una plantilla y se ajusta cada detalle por apartados. */
export function StyleTab() {
  const { showStage } = useEditor();
  const [part, setPart] = useState("plantillas");
  const refs = useRef(new Map<string, HTMLButtonElement>());
  const id = useId();
  const current = PARTS.find((p) => p.id === part) ?? PARTS[0]!;
  const choose = (next: Part) => {
    setPart(next.id);
    if (next.stage) showStage(next.stage);
  };

  // Las flechas recorren los apartados de las dos filas seguidos.
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const delta = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const index = PARTS.findIndex((p) => p.id === part);
    const next = PARTS[(index + delta + PARTS.length) % PARTS.length]!;
    choose(next);
    refs.current.get(next.id)?.focus();
  };

  return (
    <div>
      <div className="mb-10 grid gap-3 rounded-xl bg-cream/70 p-4 sm:gap-4 sm:p-5">
        {PART_ROWS.map((row, r) => (
          <div key={row.title}>
            <p id={`${id}-fila-${r}`} className="mb-2 text-[0.8125rem] text-muted">
              {row.title}
            </p>
            <div
              role="tablist"
              aria-labelledby={`${id}-fila-${r}`}
              className="flex flex-wrap gap-2"
            >
              {row.parts.map((p) => (
                <button
                  key={p.id}
                  ref={(el) => {
                    if (el) refs.current.set(p.id, el);
                  }}
                  type="button"
                  role="tab"
                  id={`${id}-${p.id}`}
                  aria-selected={part === p.id}
                  aria-controls={`${id}-panel`}
                  tabIndex={part === p.id ? 0 : -1}
                  onClick={() => choose(p)}
                  onKeyDown={onKey}
                  className={clsx(
                    "min-h-10 shrink-0 rounded-full border px-4 text-[0.875rem] whitespace-nowrap transition-colors",
                    part === p.id
                      ? "border-ink bg-ink font-medium text-paper"
                      : "border-line bg-paper text-ink-soft hover:border-ink/40 hover:text-ink",
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div
        id={`${id}-panel`}
        role="tabpanel"
        aria-labelledby={`${id}-${current.id}`}
        className="grid gap-10"
      >
        <current.Panel />
      </div>
    </div>
  );
}

/** Ajustes finos, plegados: lo esencial queda a la vista y esto, a un toque. */
function MoreSettings({
  title,
  hint,
  children,
}: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <details className="group/more border-t border-line pt-6">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-[1rem] font-medium text-ink">{title}</span>
          <span className="block text-[0.8125rem] text-muted">{hint}</span>
        </span>
        <ChevronDown
          aria-hidden
          className="size-5 shrink-0 text-ink-soft transition-transform group-open/more:rotate-180 motion-reduce:transition-none"
        />
      </summary>
      <div className="mt-8 grid gap-8">{children}</div>
    </details>
  );
}

type GalleryItem = {
  id: string;
  label: string;
  description: string;
  /** Imagen de muestra (portada real); sin ella, un hueco con icono. */
  src: string | null;
  badge?: string;
};

type GalleryFamily = { id: string; label: string; items: GalleryItem[] };

/**
 * Elección visual (plantillas, portadas, aperturas): la imagen real de cada opción, en familias
 * que se eligen arriba. Es un grupo de botones de opción: cada tarjeta es su etiqueta.
 */
function VisualGallery({
  name,
  label,
  families,
  value,
  onPick,
}: {
  name: string;
  label: string;
  families: GalleryFamily[];
  value: string | null;
  onPick: (id: string) => void;
}) {
  const [family, setFamily] = useState(
    () => families.find((f) => f.items.some((i) => i.id === value))?.id ?? families[0]!.id,
  );
  const shown = families.find((f) => f.id === family) ?? families[0]!;
  return (
    <>
      {families.length > 1 ? (
        <div role="group" aria-label={`Familias: ${label}`} className="flex flex-wrap gap-2">
          {families.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={family === f.id}
              onClick={() => setFamily(f.id)}
              className={clsx(
                "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-[0.875rem] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink",
                family === f.id
                  ? "border-ink bg-ink text-paper"
                  : "border-line bg-paper text-ink-soft hover:text-ink",
              )}
            >
              {f.label}
              <span className={family === f.id ? "text-paper/70" : "text-muted"}>
                {f.items.length}
              </span>
            </button>
          ))}
        </div>
      ) : null}
      <div
        role="radiogroup"
        aria-label={label}
        className={clsx(
          "grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3",
          families.length > 1 && "mt-5",
        )}
      >
        {shown.items.map((item) => {
          const checked = value === item.id;
          return (
            <label key={item.id} className="group relative block cursor-pointer">
              <input
                type="radio"
                name={name}
                value={item.id}
                checked={checked}
                onChange={() => onPick(item.id)}
                aria-describedby={`${name}-${item.id}-desc`}
                className="peer sr-only"
              />
              <span
                className={clsx(
                  "relative grid aspect-[3/4] place-items-center overflow-hidden rounded-xl bg-cream transition-[box-shadow,transform] duration-200 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink motion-safe:group-hover:-translate-y-0.5",
                  checked
                    ? "shadow-[var(--shadow-lift)] ring-2 ring-ink"
                    : "shadow-[var(--shadow-paper)] ring-1 ring-line",
                )}
              >
                {item.src ? (
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 13rem, (min-width: 640px) 30vw, 45vw"
                    className="object-cover"
                  />
                ) : (
                  <Film aria-hidden className="size-8 text-stone" />
                )}
                {item.badge ? (
                  <span className="absolute top-2 left-2 rounded-full bg-paper/90 px-2 py-0.5 text-[0.6875rem] font-medium text-ink">
                    {item.badge}
                  </span>
                ) : null}
                {checked ? (
                  <span className="absolute top-2 right-2 grid size-7 place-items-center rounded-full bg-ink text-paper shadow">
                    <Check aria-hidden className="size-4" strokeWidth={2.5} />
                  </span>
                ) : null}
              </span>
              <span className="mt-2.5 block text-[0.9375rem] leading-tight font-medium text-ink">
                {item.label}
              </span>
              <span
                id={`${name}-${item.id}-desc`}
                className="mt-0.5 line-clamp-2 block text-[0.8125rem] leading-snug text-muted"
              >
                {item.description}
              </span>
            </label>
          );
        })}
      </div>
    </>
  );
}

/** Plantillas en galería: la portada real de cada una, en sus dos familias. */
function TemplatesPart() {
  const { draft, setTheme, showStage } = useEditor();
  const active = templateOf(draft.theme);
  const item = (id: TemplateId): GalleryItem => ({
    id,
    label: TEMPLATES[id].label,
    description: TEMPLATES[id].description,
    src: `/venta/plantilla-${id}-portada.webp`,
  });
  const isObject = (id: TemplateId) => isConceptCover(TEMPLATES[id].look.cover!);
  // Solo las del tipo de evento: las de todos y las propias del tipo.
  const featured = templatesFor(draft.content.kind);
  return (
    <Group
      title="Plantillas"
      description="Cada una cambia la invitación entera: papel, portada, sobre y apertura. Después podéis retocar lo que queráis."
    >
      <VisualGallery
        name="tema-plantilla"
        label="Plantillas"
        value={active}
        onPick={(id) => {
          setTheme(applyTemplate(draft.theme, id as TemplateId));
          showStage("cover");
        }}
        families={[
          {
            id: "papel",
            label: "Papel y acuarela",
            items: featured.filter((id) => !isObject(id)).map(item),
          },
          { id: "objetos", label: "Objetos", items: featured.filter(isObject).map(item) },
        ]}
      />
      {active && featured.includes(active) ? null : (
        <p className="mt-4 text-[0.8125rem] text-muted">
          {active
            ? "Tocad una plantilla para empezar."
            : "Estilo personalizado: habéis cambiado detalles de la plantilla."}
        </p>
      )}
    </Group>
  );
}

function ColorsPart() {
  return (
    <>
      <Group title="Paleta" description="Papel, tinta y oro de toda la invitación.">
        <div role="radiogroup" aria-label="Paleta" className="grid gap-3 sm:grid-cols-2">
          {STYLE_IDS.map((id) => {
            const s = STYLES[id];
            return (
              <Choice
                key={id}
                name="style"
                value={id}
                label={s.label}
                description={s.description}
                swatch={<Swatches colors={[s.palette.paper, s.palette.ink, s.palette.gold]} />}
              />
            );
          })}
        </div>
      </Group>
      <Group
        title="Lacre y acento"
        description="El color de la cera también marca el gran día en el calendario y los detalles."
      >
        <div role="radiogroup" aria-label="Lacre" className="grid gap-3 sm:grid-cols-2">
          {WAX_IDS.map((id) => (
            <Choice
              key={id}
              name="wax"
              value={id}
              label={WAXES[id].label}
              swatch={<Swatches colors={[WAXES[id].hex]} />}
              extra={{ waxColor: null }}
            />
          ))}
        </div>
        <OwnColor />
      </Group>
    </>
  );
}

/** Color libre para el lacre. El acento de los textos se ajusta solo para que se lea. */
function OwnColor() {
  const { draft, setTheme } = useEditor();
  const id = useId();
  const own = draft.theme.waxColor;
  const accent = accentFor(draft.theme);
  const adjusted = own !== null && accent.toLowerCase() !== own.toLowerCase();
  return (
    <div className="mt-4 rounded-lg border border-line bg-paper px-4 py-3.5">
      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor={id} className="text-[0.9375rem] font-medium text-ink">
          Color propio
        </label>
        <input
          id={id}
          type="color"
          value={own ?? WAXES[draft.theme.wax].hex}
          onChange={(e) => setTheme({ ...draft.theme, waxColor: e.target.value })}
          className="h-9 w-14 cursor-pointer rounded border border-line bg-paper p-0.5"
          aria-describedby={`${id}-ayuda`}
        />
        {own ? (
          <button
            type="button"
            onClick={() => setTheme({ ...draft.theme, waxColor: null })}
            className="text-[0.875rem] text-ink-soft underline underline-offset-4 hover:text-ink"
          >
            Quitar color propio
          </button>
        ) : null}
      </div>
      <p id={`${id}-ayuda`} className="mt-1.5 text-[0.8125rem] text-muted">
        {own
          ? adjusted
            ? "En los textos se usa una versión algo más intensa para que se lean bien."
            : "Se lee bien sobre el papel elegido."
          : "Elige cualquier color para la cera, por ejemplo el de las flores."}
      </p>
    </div>
  );
}

/** Pares de letra con una muestra escrita con los nombres de la pareja. */
function FontsPart() {
  const { draft, setTheme } = useEditor();
  const { first, second } = draft.content.couple;
  return (
    <Group
      title="Tipografía"
      description="Letra de los nombres y los titulares. Los textos largos siguen en una letra fácil de leer."
    >
      <div role="radiogroup" aria-label="Tipografía" className="grid gap-3 sm:grid-cols-2">
        {FONT_IDS.map((id) => {
          const font = FONTS[id];
          return (
            <ChoiceCard
              key={id}
              name="tema-font"
              value={id}
              checked={draft.theme.font === id}
              onChange={() => setTheme({ ...draft.theme, font: id })}
              label={font.label}
              description={
                <>
                  <span
                    aria-hidden
                    className="mt-1.5 mb-1 block truncate text-[1.75rem] leading-tight text-ink"
                    style={{ fontFamily: font.names ?? font.display }}
                  >
                    {first} &amp; {second}
                  </span>
                  <span
                    aria-hidden
                    className="block text-[1.0625rem] leading-tight text-ink-soft"
                    style={{ fontFamily: font.display }}
                  >
                    Guarda la fecha
                  </span>
                  <span className="mt-1 block">{font.description}</span>
                </>
              }
            />
          );
        })}
      </div>
    </Group>
  );
}

/** Miniatura de cada efecto de portada. */
const EFFECT_SAMPLES: Record<Theme["coverEffect"], string> = {
  ninguno: "linear-gradient(135deg, #e9e4d8, #cfc8b8)",
  petalos:
    "radial-gradient(ellipse at 30% 30%, #fff 0 3px, transparent 4px), radial-gradient(ellipse at 68% 55%, #f3ece2 0 4px, transparent 5px), radial-gradient(ellipse at 40% 80%, #fff 0 2px, transparent 3px), #1c1a1a",
  oro: "radial-gradient(circle at 25% 35%, #f6d98a 0 1px, transparent 2px), radial-gradient(circle at 60% 25%, #f6d98a 0 1.4px, transparent 2.4px), radial-gradient(circle at 70% 70%, #f6d98a 0 1px, transparent 2px), radial-gradient(circle at 35% 75%, #f6d98a 0 1.2px, transparent 2.2px), radial-gradient(120% 90% at 50% 50%, #4a2c12, #120b06)",
  luciernagas:
    "radial-gradient(circle at 30% 30%, #ffe7a8 0 1.5px, rgb(255 210 120 / 0.35) 2.5px, transparent 5px), radial-gradient(circle at 70% 45%, #ffe7a8 0 1px, rgb(255 210 120 / 0.3) 2px, transparent 4px), radial-gradient(circle at 45% 75%, #ffe7a8 0 1.2px, rgb(255 210 120 / 0.3) 2.2px, transparent 4.5px), #10152a",
};

const coverItem = (id: CoverId): GalleryItem => ({
  id,
  label: COVERS[id].label,
  description: COVERS[id].description,
  src: id === "video" ? null : `/venta/portada-${id}.webp`,
});

function CoverPart() {
  const { draft, setTheme, showStage } = useEditor();
  return (
    <>
      <Group
        title="Portada"
        description="Lo primero que ve el invitado, con vuestros nombres y la fecha."
      >
        <VisualGallery
          name="tema-cover"
          label="Portada"
          value={draft.theme.cover}
          onPick={(id) => {
            setTheme({ ...draft.theme, cover: id as CoverId });
            showStage("cover");
          }}
          families={[
            {
              id: "animadas",
              label: "Con movimiento",
              items: COVER_IDS.filter((id) => !isPaintedCover(id) && !isConceptCover(id)).map(
                coverItem,
              ),
            },
            {
              id: "pintadas",
              label: "Pintadas",
              items: COVER_IDS.filter(isPaintedCover).map(coverItem),
            },
            {
              id: "objetos",
              label: "Objetos",
              items: COVER_IDS.filter(
                (id) => isConceptCover(id) && (isShownCover(id) || id === draft.theme.cover),
              ).map(coverItem),
            },
          ]}
        />
      </Group>
      <Group
        title="Efecto"
        description="Algo que se mueve por encima de la portada. Luce en los fondos oscuros; en los claros casi no se nota."
      >
        <div
          role="radiogroup"
          aria-label="Efecto de la portada"
          className="grid gap-3 sm:grid-cols-3"
        >
          {COVER_EFFECT_IDS.map((id) => (
            <Choice
              key={id}
              name="coverEffect"
              value={id}
              label={COVER_EFFECTS[id].label}
              description={COVER_EFFECTS[id].description}
              swatch={<Tile background={EFFECT_SAMPLES[id]} />}
            />
          ))}
        </div>
      </Group>
      {MOTIFS[draft.theme.motif].kind === "concepto" ? null : (
        <Group
          title="Motivo pintado"
          description="Una acuarela que acompaña toda la invitación: una ramita en cada sección, una esquina pintada en la carta y un lacre de verdad al final."
          shows={{ stage: "content" }}
        >
          <div role="radiogroup" aria-label="Motivo pintado" className="grid gap-3 sm:grid-cols-2">
            {MOTIF_IDS.filter((id) => MOTIFS[id].kind !== "concepto").map((id) => (
              <Choice
                key={id}
                name="motif"
                value={id}
                label={MOTIFS[id].label}
                swatch={
                  <Tile
                    background={
                      id === "ninguno"
                        ? "linear-gradient(135deg, #f3eee4, #e6dfd2)"
                        : `url(/acuarelas/${id}.webp) center / contain no-repeat, #f3eee4`
                    }
                  />
                }
              />
            ))}
          </div>
        </Group>
      )}
      {draft.theme.cover === "video" ? (
        <Group title="Vuestro vídeo">
          {draft.content.coverVideo ? null : (
            <p className="text-[0.875rem] font-medium text-warning">
              Aún no habéis subido el vídeo: mientras tanto, los invitados ven la foto de portada.
            </p>
          )}
          <MediaField
            kind="video"
            label="Vídeo de portada"
            path={["coverVideo"]}
            hint="MP4, MOV (el del iPhone) o WebM, vertical y corto (5–15 s, hasta 30 MB). Se reproduce sin sonido; mientras carga se ve la foto de portada."
          />
        </Group>
      ) : draft.theme.cover === "foto" ? (
        <p className="text-[0.8125rem] text-muted">
          La foto se cambia en la pestaña «Fotos e historia».
        </p>
      ) : null}
    </>
  );
}

function OpeningPart() {
  const { draft, setTheme, showStage } = useEditor();
  return (
    <>
      <Group
        title="Apertura"
        description="Lo primero que hace el invitado al levantar la portada. Usa el papel, el forro y el lacre del apartado Sobre."
      >
        <VisualGallery
          name="tema-opening"
          label="Apertura"
          value={draft.theme.opening}
          onPick={(id) => {
            setTheme({ ...draft.theme, opening: id as Theme["opening"] });
            showStage("envelope");
          }}
          families={[
            {
              id: "aperturas",
              label: "Aperturas",
              items: SHOWN_OPENING_IDS.map((id) => ({
                id,
                label: OPENINGS[id].label,
                description: OPENINGS[id].description,
                src: `/venta/apertura-${id}.webp`,
                badge: OPENINGS[id].premium ? "Premium" : undefined,
              })),
            },
          ]}
        />
      </Group>
      {draft.theme.opening === "pelicula" ? (
        <Group
          title="Qué se abre en el vídeo"
          description="La apertura va grabada en vídeo: elegid un sobre, una caja con lazo o un díptico."
        >
          <VisualGallery
            name="tema-film"
            label="Qué se abre en el vídeo"
            value={draft.theme.film}
            onPick={(id) => {
              setTheme({ ...draft.theme, film: id as FilmId });
              showStage("envelope");
            }}
            families={(
              [
                ["sobres", "Sobres"],
                ["cajas", "Cajas con lazo"],
                ["dipticos", "Dípticos"],
              ] as const
            ).map(([family, familyLabel]) => ({
              id: family,
              label: familyLabel,
              items: FILM_IDS.filter((id) => filmFamily(id) === family).map((id) => ({
                id,
                label: FILMS[id].label,
                description: `${FILMS[id].action}.`,
                src: `/aperturas/sobre-dorado/${id === "blanco" ? "vertical" : id}.webp`,
              })),
            }))}
          />
        </Group>
      ) : null}
    </>
  );
}

/** Muestra de la forma de la solapa sobre el papel elegido. */
function FlapSample({ flap, theme }: { flap: Theme["flap"]; theme: Theme }) {
  const env = ENVELOPES[theme.envelope];
  const { depth, clip } = flapGeometry(flap);
  return (
    <span
      aria-hidden
      className="relative block h-9 w-13 shrink-0 rounded-[2px] shadow-sm"
      style={{ background: env.paper[1] }}
    >
      <span
        className="absolute inset-x-0 top-0 block"
        style={{
          height: `${depth}%`,
          clipPath: clip,
          background: env.paper[0],
          filter: "drop-shadow(0 1px 0 rgb(0 0 0 / 0.25))",
        }}
      />
    </span>
  );
}

function Tile({ background }: { background: string }) {
  return (
    <span
      aria-hidden
      className="block size-9 shrink-0 rounded-md ring-1 ring-ink/10"
      style={{ background }}
    />
  );
}

/** Papel, solapa, gramaje, textura, forro y lacre del sobre. */
function EnvelopePart() {
  const { draft } = useEditor();
  const theme = draft.theme;
  const env = ENVELOPES[theme.envelope];
  const gold = STYLES[theme.style].palette.gold;
  const seal = { "--seal": waxHex(theme) } as CSSProperties;
  return (
    <>
      <Group title="Papel" description="Color y forro de partida del sobre.">
        <div role="radiogroup" aria-label="Papel del sobre" className="grid gap-3 sm:grid-cols-2">
          {ENVELOPE_IDS.map((id) => {
            const e = ENVELOPES[id];
            return (
              <Choice
                key={id}
                name="envelope"
                value={id}
                label={e.label}
                description={e.description}
                swatch={<Swatches colors={[e.paper[0], e.inside]} />}
              />
            );
          })}
        </div>
      </Group>
      <Group title="Forro" description="El dibujo que se ve al levantar la solapa.">
        <div role="radiogroup" aria-label="Forro" className="grid gap-3 sm:grid-cols-2">
          {LINER_IDS.map((id) => (
            <Choice
              key={id}
              name="liner"
              value={id}
              label={LINERS[id].label}
              description={LINERS[id].description}
              swatch={
                <Tile
                  background={linerBackground(id, { inside: env.inside, gold, own: env.liner })}
                />
              }
            />
          ))}
        </div>
      </Group>
      <Group title="Forma del lacre">
        <div role="radiogroup" aria-label="Forma del lacre" className="grid gap-3 sm:grid-cols-3">
          {SEAL_SHAPE_IDS.map((id) => (
            <Choice
              key={id}
              name="sealShape"
              value={id}
              label={SEAL_SHAPES[id].label}
              description={SEAL_SHAPES[id].description}
              swatch={
                <span style={seal} className="block size-10 shrink-0">
                  <WaxSealArt
                    monogram={draft.content.couple.monogram}
                    shape={id}
                    mark={theme.sealMark}
                    className="size-full"
                  />
                </span>
              }
            />
          ))}
        </div>
      </Group>
      <MoreSettings
        title="Más ajustes del sobre"
        hint="Solapa, gramaje, textura y grabado del lacre"
      >
        <Group title="Solapa">
          <div role="radiogroup" aria-label="Solapa" className="grid gap-3 sm:grid-cols-2">
            {FLAP_IDS.map((id) => (
              <Choice
                key={id}
                name="flap"
                value={id}
                label={FLAPS[id].label}
                description={FLAPS[id].description}
                swatch={<FlapSample flap={id} theme={theme} />}
              />
            ))}
          </div>
        </Group>
        <Group
          title="Gramaje"
          description="Cuanto más grueso, más canto, más sombra y más peso al abrir."
        >
          <div role="radiogroup" aria-label="Gramaje" className="grid gap-3 sm:grid-cols-3">
            {WEIGHT_IDS.map((id) => (
              <Choice
                key={id}
                name="weight"
                value={id}
                label={WEIGHTS[id].label}
                description={WEIGHTS[id].description}
                swatch={null}
              />
            ))}
          </div>
        </Group>
        <Group title="Textura">
          <div role="radiogroup" aria-label="Textura" className="grid gap-3 sm:grid-cols-2">
            {TEXTURE_IDS.map((id) => (
              <Choice
                key={id}
                name="texture"
                value={id}
                label={TEXTURES[id].label}
                description={TEXTURES[id].description}
                swatch={
                  <Tile
                    background={`${TEXTURES[id].image}, linear-gradient(${env.paper[0]}, ${env.paper[1]})`}
                  />
                }
              />
            ))}
          </div>
        </Group>
        <Group title="Grabado del lacre">
          <div
            role="radiogroup"
            aria-label="Grabado del lacre"
            className="grid gap-3 sm:grid-cols-2"
          >
            {SEAL_MARK_IDS.map((id) => (
              <Choice
                key={id}
                name="sealMark"
                value={id}
                label={SEAL_MARKS[id].label}
                swatch={
                  <span style={seal} className="block size-10 shrink-0">
                    <WaxSealArt
                      monogram={draft.content.couple.monogram}
                      shape={theme.sealShape}
                      mark={id}
                      className="size-full"
                    />
                  </span>
                }
              />
            ))}
          </div>
        </Group>
      </MoreSettings>
    </>
  );
}

/** Esquema de la composición: dónde van foto, nombres y texto. */
function LayoutSample({ layout }: { layout: Theme["layout"] }) {
  const line = "block h-[3px] rounded-full bg-ink/25";
  return (
    <span
      aria-hidden
      className={clsx(
        "flex h-14 w-11 shrink-0 flex-col gap-1 rounded-[3px] bg-paper p-1.5 shadow-sm ring-1 ring-ink/10",
        layout === "editorial" ? "items-start" : "items-center",
        layout === "marco" && "outline outline-1 -outline-offset-4 outline-gold/70",
      )}
    >
      {layout === "foto" ? (
        <span className="-mx-1.5 -mt-1.5 mb-0.5 block h-4 w-11 bg-taupe/60" />
      ) : null}
      {layout === "clasica" || layout === "marco" ? (
        <span className="block size-2.5 rounded-full ring-1 ring-gold" />
      ) : null}
      {layout === "editorial" ? <span className="block h-2 w-7 rounded-[1px] bg-ink/60" /> : null}
      <span className={clsx(line, "w-6")} />
      <span className={clsx(line, "w-7")} />
      {layout === "minimal" ? null : <span className={clsx(line, "w-5")} />}
    </span>
  );
}

const ORNAMENT_ART = {
  almendro: BlossomCorner,
  olivo: OliveCorner,
  eucalipto: EucalyptusCorner,
  geometrico: DecoCorner,
  ninguno: null,
} as const;

function OrnamentSample({ ornament }: { ornament: Theme["ornament"] }) {
  const Art = ORNAMENT_ART[ornament];
  return (
    <span aria-hidden className="block size-11 shrink-0 overflow-hidden rounded-md bg-ivory">
      {Art ? <Art className="size-full" /> : null}
    </span>
  );
}

/** Composición, borde y ornamento de la carta. */
function LetterPart() {
  return (
    <>
      <Group title="Composición" description="Cómo se reparten nombres, saludo y mensaje.">
        <div role="radiogroup" aria-label="Composición" className="grid gap-3 sm:grid-cols-2">
          {LAYOUT_IDS.map((id) => (
            <Choice
              key={id}
              name="layout"
              value={id}
              label={LAYOUTS[id].label}
              description={LAYOUTS[id].description}
              swatch={<LayoutSample layout={id} />}
            />
          ))}
        </div>
      </Group>
      <Group title="Ornamento" description="Lo que enmarca la carta en la pantalla.">
        <div role="radiogroup" aria-label="Ornamento" className="grid gap-3 sm:grid-cols-2">
          {ORNAMENT_IDS.map((id) => (
            <Choice
              key={id}
              name="ornament"
              value={id}
              label={ORNAMENTS[id].label}
              description={ORNAMENTS[id].description}
              swatch={<OrnamentSample ornament={id} />}
            />
          ))}
        </div>
      </Group>
      <MoreSettings title="Más ajustes de la carta" hint="El borde del papel">
        <Group title="Borde del papel">
          <div role="radiogroup" aria-label="Borde del papel" className="grid gap-3 sm:grid-cols-3">
            {EDGE_IDS.map((id) => (
              <Choice
                key={id}
                name="edge"
                value={id}
                label={EDGES[id].label}
                description={EDGES[id].description}
                swatch={null}
              />
            ))}
          </div>
        </Group>
      </MoreSettings>
    </>
  );
}

function CalendarPart() {
  return (
    <Group title="Calendario" description="Cómo se marca el día en «Guarda la fecha».">
      <div role="radiogroup" aria-label="Calendario" className="grid gap-3">
        {CALENDAR_IDS.map((id) => (
          <Choice
            key={id}
            name="calendar"
            value={id}
            label={CALENDARS[id].label}
            description={CALENDARS[id].description}
            swatch={null}
          />
        ))}
      </div>
    </Group>
  );
}

/** Qué secciones se ven, en qué orden, y si suena música al abrir el sobre. */
function SectionsPart() {
  const { draft, setTheme } = useEditor();
  const { order } = draft.theme;
  const hidden = new Set(draft.theme.hidden);
  const toggle = (id: SectionId, visible: boolean) =>
    setTheme({
      ...draft.theme,
      hidden: order.filter((s) => (s === id ? !visible : hidden.has(s))),
    });
  const move = (index: number, delta: number) => {
    const next = [...order];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item!);
    setTheme({ ...draft.theme, order: next });
  };
  return (
    <>
      <Group
        title="Secciones"
        description="Quita las que no necesitéis y ordenadlas a vuestro gusto. La confirmación de asistencia siempre se ve, al final."
      >
        <ol className="grid gap-2">
          {order.map((id, i) => (
            <li key={id} className="flex items-center gap-2">
              <span
                aria-hidden
                className="w-5 shrink-0 text-right text-[0.8125rem] text-muted tabular-nums"
              >
                {i + 1}
              </span>
              <ChoiceCard
                type="checkbox"
                className="flex-1 !py-2.5"
                label={SECTIONS[id]}
                checked={!hidden.has(id)}
                onChange={(e) => toggle(id, e.target.checked)}
              />
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  aria-label={`Subir «${SECTIONS[id]}»`}
                  disabled={i === 0}
                  onClick={() => move(i, -1)}
                  className="grid size-9 place-items-center rounded-md border border-line bg-paper text-ink-soft hover:border-ink/40 disabled:opacity-35"
                >
                  <ArrowUp aria-hidden className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Bajar «${SECTIONS[id]}»`}
                  disabled={i === order.length - 1}
                  onClick={() => move(i, 1)}
                  className="grid size-9 place-items-center rounded-md border border-line bg-paper text-ink-soft hover:border-ink/40 disabled:opacity-35"
                >
                  <ArrowDown aria-hidden className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      </Group>
      <MusicGroup />
    </>
  );
}

/** Música de la apertura: si suena, qué estilo y, con «Vuestra canción», la subida. */
function MusicGroup() {
  const { draft, setTheme } = useEditor();
  const [listening, setListening] = useState(false);
  const stopTimer = useRef(0);
  const { music, musicStyle } = draft.theme;

  // Al salir del apartado, la muestra se apaga.
  useEffect(
    () => () => {
      window.clearTimeout(stopTimer.current);
      stopAmbient(0.2);
    },
    [],
  );

  const listen = () => {
    window.clearTimeout(stopTimer.current);
    if (listening) {
      stopAmbient(0.4);
      setListening(false);
      return;
    }
    unlockAudio();
    stopAmbient(0.1);
    startAmbient(musicStyle, draft.content.song);
    setListening(true);
    // Una muestra corta: se apaga sola a los 12 s.
    stopTimer.current = window.setTimeout(() => {
      stopAmbient(1.5);
      setListening(false);
    }, 12_000);
  };

  return (
    <Group title="Música">
      <ChoiceCard
        type="checkbox"
        label="Música al abrir"
        description="Suena desde que se levanta la portada hasta llegar a la invitación. Cada invitado puede silenciarla."
        checked={music}
        onChange={(e) => setTheme({ ...draft.theme, music: e.target.checked })}
      />
      {music ? (
        <>
          <div
            role="radiogroup"
            aria-label="Estilo de música"
            className="mt-4 grid gap-3 sm:grid-cols-2"
          >
            {MUSIC_IDS.map((id) => (
              <Choice
                key={id}
                name="musicStyle"
                value={id}
                label={MUSICS[id].label}
                description={MUSICS[id].description}
                swatch={null}
              />
            ))}
          </div>
          {musicStyle === "propia" ? (
            <div className="mt-4">
              <MediaField
                kind="audio"
                label="Vuestra canción"
                path={["song"]}
                hint="MP3 o M4A, hasta 30 MB. Subid solo música que podáis usar (vuestra, con licencia o con permiso del autor)."
              />
            </div>
          ) : null}
          <button
            type="button"
            onClick={listen}
            aria-pressed={listening}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-[0.875rem] text-ink hover:border-ink/40"
          >
            {listening ? (
              <Square aria-hidden className="size-3.5" />
            ) : (
              <Play aria-hidden className="size-3.5" />
            )}
            {listening ? "Parar" : "Escuchar una muestra"}
          </button>
        </>
      ) : null}
    </Group>
  );
}
