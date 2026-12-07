import Link from "next/link";
import { KIND_LANDINGS, LANDING_KINDS } from "@/lib/sales/kinds";

const shell = "mx-auto w-full max-w-6xl px-6 sm:px-10";

/** El pie de las páginas de venta: la marca, los demás tipos de evento y los textos legales. */
export function SalesFooter() {
  return (
    <footer className="v-ink">
      <div
        className={`${shell} flex flex-wrap items-start justify-between gap-6 py-10 text-[0.875rem] text-[var(--niebla)]`}
      >
        <div>
          <p className="flex items-baseline gap-2.5 text-[var(--papel)]">
            <span className="v-display text-[1.75rem] leading-none">eFeLe</span>
            <span className="text-[0.8125rem] text-[var(--niebla)]">Invitaciones</span>
          </p>
          <p className="mt-2">
            Un servicio de eFeLe, decoración de eventos.{" "}
            <a
              href="https://www.instagram.com/eventos.efele/"
              target="_blank"
              rel="noopener noreferrer"
              className="v-link"
            >
              @eventos.efele en Instagram
            </a>
          </p>
        </div>
        <nav aria-label="Otras celebraciones" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/" className="v-link">
            Bodas
          </Link>
          {LANDING_KINDS.map((kind) => (
            <Link key={kind} href={KIND_LANDINGS[kind].path} className="v-link">
              {KIND_LANDINGS[kind].nav}
            </Link>
          ))}
        </nav>
        <nav aria-label="Pie de página" className="flex flex-wrap gap-x-6 gap-y-2">
          <Link href="/ejemplos" className="v-link">
            Ver todos los ejemplos
          </Link>
          <Link href="/aviso-legal" className="v-link">
            Aviso legal
          </Link>
          <Link href="/privacidad" className="v-link">
            Privacidad
          </Link>
        </nav>
      </div>
    </footer>
  );
}
