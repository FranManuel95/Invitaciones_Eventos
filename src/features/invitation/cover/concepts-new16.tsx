"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimoséptima tanda (ronda 38): una piñata que se rompe a golpes,
 * un cucurucho de arroz que se lanza sobre los nombres y una vela que se sopla.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Piñata: tres golpes y caen los caramelos ─────────────── */

const CANDIES = Array.from({ length: 14 }, (_, i) => ({
  x: 8 + ((i * 53) % 84),
  y: 52 + ((i * 29) % 22),
  r: (i * 47) % 360,
  c: ["#ff5d8f", "#ffc93c", "#4cc9f0", "#7bd389", "#b388ff"][i % 5],
}));

function PinataCover({ event, onOpen, reduce }: ConceptProps) {
  const [hits, setHits] = useState(0);
  const broken = hits >= 3;
  const hit = () => {
    if (broken) return;
    const next = hits + 1;
    setHits(next);
    haptic(next >= 3 ? [20, 30, 20, 30] : 15);
    if (next >= 3) playNotes([523, 659, 784, 1047], "square", 0.09);
    else playPaper(0.12);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#fff3d6,#ffe1c2)]" />
      {broken
        ? CANDIES.map((c, i) => (
            <span
              key={i}
              aria-hidden
              className={`absolute block h-3 w-5 rounded-full ${reduce ? "" : "animate-[candy-fall_0.9s_ease-in_both]"}`}
              style={{
                left: `${c.x}%`,
                top: `${c.y}%`,
                background: c.c,
                transform: `rotate(${c.r}deg)`,
                animationDelay: `${(i % 5) * 0.06}s`,
              }}
            />
          ))
        : null}
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a1f2c]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">¡Fiesta! Se casan</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        <div
          data-pinata={broken ? "rota" : `golpes-${hits}`}
          onPointerDown={(e) => {
            stop(e);
            hit();
          }}
          className="relative mt-2 flex cursor-pointer flex-col items-center"
        >
          <span aria-hidden className="h-10 w-0.5 bg-[#8a6a4a]" />
          {/* La estrella de siete puntas, de papel de seda, que se abre por la mitad. */}
          <div className="relative size-40">
            {(["l", "r"] as const).map((side) => (
              <svg
                key={side}
                viewBox="0 0 100 100"
                aria-hidden
                className="absolute inset-0 size-full transition-transform duration-500"
                style={{
                  clipPath: side === "l" ? "inset(0 50% 0 0)" : "inset(0 0 0 50%)",
                  transform: broken
                    ? `translate(${side === "l" ? -30 : 30}px, 24px) rotate(${side === "l" ? -24 : 24}deg)`
                    : `rotate(${hits % 2 ? 6 : -4}deg)`,
                  transitionDuration: reduce ? "0ms" : undefined,
                }}
              >
                <polygon
                  points="50,4 61,34 94,30 70,52 86,84 54,68 30,94 32,62 6,52 36,38"
                  fill="#ff5d8f"
                  stroke="#b8336a"
                  strokeWidth="2"
                />
                <circle cx="50" cy="52" r="16" fill="#ffc93c" />
                <path d="M34 52h32M50 36v32" stroke="#4cc9f0" strokeWidth="4" />
              </svg>
            ))}
          </div>
        </div>
        <After reduce={reduce} className="mt-6 text-[0.9375rem]">
          {broken ? "¡Rota! Recoge tu caramelo:" : "Dale tres golpes para romperla."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={hit}
            disabled={broken}
            className="mt-3 rounded-full bg-[#b8336a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {broken ? "¡Piñata rota!" : `Golpear la piñata (${hits}/3)`}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Lluvia de arroz: se lanza y cae sobre los nombres ─────────────── */

const GRAINS = Array.from({ length: 60 }, (_, i) => ({
  x: (i * 37) % 100,
  delay: ((i * 13) % 20) / 10,
  dur: 1.6 + ((i * 7) % 10) / 10,
  r: (i * 61) % 180,
}));

function RiceCover({ event, onOpen, reduce }: ConceptProps) {
  const [thrown, setThrown] = useState(false);
  const toss = () => {
    if (thrown) return;
    setThrown(true);
    playPaper(0.9);
    haptic([6, 10, 6, 10, 6]);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#f3f0e8,#e6e0d2)]" />
      {thrown
        ? GRAINS.map((g, i) => (
            <span
              key={i}
              aria-hidden
              className={`absolute top-0 block h-2 w-[3px] rounded-full bg-white shadow-[0_0_1px_rgb(120_110_90/0.8)] ${reduce ? "hidden" : "animate-[rice-fall_linear_infinite]"}`}
              style={{
                left: `${g.x}%`,
                animationDuration: `${g.dur}s`,
                animationDelay: `${g.delay}s`,
                rotate: `${g.r}deg`,
              }}
            />
          ))
        : null}
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2f2a22]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">¡Vivan los novios!</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        <p className="mt-2 text-[0.9375rem]">
          <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time> · {event.city}
        </p>
        {/* El cucurucho de papel con el arroz, que se vuelca al lanzarlo. */}
        <div
          data-arroz={thrown ? "lanzado" : "en-el-cucurucho"}
          onPointerDown={(e) => {
            stop(e);
            toss();
          }}
          className="relative mt-auto mb-4 flex h-48 w-full cursor-pointer items-end justify-center"
        >
          <svg
            viewBox="0 0 80 110"
            aria-hidden
            className="w-24 origin-bottom transition-transform duration-500"
            style={{
              transform: thrown ? "translate(-24px, -40px) rotate(-38deg)" : "rotate(-8deg)",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <path d="M6 10h68L40 106z" fill="#fbf7ee" stroke="#b9ad92" strokeWidth="2" />
            <path d="M6 10h68" stroke="#c9a65d" strokeWidth="4" />
            {thrown ? null : (
              <ellipse cx="40" cy="12" rx="30" ry="6" fill="#ffffff" stroke="#d8d0bd" />
            )}
            <path d="M22 40q18 10 36 0" fill="none" stroke="#c9a65d" strokeWidth="1.5" />
          </svg>
        </div>
        <After reduce={reduce} className="text-[0.9375rem]">
          {thrown ? "¡Arroz para los novios! Que haya suerte." : "Lanza el arroz cuando salgan."}
        </After>
        <div className="flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={toss}
            disabled={thrown}
            className="mt-3 rounded-full bg-[#6b5a3c] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {thrown ? "¡Lanzado!" : "Lanzar el arroz"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Vela: se sopla y el humo deja la fecha ─────────────── */

/** Cuánto hay que pasar el dedo de lado a lado (en píxeles) para apagar la llama. */
const BLOW_NEEDED = 640;

function CandleCover({ event, onOpen, reduce }: ConceptProps) {
  // Se sopla pasando el dedo por delante de la llama: se inclina con el aire y se va achicando.
  const [out, setOut] = useState(false);
  const [wind, setWind] = useState(0);
  const [lean, setLean] = useState(0);
  const drag = useRef<{ x: number; moved: number } | null>(null);
  const blow = () => {
    if (out) return;
    setOut(true);
    setWind(1);
    setLean(0);
    playPaper(0.5);
    haptic(25);
  };
  const size = 1 - wind * 0.6;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 transition-[background] duration-700"
        style={{
          background: out
            ? "radial-gradient(circle at 50% 45%, #2a2230, #120e16 70%)"
            : `radial-gradient(circle at 50% 45%, rgb(${106 - wind * 40} ${74 - wind * 30} 42), #1e140c 70%)`,
        }}
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#f6ead8]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Pide un deseo con</p>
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
          data-vela={out ? "apagada" : "encendida"}
          onPointerDown={(e) => {
            stop(e);
            if (out) return;
            drag.current = { x: e.clientX, moved: 0 };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || out) return;
            e.stopPropagation();
            const dx = e.clientX - d.x;
            d.x = e.clientX;
            d.moved += Math.abs(dx);
            setLean(Math.max(-1, Math.min(1, dx / 12)));
            const next = wind + Math.abs(dx) / BLOW_NEEDED;
            if (next >= 1) return blow();
            setWind(next);
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            setLean(0);
            // Un toque sin soplar la apaga de un soplido.
            if (d && d.moved < 6) blow();
          }}
          className="relative mt-6 flex h-72 w-full cursor-grab touch-none flex-col items-center justify-end active:cursor-grabbing"
        >
          {/* La luz de la llama sobre la mesa. */}
          <span
            aria-hidden
            className="absolute bottom-0 left-1/2 block h-10 w-64 -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgb(255_190_100/0.35),transparent_70%)] transition-opacity duration-500"
            style={{ opacity: out ? 0 : 1 - wind * 0.5 }}
          />
          {out ? (
            <>
              {/* El humo que sube rizándose y la brasa de la mecha. */}
              <svg
                aria-hidden
                viewBox="0 0 40 120"
                className={`absolute bottom-[12.25rem] w-10 ${reduce ? "" : "animate-[smoke-rise_2.8s_ease-out_infinite]"}`}
              >
                <path
                  d="M20 120c-8-14 10-22 2-36s-12-20-2-34 8-24 0-40"
                  stroke="rgb(220 220 230 / 0.45)"
                  strokeWidth="3"
                  fill="none"
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute bottom-[12.1rem] block size-1.5 rounded-full bg-[#ff7a1a] shadow-[0_0_6px_2px_rgb(255_122_26/0.7)]" />
            </>
          ) : (
            <span
              aria-hidden
              className="absolute bottom-[12.25rem] block origin-bottom"
              style={{
                transform: `skewX(${-lean * 28}deg) scale(${size})`,
                transition: lean !== 0 ? "transform 0.08s" : "transform 0.4s",
              }}
            >
              <span
                className={`block h-12 w-6 rounded-[50%_50%_45%_45%/60%_60%_40%_40%] bg-[radial-gradient(ellipse_at_50%_78%,#fffbe0,#ffc24a_42%,#ff7a1a_78%,transparent_80%)] shadow-[0_0_40px_14px_rgb(255_180_80/0.45)] ${reduce ? "" : "animate-[flame-flicker_1.4s_ease-in-out_infinite]"}`}
              >
                <span className="mx-auto mt-8 block h-2.5 w-1.5 rounded-full bg-[#7a9cff]/40" />
              </span>
            </span>
          )}
          <span aria-hidden className="mb-0.5 h-3 w-0.5 bg-[#2a2018]" />
          {/* La vela, con la cera derretida arriba y dos gotas que bajan. */}
          <span className="relative flex h-40 w-14 items-end justify-center rounded-t-[6px] bg-[linear-gradient(90deg,#efe4cf,#fffaf0_45%,#e2d4ba)] pb-3 text-[0.625rem] font-semibold tracking-[0.14em] text-[#5a3a20] uppercase [writing-mode:vertical-rl]">
            <span
              aria-hidden
              className="absolute inset-x-0 top-0 block h-2 rounded-[50%] bg-[#e8dcc4]"
            />
            <span
              aria-hidden
              className="absolute top-1 right-1.5 block h-8 w-2 rounded-b-full bg-[#fffaf0] shadow-[1px_0_0_#e2d4ba]"
            />
            Para siempre
          </span>
          {/* El candelero de latón, con su plato y el asa. */}
          <span
            aria-hidden
            className="relative block h-4 w-20 rounded-[50%] bg-[linear-gradient(180deg,#e8c66a,#a07a2a)]"
          >
            <span className="absolute top-0 -right-6 block size-7 rounded-full border-[3px] border-[#b8902f]" />
          </span>
          <span aria-hidden className="-mt-1 block h-3 w-28 rounded-[50%] bg-[#8a6418]" />
        </div>
        <After reduce={reduce} className="mt-5 text-[0.9375rem]">
          {out ? "Deseo pedido. Se cumple el" : "Pasa el dedo por la llama y sopla."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={blow}
            disabled={out}
            className="mt-3 rounded-full bg-[#f6ead8] px-6 py-2.5 text-[0.9375rem] font-medium text-[#2a1a10] disabled:opacity-70"
          >
            {out ? "Vela apagada" : "Soplar la vela"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const SIXTEENTH_NEW_COVERS = {
  pinata: PinataCover,
  arroz: RiceCover,
  vela: CandleCover,
};
