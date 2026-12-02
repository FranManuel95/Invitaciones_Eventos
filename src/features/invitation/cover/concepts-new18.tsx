"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimonovena tanda (ronda 38): un cascanueces que abre la nuez con
 * la fecha, una hamaca entre palmeras que se mece y una cesta de pícnic con el menú dentro.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Cascanueces: se baja la palanca y la nuez se abre ─────────────── */

/** Lo que hay que bajar la palanca con el dedo (en píxeles) para partir la nuez. */
const LEVER_PULL = 110;

function NutcrackerCover({ event, onOpen, reduce }: ConceptProps) {
  // La palanca de la espalda se baja con el dedo: la mandíbula sube y, al final, la nuez se parte.
  const [press, setPress] = useState(0);
  const [cracked, setCracked] = useState(false);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const crack = () => {
    if (cracked) return;
    setPress(1);
    setCracked(true);
    haptic([30, 20, 10]);
    playNotes([784, 659, 523, 659, 784], "triangle", 0.1);
  };
  const pull = () => {
    if (cracked) return;
    if (reduce) return crack();
    animate(press, 1, { duration: 0.35, ease: "easeIn", onUpdate: setPress, onComplete: crack });
  };
  const letGo = (from: number) => {
    if (reduce) return setPress(0);
    animate(from, 0, { duration: 0.3, ease: "easeOut", onUpdate: setPress });
  };
  // La palanca gira sobre la nuca; la mandíbula sube lo que baja la palanca.
  const lever = -38 + press * 46;
  const jaw = press * 9;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#2c4a3a,#122319_75%)]"
      />
      {/* Copos de nieve quietos, como en un escaparate de Navidad. */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle,rgb(255_255_255/0.5)_0_1.5px,transparent_2px)] bg-[length:46px_46px] opacity-40"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#f4ead6]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Cuento de invierno de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        <div
          data-cascanueces={cracked ? "abierta" : "entera"}
          onPointerDown={(e) => {
            stop(e);
            if (cracked) return;
            drag.current = { y: e.clientY, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || cracked) return;
            e.stopPropagation();
            const dy = e.clientY - d.y;
            if (Math.abs(dy) > 4) d.moved = true;
            const next = Math.min(1, Math.max(0, dy / LEVER_PULL));
            if (next >= 1) {
              drag.current = null;
              return crack();
            }
            setPress(next);
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            // Un toque sin bajar la palanca la baja entera.
            if (!d.moved) return pull();
            letGo(press);
          }}
          className={`relative mt-4 w-full max-w-[18rem] touch-none [@media(max-height:720px)]:max-w-[12.5rem] ${cracked ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          <svg viewBox="0 0 170 230" aria-hidden className="w-full overflow-visible">
            {/* La palanca, detrás de la cabeza, con su pomo. */}
            <g transform={`rotate(${lever} 96 96)`}>
              <rect x="94" y="91" width="64" height="9" rx="4" fill="#8a1c26" />
              <circle cx="158" cy="95.5" r="7" fill="#d4af37" />
            </g>
            {/* El gorro alto con su penacho y la banda dorada. */}
            <path
              d="M72 4c4 6 2 12-2 14"
              stroke="#f4ead6"
              strokeWidth="5"
              strokeLinecap="round"
              fill="none"
            />
            <rect x="52" y="14" width="40" height="44" rx="4" fill="#1a1a1a" />
            <rect x="50" y="52" width="44" height="7" fill="#d4af37" />
            <path d="M66 30h12l-6 10z" fill="#d4af37" />
            {/* La cara: ojos grandes, mofletes, bigote y barba blanca. */}
            <rect x="54" y="59" width="36" height="30" rx="5" fill="#f2d2b6" />
            <circle cx="64" cy="69" r="3" fill="#1a1a1a" />
            <circle cx="80" cy="69" r="3" fill="#1a1a1a" />
            <circle cx="65" cy="68" r="1" fill="#fff" />
            <circle cx="81" cy="68" r="1" fill="#fff" />
            <circle cx="59" cy="78" r="3.5" fill="#e88a8a" opacity="0.7" />
            <circle cx="85" cy="78" r="3.5" fill="#e88a8a" opacity="0.7" />
            <path d="M60 82q12-8 24 0q-12 4-24 0z" fill="#fff" />
            {/* La boca abierta, con la nuez dentro. */}
            <rect x="58" y="86" width="28" height={16 - jaw} fill="#3a1a12" />
            {!cracked ? (
              <ellipse
                cx="72"
                cy={95 - jaw / 3}
                rx={11 - press * 1.5}
                ry={9 - press * 2}
                fill="url(#nuez)"
              />
            ) : null}
            <defs>
              <radialGradient id="nuez" cx="0.35" cy="0.3">
                <stop offset="0" stopColor="#c08a52" />
                <stop offset="1" stopColor="#6b4320" />
              </radialGradient>
            </defs>
            {/* La mandíbula con la barba, que sube al bajar la palanca. */}
            <g transform={`translate(0 ${-jaw})`}>
              <path d="M56 102h32v6q-16 14-32 0z" fill="#fff" />
              <rect x="58" y="101" width="28" height="4" fill="#f2d2b6" />
            </g>
            {/* La chaqueta roja con charreteras, botones dorados y el cinturón blanco. */}
            <path d="M48 112h48l4 50H44z" fill="#b8232f" />
            <rect x="40" y="110" width="16" height="8" rx="3" fill="#d4af37" />
            <rect x="88" y="110" width="16" height="8" rx="3" fill="#d4af37" />
            {[122, 132, 142].map((y) => (
              <circle key={y} cx="72" cy={y} r="2.2" fill="#d4af37" />
            ))}
            <rect x="44" y="150" width="56" height="7" fill="#f4ead6" />
            <rect x="68" y="149" width="8" height="9" fill="#d4af37" />
            <rect x="38" y="116" width="8" height="34" rx="4" fill="#b8232f" />
            <rect x="98" y="116" width="8" height="34" rx="4" fill="#b8232f" />
            {/* Pantalón azul, botas y la peana. */}
            <rect x="52" y="162" width="16" height="36" fill="#1f3a6b" />
            <rect x="76" y="162" width="16" height="36" fill="#1f3a6b" />
            <rect x="50" y="196" width="20" height="10" rx="2" fill="#1a1a1a" />
            <rect x="74" y="196" width="20" height="10" rx="2" fill="#1a1a1a" />
            <rect x="34" y="206" width="76" height="12" rx="3" fill="#6b4320" />
            {/* Partida: las dos cáscaras a los lados y, en medio, el corazón de la nuez. */}
            {cracked ? (
              <g className={reduce ? "" : "animate-[nuez-sale_0.6s_ease-out_both]"}>
                <path
                  d="M118 212a12 9 0 0 1 0-18z"
                  fill="#8a5a2c"
                  transform="rotate(-25 118 203)"
                />
                <path d="M140 194a12 9 0 0 1 0 18z" fill="#8a5a2c" transform="rotate(25 140 203)" />
                <path
                  d="M129 214c-8-6-12-10-12-14a6 6 0 0 1 12-2 6 6 0 0 1 12 2c0 4-4 8-12 14z"
                  fill="#e8c89a"
                  stroke="#b0844c"
                />
              </g>
            ) : null}
          </svg>
          {cracked ? (
            <span className="absolute right-0 bottom-[16%] rounded-[4px] bg-[#f4ead6] px-2 py-0.5 text-[0.75rem] font-semibold text-[#3a2416]">
              ¡Sí!
            </span>
          ) : null}
        </div>
        <After reduce={reduce} className="mt-3 text-[0.9375rem]">
          {cracked
            ? "Dentro de la nuez venía la fecha:"
            : "Baja la palanca de su espalda para partir la nuez."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={pull}
            disabled={cracked}
            className="mt-3 rounded-full bg-[#d4af37] px-6 py-2.5 text-[0.9375rem] font-medium text-[#1a1408] disabled:opacity-70"
          >
            {cracked ? "Nuez abierta" : "Partir la nuez"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Hamaca: se mece entre dos palmeras ─────────────── */

function HammockCover({ event, onOpen, reduce }: ConceptProps) {
  const [rocking, setRocking] = useState(false);
  const rock = () => {
    if (rocking) return;
    setRocking(true);
    playPaper(0.6);
    haptic([8, 40, 8]);
  };
  const hosts = hostsOf(event);
  const palm = (flip: boolean) => (
    <svg viewBox="0 0 60 200" aria-hidden className={`h-64 ${flip ? "-scale-x-100" : ""}`}>
      <path d="M30 200C26 150 34 90 26 40" stroke="#6b4a2a" strokeWidth="6" fill="none" />
      <path
        d="M26 40C10 30-4 40-6 52M26 40C40 26 58 30 66 44M26 40C20 22 26 8 40 2M26 40C12 22 0 18-6 22"
        stroke="#2f6b3f"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#ffd7a8,#ffb38a_40%,#f6e3c4_70%,#e9d3a6)]"
      />
      <span
        aria-hidden
        className="absolute top-[24%] left-1/2 block size-24 -translate-x-1/2 rounded-full bg-[#ffef9f] opacity-80"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a2416]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Sin prisa, se casan</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        <div
          data-hamaca={rocking ? "meciendose" : "quieta"}
          onPointerDown={(e) => {
            stop(e);
            rock();
          }}
          className="relative mt-2 flex w-full cursor-pointer items-end justify-between"
        >
          {palm(false)}
          {/* La hamaca: una curva de tela con los nombres bordados. */}
          <div
            className={`absolute top-[28%] left-1/2 w-[58%] origin-top -translate-x-1/2 ${rocking && !reduce ? "animate-[hammock-rock_2.8s_ease-in-out_infinite]" : ""}`}
          >
            <svg viewBox="0 0 200 60" aria-hidden className="w-full">
              <path d="M0 4Q100 70 200 4" stroke="#8a6a4a" strokeWidth="2" fill="none" />
              <path d="M12 10Q100 66 188 10L182 18Q100 74 18 18Z" fill="#e4572e" />
              <path d="M30 22Q100 60 170 22" stroke="#ffd166" strokeWidth="3" fill="none" />
            </svg>
            <span
              className="absolute inset-x-0 top-[62%] text-[0.75rem] font-semibold text-[#3a2416]"
              translate="no"
            >
              {hosts.first} &amp; {hosts.second}
            </span>
          </div>
          {palm(true)}
        </div>
        <After reduce={reduce} className="mt-2 text-[0.9375rem]">
          {rocking ? "Así, tranquilos, hasta el" : "Mece la hamaca y desconecta."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={rock}
            disabled={rocking}
            className="mt-3 rounded-full bg-[#b5401f] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {rocking ? "Meciéndose…" : "Mecer la hamaca"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Cesta de pícnic: se levanta la tapa y dentro está el menú ─────────────── */

function PicnicCover({ event, onOpen, reduce }: ConceptProps) {
  // La tapa se levanta con el dedo hacia arriba; pasada la mitad, se queda abierta.
  const [open, setOpen] = useState(false);
  const [tilt, setTilt] = useState(0);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const lift = () => {
    if (open) return;
    setOpen(true);
    playPaper(0.3);
    haptic(14);
    if (reduce) return setTilt(1);
    animate(tilt, 1, { duration: 0.5, ease: "easeOut", onUpdate: setTilt });
  };
  const letGo = (from: number) => {
    if (from >= 0.45) return lift();
    if (reduce) return setTilt(0);
    animate(from, 0, { duration: 0.3, ease: "easeIn", onUpdate: setTilt });
  };
  // Mimbre tejido: tiras verticales y horizontales cruzadas.
  const wicker =
    "repeating-linear-gradient(90deg, rgb(122 82 40 / 0.35) 0 2px, transparent 2px 10px), repeating-linear-gradient(0deg, #c99a5b 0 5px, #b3854a 5px 10px)";
  const dishes = event.menu
    .filter((m) => !m.childrenOnly)
    .slice(0, 3)
    .map((m) => m.description);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      {/* El mantel de cuadros sobre la hierba. */}
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "repeating-linear-gradient(0deg, rgb(200 50 50 / 0.16) 0 24px, transparent 24px 48px), repeating-linear-gradient(90deg, rgb(200 50 50 / 0.16) 0 24px, transparent 24px 48px), #fbf5ea",
        }}
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a2416]">
        <p className="rounded-full bg-[#fbf5ea] px-3 text-[0.75rem] tracking-[0.22em] uppercase">
          Pícnic de boda de
        </p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 rounded-[6px] bg-[#fbf5ea] px-3 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        <div
          data-picnic={open ? "abierta" : "cerrada"}
          onPointerDown={(e) => {
            stop(e);
            if (open) return;
            drag.current = { y: e.clientY, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            e.stopPropagation();
            const dy = d.y - e.clientY;
            if (Math.abs(dy) > 4) d.moved = true;
            setTilt(Math.min(1, Math.max(0, dy / 110)));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            // Un toque sin levantarla la abre entera.
            if (!d.moved) return lift();
            letGo(tilt);
          }}
          className={`relative mt-8 h-56 w-64 touch-none [perspective:800px] ${open ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          {/* El asa y la tapa de mimbre, que se levanta hacia atrás. */}
          {/* Dentro, el forro de cuadros con una barra de pan y una botella asomando. */}
          <div
            aria-hidden
            className="absolute inset-x-2 top-[4.5rem] h-8 overflow-hidden rounded-t-[6px]"
            style={{
              background:
                "repeating-linear-gradient(0deg, rgb(200 50 50 / 0.5) 0 6px, transparent 6px 12px), repeating-linear-gradient(90deg, rgb(200 50 50 / 0.5) 0 6px, transparent 6px 12px), #fbf5ea",
              visibility: tilt > 0.05 ? "visible" : "hidden",
            }}
          >
            <span className="absolute bottom-0 left-6 block h-10 w-6 -rotate-[20deg] rounded-full bg-[#d9a45a] ring-1 ring-[#a8743a]" />
            <span className="absolute right-10 bottom-0 block h-12 w-4 rounded-t-[6px] bg-[#3f6b3a]" />
          </div>
          {/* El asa y la tapa de mimbre, con sus correas, que se levanta hacia atrás. */}
          <div
            className="absolute inset-x-2 top-10 h-16 origin-top rounded-t-[10px] ring-2 ring-[#7a5228]"
            style={{
              background: wicker,
              transform: `rotateX(${-120 * tilt}deg) translateY(${-6 * tilt}px)`,
            }}
          >
            <span
              aria-hidden
              className="absolute -top-8 left-1/2 h-10 w-24 -translate-x-1/2 rounded-t-full border-[5px] border-b-0 border-[#7a5228]"
            />
            {[16, 76].map((x) => (
              <span
                key={x}
                aria-hidden
                className="absolute top-0 block h-[5.5rem] w-4 bg-[#6b3f1f]"
                style={{ left: `${x}%` }}
              >
                <span className="absolute top-12 left-0.5 block size-3 rounded-[2px] border-2 border-[#d4af37]" />
              </span>
            ))}
          </div>
          <div
            className="absolute inset-x-0 bottom-0 flex h-36 flex-col items-center justify-center rounded-b-[12px] ring-2 ring-[#7a5228]"
            style={{ background: wicker }}
          >
            {open ? (
              <div className="w-[85%] rounded-[4px] bg-[#fffaf0] px-3 py-2 text-left shadow-[0_4px_10px_rgb(0_0_0/0.2)]">
                <p className="text-[0.625rem] tracking-[0.16em] uppercase">Dentro de la cesta</p>
                <ul className="mt-1 list-disc pl-4 text-[0.75rem] leading-snug">
                  {dishes.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <span className="rounded-[3px] bg-[#fffaf0] px-2 py-1 text-[0.75rem] font-semibold">
                <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
              </span>
            )}
          </div>
        </div>
        <After
          reduce={reduce}
          className="mt-5 rounded-[6px] bg-[#fbf5ea] px-3 py-1 text-[0.9375rem]"
        >
          {open
            ? `El menú del día, en ${event.city}.`
            : "Levanta la tapa con el dedo: hemos traído comida."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={lift}
            disabled={open}
            className="mt-3 rounded-full bg-[#a8243a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {open ? "Cesta abierta" : "Levantar la tapa"}
          </button>
          <div className="rounded-full bg-[#fbf5ea]">
            <OpenHint onOpen={onOpen} />
          </div>
        </div>
      </div>
    </div>
  );
}

export const EIGHTEENTH_NEW_COVERS = {
  cascanueces: NutcrackerCover,
  hamaca: HammockCover,
  picnic: PicnicCover,
};
