"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la duodécima tanda (ronda 38): una cometa que sube al tirar del hilo,
 * un reloj de arena que se voltea y un faro que se enciende y barre la costa.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Cometa: sube al tirar del hilo ─────────────── */

function KiteCover({ event, onOpen, reduce }: ConceptProps) {
  const [height, setHeight] = useState(0);
  const flying = height >= 0.98;
  const hosts = hostsOf(event);
  const pull = () => {
    if (flying) return;
    playPaper(0.4);
    const done = () => haptic([10, 30, 10]);
    if (reduce) {
      setHeight(1);
      done();
      return;
    }
    animate(height, 1, {
      duration: 1.4,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: setHeight,
      onComplete: done,
    });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#9cc9e6,#d8ecf3_52%,#e6d6aa_52%,#f3ead2)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Día de viento para</p>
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
          data-kite={flying ? "volando" : "en-el-suelo"}
          className="relative mt-2 h-[min(44svh,20rem)] w-full"
        >
          {/* El hilo, desde la mano (abajo a la izquierda) hasta la cometa. */}
          <svg
            aria-hidden
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <path
              d={`M22 100 Q${40 + height * 6} ${96 - height * 30} ${50 + height * 6} ${72 - height * 46}`}
              fill="none"
              stroke="#5b4a3a"
              strokeWidth="0.6"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          {/* La cometa y su cola de lazos con los nombres. */}
          <div
            className="absolute left-1/2 flex flex-col items-center"
            style={{
              bottom: `${10 + height * 46}%`,
              transform: `translateX(${-50 + height * 18}%) rotate(${-8 + height * 14}deg)`,
            }}
          >
            <svg
              viewBox="0 0 80 100"
              aria-hidden
              className="w-20 drop-shadow-[0_8px_10px_rgb(40_60_80/0.25)]"
            >
              <path d="M40 2L76 40 40 98 4 40z" fill="#e0533d" />
              <path d="M40 2L76 40H4z" fill="#f2c230" />
              <path d="M40 2v96M4 40h72" stroke="#7a2e1f" strokeWidth="1.5" />
            </svg>
            <div aria-hidden className="flex flex-col items-center gap-1">
              {[hosts.first, "♥", hosts.second ?? ""].filter(Boolean).map((t, i) => (
                <span
                  key={i}
                  className="rounded-[3px] bg-white/85 px-1.5 text-[0.6875rem] font-semibold text-[#7a2e1f]"
                  style={{ transform: `rotate(${(i % 2 ? 1 : -1) * 10}deg)` }}
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
        <After reduce={reduce} className="mt-2 text-[0.9375rem]">
          <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time> · {event.city}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={pull}
            disabled={flying}
            className="mt-3 rounded-full bg-[#b03a28] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {flying ? "¡Vuela!" : "Tirar del hilo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Reloj de arena: se voltea y cae la arena ─────────────── */

function HourglassCover({ event, onOpen, reduce }: ConceptProps) {
  const [flipped, setFlipped] = useState(false);
  const [sand, setSand] = useState(0);
  const done = sand >= 0.98;

  const flip = () => {
    if (flipped) return;
    setFlipped(true);
    playPaper(0.2);
    if (reduce) {
      setSand(1);
      haptic(20);
      return;
    }
    animate(0, 1, {
      duration: 3,
      delay: 0.5,
      ease: "linear",
      onUpdate: setSand,
      onComplete: () => {
        haptic([10, 30, 10]);
        playNotes([880, 1175], "sine", 0.18);
      },
    });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="paper-grain absolute inset-0 opacity-60" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Cuenta atrás para</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        {/* El reloj: dos ampollas de cristal con arena entre dos maderas. */}
        <div
          data-hourglass={done ? "vacio" : flipped ? "cayendo" : "quieto"}
          onPointerDown={(e) => {
            stop(e);
            flip();
          }}
          className="mt-5 flex cursor-pointer flex-col items-center transition-transform duration-500"
          style={{ transform: flipped ? "rotate(180deg)" : "none" }}
        >
          <span className="h-3 w-32 rounded-[3px] bg-[#7a4a2c]" />
          <svg viewBox="0 0 100 160" aria-hidden className="h-44 w-28">
            <defs>
              <clipPath id="ampolla-arriba">
                <path d="M14 4h72c0 30-30 50-34 76h-4C44 54 14 34 14 4z" />
              </clipPath>
              <clipPath id="ampolla-abajo">
                <path d="M48 80h4c4 26 34 46 34 76H14c0-30 30-50 34-76z" />
              </clipPath>
            </defs>
            <path
              d="M14 4h72c0 30-30 50-34 76 4 26 34 46 34 76H14c0-30 30-50 34-76C44 54 14 34 14 4z"
              fill="rgb(220 236 240 / 0.6)"
              stroke="#9cb3bb"
              strokeWidth="1.5"
            />
            {/* Antes de voltear, la arena está abajo; al voltear (girado), cae de nuevo. */}
            <rect
              clipPath="url(#ampolla-abajo)"
              x="0"
              y={flipped ? 80 : 106}
              width="100"
              height={flipped ? 50 * (1 - sand) : 50}
              fill="#d9a441"
            />
            <rect
              clipPath="url(#ampolla-arriba)"
              x="0"
              y="4"
              width="100"
              height={flipped ? 50 * sand : 0}
              fill="#d9a441"
            />
            {flipped && !done ? <path d="M50 80V20" stroke="#d9a441" strokeWidth="1.5" /> : null}
          </svg>
          <span className="h-3 w-32 rounded-[3px] bg-[#7a4a2c]" />
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {done ? "¡Se acabó la espera!" : "Cuando caiga el último grano:"}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={flip}
            disabled={flipped}
            className="mt-3 rounded-full bg-[#7a4a2c] px-6 py-2.5 text-[0.9375rem] font-medium text-[#f6ead0] disabled:opacity-70"
          >
            {done ? "Ya es la hora" : flipped ? "Cayendo…" : "Dar la vuelta al reloj"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Faro: se enciende y el haz barre la costa ─────────────── */

/** Dónde está la lámpara del faro y hacia dónde queda la casa del lugar (grados, 0 = derecha). */
const LAMP = { x: 104, y: 118 };
const VENUE_AT = { x: 286, y: 196 };
const VENUE_ANGLE = (Math.atan2(VENUE_AT.y - LAMP.y, VENUE_AT.x - LAMP.x) * 180) / Math.PI;
/** El haz empieza mirando a la izquierda y baja por el mar hasta la derecha, lejos de los nombres. */
const BEAM_START = 168;

function LighthouseCover({ event, onOpen, reduce }: ConceptProps) {
  // El faro se enciende y su haz se barre con el dedo hasta dar con la casa del lugar.
  const [lit, setLit] = useState(false);
  const [angle, setAngle] = useState(BEAM_START);
  const [found, setFound] = useState(false);
  const drag = useRef<{ x: number; start: number; moved: boolean } | null>(null);
  const turnOn = () => {
    if (lit) return;
    setLit(true);
    haptic(10);
    playNotes([392], "sine", 0.3);
  };
  const land = () => {
    setAngle(VENUE_ANGLE);
    setFound(true);
    haptic([10, 40, 10]);
    playNotes([392, 523, 659], "sine", 0.25);
  };
  /** Enciende el faro y lleva el haz solo hasta la casa (el botón y un toque). */
  const sweep = () => {
    if (found) return;
    turnOn();
    if (reduce) return land();
    animate(lit ? angle : BEAM_START, VENUE_ANGLE, {
      duration: 1.6,
      ease: "easeInOut",
      onUpdate: setAngle,
      onComplete: land,
    });
  };
  const aim = (a: number) => {
    const next = Math.min(200, Math.max(10, a));
    if (Math.abs(next - VENUE_ANGLE) < 5) return land();
    setAngle(next);
  };
  // La casa se ilumina cuando el haz pasa por encima.
  const onVenue = found || (lit && Math.abs(angle - VENUE_ANGLE) < 9);
  const rad = (angle * Math.PI) / 180;
  const venue = event.venues.at(-1)?.name ?? event.city;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#0b1530,#1a2c50_58%,#0a1628)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#e9eef6]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Faro de guía para</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        {/* La costa de noche: se toca para encender y se arrastra para barrer con el haz. */}
        <div
          data-lighthouse={found ? "encendido" : lit ? "buscando" : "apagado"}
          onPointerDown={(e) => {
            stop(e);
            if (found) return;
            turnOn();
            drag.current = { x: e.clientX, start: lit ? angle : BEAM_START, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || found) return;
            e.stopPropagation();
            const dx = e.clientX - d.x;
            if (Math.abs(dx) > 4) d.moved = true;
            aim(d.start - dx * 0.8);
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d || found) return;
            if (!d.moved) return sweep();
            // Si se suelta cerca de la casa, el haz se queda en ella.
            if (Math.abs(angle - VENUE_ANGLE) < 14) land();
          }}
          className="relative mt-4 -mx-6 w-[calc(100%+3rem)] max-w-[26rem] cursor-grab touch-none active:cursor-grabbing"
        >
          <svg
            viewBox="0 0 340 290"
            aria-hidden
            className="w-full [mask-image:linear-gradient(180deg,#000_80%,transparent)]"
          >
            <defs>
              <linearGradient id="faro-beam" x1="0" x2="1">
                <stop offset="0" stopColor="#fff1c2" stopOpacity="0.85" />
                <stop offset="1" stopColor="#fff1c2" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="faro-halo">
                <stop offset="0" stopColor="#fff1c2" stopOpacity="0.9" />
                <stop offset="1" stopColor="#fff1c2" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="faro-sea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1d3560" />
                <stop offset="1" stopColor="#0a1628" />
              </linearGradient>
            </defs>
            {/* Estrellas y luna. */}
            {[
              [30, 30],
              [70, 64],
              [150, 20],
              [200, 58],
              [250, 26],
              [320, 70],
              [180, 100],
            ].map(([x, y], k) => (
              <circle key={k} cx={x} cy={y} r={k % 2 ? 1 : 1.5} fill="#e9eef6" opacity="0.8" />
            ))}
            <path d="M300 22a16 16 0 1 0 12 26 13 13 0 1 1-12-26z" fill="#f3ead2" />
            {/* El mar, con su brillo bajo el faro y las olas. */}
            <rect x="-40" y="206" width="420" height="90" fill="url(#faro-sea)" />
            {lit ? (
              <path
                d={`M${LAMP.x - 30} 214h60l-10 6h-40zM${LAMP.x - 18} 228h36l-6 5h-24z`}
                fill="#fff1c2"
                opacity="0.35"
              />
            ) : null}
            <g stroke="#3e5a8a" strokeWidth="1.5" fill="none" strokeLinecap="round">
              <path d="M150 232q8-4 16 0t16 0M210 252q8-4 16 0t16 0M40 262q8-4 16 0t16 0M250 226q6-3 12 0" />
            </g>
            {/* El acantilado con la casa del lugar. */}
            <path d="M228 208c8-14 20-12 30-14l40-2c14 0 28 6 42 4v20H228z" fill="#101a2e" />
            <g transform={`translate(${VENUE_AT.x - 14} ${VENUE_AT.y - 18})`}>
              <path d="M0 10 14 0l14 10z" fill={onVenue ? "#b5542f" : "#2a3550"} />
              <rect x="2" y="10" width="24" height="16" fill={onVenue ? "#f6ead0" : "#26324c"} />
              <rect x="10" y="14" width="7" height="7" fill={onVenue ? "#ffcf5a" : "#141c2e"} />
            </g>
            {/* El haz: sale de la lámpara y gira con el dedo. */}
            {lit ? (
              <polygon
                points={`${LAMP.x},${LAMP.y} ${LAMP.x + 320 * Math.cos(rad - 0.12)},${LAMP.y + 320 * Math.sin(rad - 0.12)} ${LAMP.x + 320 * Math.cos(rad + 0.12)},${LAMP.y + 320 * Math.sin(rad + 0.12)}`}
                fill="url(#faro-beam)"
                style={{ mixBlendMode: "screen" }}
              />
            ) : null}
            {/* Las rocas y el faro: torre a rayas, galería con barandilla, linterna y cúpula. */}
            <path d="M44 214c6-16 20-20 34-20h56c14 0 24 8 30 20z" fill="#141c2e" />
            <defs>
              <clipPath id="faro-torre">
                <path d="M90 196l6-62h16l6 62z" />
              </clipPath>
            </defs>
            <g clipPath="url(#faro-torre)">
              <rect x="86" y="130" width="40" height="70" fill="#f4efe6" />
              {[140, 162, 184].map((y) => (
                <rect key={y} x="86" y={y} width="40" height="11" fill="#c8312b" />
              ))}
            </g>
            <rect x="101" y="182" width="6" height="14" rx="3" fill="#3a2a1c" />
            <rect x="90" y="128" width="28" height="6" fill="#1b2236" />
            <path
              d="M90 128v-6M95 128v-6M100 128v-6M105 128v-6M110 128v-6M115 128v-6M118 128v-6"
              stroke="#1b2236"
              strokeWidth="1.2"
            />
            <rect
              x="96"
              y="108"
              width="16"
              height="16"
              fill={lit ? "#fff1c2" : "#3a4660"}
              stroke="#1b2236"
              strokeWidth="2"
            />
            <path d="M104 108v16" stroke="#1b2236" strokeWidth="1.2" />
            {lit ? <circle cx={LAMP.x} cy={LAMP.y} r="16" fill="url(#faro-halo)" /> : null}
            <path d="M94 108q10-14 20 0z" fill="#1b2236" />
            <path d="M104 94v4" stroke="#1b2236" strokeWidth="2" />
          </svg>
          {/* El cartel del lugar asoma cuando el haz lo encuentra. */}
          <span
            className="absolute right-4 rounded-[3px] bg-[#f6ead0] px-2 py-0.5 text-[0.75rem] font-semibold text-[#0b1530]"
            style={{
              top: `${((VENUE_AT.y - 52) / 290) * 100}%`,
              visibility: found ? "visible" : "hidden",
            }}
          >
            {venue}
          </span>
        </div>
        <After reduce={reduce} className="mt-3 text-[0.9375rem]">
          {found
            ? `Rumbo a ${event.city}:`
            : lit
              ? "Barre la costa con el haz hasta dar con la casa."
              : "Enciende el faro y busca el camino con su luz."}
          <span className="block font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={sweep}
            disabled={found}
            className="mt-3 rounded-full bg-[#ffe9a8] px-6 py-2.5 text-[0.9375rem] font-medium text-[#0f1a33] disabled:opacity-70"
          >
            {found ? "Faro encendido" : "Encender el faro"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const ELEVENTH_NEW_COVERS = {
  cometa: KiteCover,
  reloj: HourglassCover,
  faro: LighthouseCover,
};
