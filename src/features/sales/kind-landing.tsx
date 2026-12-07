import type { Metadata } from "next";
import Link from "next/link";
import { kindDemo } from "@/data/demo/kind-events";
import { hostNames } from "@/lib/event-kind";
import { KIND_LANDINGS, LANDING_KINDS, type LandingKind } from "@/lib/sales/kinds";
import { siteUrl } from "@/lib/site";
import { isConceptCover, templatesFor, TEMPLATES } from "@/lib/theme";
import { ContactForm } from "./contact-form";
import { PhoneDemo } from "./phone-demo";
import { SalesFooter } from "./sales-footer";
import { SampleBook, type SampleFamily } from "./sample-book";

/*
 * La página de venta de un tipo de evento que no es boda (cumpleaños, comuniones, bautizos, XV
 * años y aniversarios). Tiene la misma voz y los mismos materiales que la de bodas, pero más
 * corta: qué es, un ejemplo de verdad en el móvil, lo que incluye, las plantillas y el formulario.
 */

const shell = "mx-auto w-full max-w-6xl px-6 sm:px-10";
const DEMO = "/i/familia-garcia";

/** Título, descripción e indexación (solo con dominio propio, como la portada de bodas). */
export function kindMetadata(kind: LandingKind): Metadata {
  const landing = KIND_LANDINGS[kind];
  const url = siteUrl();
  return {
    title: { absolute: landing.metaTitle },
    description: landing.metaDescription,
    ...(url
      ? {
          robots: { index: true, follow: true },
          alternates: { canonical: `${url}${landing.path}` },
        }
      : {}),
  };
}

/** Las plantillas del tipo, con las capturas de su propio ejemplo y enlace a él. */
function families(kind: LandingKind): SampleFamily[] {
  const item = (id: string) => ({
    id,
    label: TEMPLATES[id as keyof typeof TEMPLATES].label,
    description: TEMPLATES[id as keyof typeof TEMPLATES].description,
    href: `${DEMO}?tipo=${kind}&plantilla=${id}`,
    src: `/venta/tipos/${kind}/${id}.webp`,
  });
  const ids = templatesFor(kind);
  const objects = ids.filter((id) => isConceptCover(TEMPLATES[id].look.cover!));
  const paper = ids.filter((id) => !isConceptCover(TEMPLATES[id].look.cover!));
  return [
    {
      id: "objetos",
      label: "Objetos",
      note: "La invitación es otra cosa: un periódico, un décimo que se rasca, una carta del tarot, un disco.",
      templates: objects.map(item),
    },
    {
      id: "papel",
      label: "Papel y acuarela",
      note: "Acuarelas y papeles, cada una con su sobre que se abre.",
      templates: paper.map(item),
    },
  ];
}

export function KindLanding({ kind }: { kind: LandingKind }) {
  const landing = KIND_LANDINGS[kind];
  const demo = kindDemo(kind)!.event;
  const demoHref = `${DEMO}?tipo=${kind}&plantilla=${landing.demoTemplate}`;
  return (
    <div className="venta">
      <div className="v-ink relative overflow-hidden">
        <header className={`${shell} pt-6`}>
          <div className="flex items-center justify-between gap-6">
            <Link href="/" className="flex items-baseline gap-2.5">
              <span className="v-display text-[1.875rem] leading-none">eFeLe</span>
              <span className="text-[0.8125rem] text-[var(--niebla)]">Invitaciones</span>
            </Link>
            <nav aria-label="Principal" className="flex items-center gap-6 text-[0.9375rem]">
              <Link href="/ejemplos" className="v-link">
                Ejemplos
              </Link>
              <Link href="/entrar" className="v-link">
                Entrar
              </Link>
            </nav>
          </div>
          {/* Los tipos de celebración: el de esta página, marcado. */}
          <nav
            aria-label="Celebraciones"
            className="-mx-6 mt-6 flex gap-2 overflow-x-auto px-6 pb-1 text-[0.875rem] sm:mx-0 sm:px-0"
          >
            {[
              { href: "/", label: "Bodas", current: false },
              ...LANDING_KINDS.map((k) => ({
                href: KIND_LANDINGS[k].path,
                label: KIND_LANDINGS[k].nav,
                current: k === kind,
              })),
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={link.current ? "page" : undefined}
                className={`shrink-0 rounded-full px-4 py-2 ${link.current ? "bg-[var(--papel)] text-[var(--tinta)]" : "border border-[var(--tinta-3)] text-[var(--niebla)] hover:border-[var(--oro)] hover:text-[var(--papel)]"}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </header>

        <section
          aria-labelledby="titular"
          className={`${shell} grid items-center gap-12 pt-10 pb-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16 lg:pb-24`}
        >
          <div>
            <h1
              id="titular"
              className="v-display max-w-[14ch] text-[clamp(3rem,6vw,5.5rem)] leading-[0.98]"
            >
              {landing.title}
            </h1>
            <p className="mt-8 max-w-[46ch] text-[1.125rem] leading-relaxed text-[var(--niebla)]">
              {landing.lead}
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-4">
              <a href="#pedir" className="v-btn v-btn-papel">
                Pedir la nuestra
              </a>
              <Link href={demoHref} className="v-link text-[0.9375rem]">
                Abrir la de ejemplo
              </Link>
            </div>
          </div>
          <figure className="mx-auto">
            <div className="[--s:0.72] sm:[--s:0.8]">
              <PhoneDemo
                src={demoHref}
                title={`Invitación de ejemplo: ${hostNames(demo.couple, " y ")}`}
                poster={{
                  src: `/venta/tipos/${kind}/${landing.demoTemplate}.webp`,
                  alt: `La portada de la invitación de ejemplo de ${hostNames(demo.couple, " y ")}.`,
                }}
              />
            </div>
            <figcaption className="mt-4 max-w-[22rem] text-[0.875rem] text-[var(--niebla)]">
              {landing.demoCaption}
            </figcaption>
          </figure>
        </section>
      </div>

      <main>
        {/* Lo que incluye y el precio, en una sola franja. */}
        <section
          id="precio"
          aria-labelledby="incluye-title"
          className={`${shell} grid gap-12 py-16 sm:py-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16`}
        >
          <div>
            <h2
              id="incluye-title"
              className="v-display text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[0.98]"
            >
              Lo que incluye
            </h2>
            <ul className="mt-10 divide-y divide-[var(--papel-2)] border-y border-[var(--papel-2)]">
              {landing.includes.map((item) => (
                <li key={item} className="py-4 text-[1.0625rem] text-[var(--grafito)]">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="v-filete paper-grain self-start rounded-[3px] bg-[var(--papel)] px-7 py-10 text-center text-[var(--tinta)]">
            {landing.price === null ? (
              <>
                <p className="v-display text-[2rem] leading-tight">Un solo pago</p>
                <p className="mx-auto mt-4 max-w-[30ch] text-[1rem] text-[var(--grafito)]">
                  Sin suscripciones ni cobros por invitado. Contadnos cómo es vuestra celebración y
                  os decimos el precio.
                </p>
              </>
            ) : (
              <>
                <p className="v-num text-[clamp(3.5rem,8vw,4.75rem)] leading-none">
                  {landing.price} €
                </p>
                <p className="mt-2 text-[0.875rem] text-[var(--grafito)]">
                  Una sola vez, para todos vuestros invitados
                </p>
              </>
            )}
            <a href="#pedir" className="v-btn v-btn-lacre mt-8">
              Pedir información
            </a>
          </div>
        </section>

        <section
          id="plantillas"
          aria-labelledby="plantillas-title"
          className="v-ink scroll-mt-4 py-16 sm:py-24"
        >
          <div className={shell}>
            <h2
              id="plantillas-title"
              className="v-display max-w-[16ch] text-[clamp(2.4rem,4.8vw,4rem)] leading-[0.98]"
            >
              Elegid cómo se abre
            </h2>
            <p className="mt-6 max-w-[48ch] text-[1.0625rem] text-[var(--niebla)]">
              Todas con los datos del ejemplo. Tocad una para abrirla.
            </p>
            <div className="mt-12">
              <SampleBook families={families(kind)} />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="preguntas-title"
          className={`${shell} grid gap-16 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32`}
        >
          <div>
            <h2
              id="preguntas-title"
              className="v-display text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[0.98]"
            >
              Preguntas
            </h2>
            <div className="mt-10 border-t border-[var(--tinta)]/30">
              {landing.faqs.map((f) => (
                <details key={f.q} className="group border-b border-[var(--papel-2)]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-[1.0625rem] font-medium [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <span
                      aria-hidden
                      className="text-[1.5rem] leading-none font-light text-[var(--oro-tinta)] transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-6 text-[0.9375rem] leading-relaxed text-[var(--grafito)]">
                    {f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
          <div id="pedir" className="scroll-mt-6">
            <h2 className="v-display text-[clamp(2.4rem,4.4vw,3.75rem)] leading-[0.98]">
              Pedid la vuestra
            </h2>
            <p className="mt-4 text-[1.0625rem] text-[var(--grafito)]">
              Dejadnos vuestros datos y os escribimos para empezar.
            </p>
            <div className="mt-10 rounded-[6px] border-t-[3px] border-[var(--lacre)] bg-white p-6 shadow-[0_30px_60px_-40px_rgb(27_32_51/0.45)] sm:p-8">
              <ContactForm kind={kind} />
            </div>
          </div>
        </section>
      </main>

      <SalesFooter />
    </div>
  );
}
