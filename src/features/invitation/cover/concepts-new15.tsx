"use client";

import { animate } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, formatNumericDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimosexta tanda (ronda 38): un pliego de sellos con vuestras
 * iniciales, una bola de discoteca que se enciende y un cuaderno de viaje que se hojea.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Sellos: se arranca uno del pliego y lleva el matasellos ─────────────── */

/** Lo que hay que tirar del sello (en píxeles) para que se rasgue por el troquel. */
const TEAR_AT = 70;

function StampsCover({ event, onOpen, reduce }: ConceptProps) {
  // El sello de la esquina se coge con el dedo y se tira: el troquel cede y queda matasellado.
  const [torn, setTorn] = useState(false);
  const [pull, setPull] = useState({ x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const hosts = hostsOf(event);
  const initials = `${hosts.first.charAt(0)}${hosts.second ? `·${hosts.second.charAt(0)}` : ""}`;
  const tear = () => {
    if (torn) return;
    setTorn(true);
    setPull({ x: 34, y: 22 });
    playPaper(0.35);
    haptic([8, 20, 8]);
  };
  const letGo = () => {
    if (reduce) return setPull({ x: 0, y: 0 });
    const from = pull;
    animate(1, 0, {
      duration: 0.3,
      ease: "easeOut",
      onUpdate: (t) => setPull({ x: from.x * t, y: from.y * t }),
    });
  };
  const stretch = Math.min(1, Math.hypot(pull.x, pull.y) / TEAR_AT);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[#e6dccb]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#22303f]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Emisión especial de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        {/* El pliego: margen impreso y cuatro sellos separados por el troquel. */}
        <div
          data-sellos={torn ? "arrancado" : "pliego"}
          className="relative mt-6 bg-[#fbf6ea] px-3 pt-3 pb-6 shadow-[0_14px_24px_-16px_rgb(40_30_20/0.5)]"
        >
          <div className="grid grid-cols-2">
            {[0, 1, 2, 3].map((k) => {
              const mine = k === 3;
              return (
                <div
                  key={k}
                  {...(mine
                    ? {
                        onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
                          stop(e);
                          if (torn) return;
                          drag.current = { x: e.clientX, y: e.clientY, moved: false };
                          e.currentTarget.setPointerCapture(e.pointerId);
                        },
                        onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
                          const d = drag.current;
                          if (!d || torn) return;
                          e.stopPropagation();
                          const next = { x: e.clientX - d.x, y: e.clientY - d.y };
                          if (Math.hypot(next.x, next.y) > 4) d.moved = true;
                          if (Math.hypot(next.x, next.y) >= TEAR_AT) {
                            drag.current = null;
                            return tear();
                          }
                          setPull(next);
                        },
                        onPointerUp: () => {
                          const d = drag.current;
                          drag.current = null;
                          if (!d) return;
                          // Un toque sin tirar lo arranca igual.
                          if (!d.moved) return tear();
                          letGo();
                        },
                      }
                    : {})}
                  className={`relative size-32 p-[5px] ${mine && !torn ? "cursor-grab touch-none active:cursor-grabbing" : ""}`}
                  style={{
                    // El troquel: agujeritos del color del fondo alrededor del sello.
                    background:
                      "radial-gradient(circle, #e6dccb 0 2.6px, transparent 3px) -5px -5px / 10px 10px, #fbf6ea",
                    transform: mine
                      ? `translate(${pull.x}px, ${pull.y}px) rotate(${torn ? 10 : stretch * 8}deg)`
                      : undefined,
                    transition: mine && torn && !reduce ? "transform 0.4s ease-out" : undefined,
                    zIndex: mine ? 2 : 1,
                    boxShadow:
                      mine && (torn || stretch > 0)
                        ? "0 10px 18px -8px rgb(40 30 20 / 0.45)"
                        : undefined,
                  }}
                >
                  <div className="relative flex size-full flex-col items-center justify-between bg-[#f3ead8] p-2 ring-1 ring-[#22303f]/30">
                    <span className="self-start text-[0.5625rem] font-semibold tracking-[0.1em] uppercase">
                      Correo de boda
                    </span>
                    {/* Grabado: dos anillos entrelazados entre ramas de laurel. */}
                    <svg
                      aria-hidden
                      viewBox="0 0 60 34"
                      className={`w-16 ${k % 2 ? "text-[#b23a2e]" : "text-[#2c5a7a]"}`}
                    >
                      <g fill="none" stroke="currentColor" strokeWidth="1.6">
                        <circle cx="24" cy="17" r="8" />
                        <circle cx="36" cy="17" r="8" />
                        <path d="M6 28q4-14 12-20M54 28q-4-14-12-20" strokeWidth="1" />
                      </g>
                      {[0, 1, 2].map((n) => (
                        <g key={n} fill="currentColor">
                          <ellipse cx={8 + n * 3} cy={24 - n * 6} rx="2.4" ry="1.1" />
                          <ellipse cx={52 - n * 3} cy={24 - n * 6} rx="2.4" ry="1.1" />
                        </g>
                      ))}
                    </svg>
                    <span
                      className={`text-[1.05rem] leading-none italic ${k % 2 ? "text-[#b23a2e]" : "text-[#2c5a7a]"}`}
                      style={{ fontFamily: PLAYFAIR }}
                      translate="no"
                    >
                      {initials}
                    </span>
                    <span className="self-end text-[0.6875rem] font-semibold">1 sí</span>
                    {mine && torn ? (
                      <span
                        aria-hidden
                        className={`absolute -top-3 -right-5 flex size-[5.25rem] items-center justify-center rounded-full border-2 border-[#22303f]/75 p-2 text-[0.5rem] leading-tight font-semibold tracking-[0.06em] text-[#22303f]/85 ${reduce ? "" : "animate-[sello-golpe_0.35s_ease-out_0.35s_both]"}`}
                        style={{ rotate: "-14deg" }}
                      >
                        {event.city.slice(0, 12).toUpperCase()}
                        <br />
                        {formatNumericDate(event.date)}
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
          <p className="absolute right-3 bottom-1.5 text-[0.5625rem] tracking-[0.1em] uppercase">
            Pliego de 4 · tirada limitada
          </p>
        </div>
        <After reduce={reduce} className="mt-10 text-[0.9375rem]">
          {torn ? "Matasellado en " + event.city + ":" : "Arranca el sello de la esquina."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={tear}
            disabled={torn}
            className="mt-3 rounded-full bg-[#2c5a7a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {torn ? "Sello arrancado" : "Arrancar un sello"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Bola de discoteca: se enciende y los reflejos bailan ─────────────── */

const SPARKS = Array.from({ length: 22 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const r = 28 + ((i * 37) % 60);
  return { x: 50 + Math.cos(a) * r * 0.55, y: 40 + Math.sin(a) * r * 0.5, s: 4 + (i % 4) * 2 };
});

/** Redondea a centésimas: el servidor y el navegador no dan los mismos últimos decimales en senos y cosenos. */
const r2 = (n: number) => Math.round(n * 100) / 100;

/** Cuánto hay que hacer girar la bola con el dedo (en grados) para que se encienda. */
const DISCO_SPIN = 540;

/** Los espejitos de la cara visible de la bola, girada `rot` grados. */
function discoTiles(rot: number) {
  const tiles: { x: number; y: number; w: number; h: number; b: number; k: number }[] = [];
  for (let row = -5; row <= 5; row++) {
    const lat = (row * 15 * Math.PI) / 180;
    const ring = Math.cos(lat);
    const n = Math.max(6, Math.round(26 * ring));
    for (let k = 0; k < n; k++) {
      const lon = ((k / n) * 360 + rot) * (Math.PI / 180);
      const front = Math.cos(lon);
      if (front <= 0.05) continue;
      const w = ((2 * Math.PI * 60 * ring) / n) * front - 1.2;
      tiles.push({
        x: r2(70 + 60 * ring * Math.sin(lon) - w / 2),
        y: r2(70 - 60 * Math.sin(lat) - 6.6),
        w: r2(Math.max(0.6, w)),
        h: r2(13.2 * Math.max(0.35, ring) + 1),
        // La luz viene de arriba a la izquierda: brillan más los espejos que miran hacia ella.
        b: Math.max(0, front * 0.55 + Math.sin(lat) * 0.35 - Math.sin(lon) * 0.25),
        k: row * 31 + k,
      });
    }
  }
  return tiles;
}

function DiscoCover({ event, onOpen, reduce }: ConceptProps) {
  // Se hace girar la bola arrastrando de lado; con bastante vuelta, se enciende y sigue girando.
  const [rot, setRot] = useState(0);
  const [on, setOn] = useState(false);
  const spun = useRef(0);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const light = () => {
    if (on) return;
    setOn(true);
    haptic([10, 20, 10, 20, 10]);
    playNotes([392, 494, 587, 784, 587, 784], "square", 0.12);
  };
  // Encendida, la bola sigue dando vueltas sola (salvo con movimiento reducido).
  useEffect(() => {
    if (!on || reduce) return;
    const start = rot;
    const controls = animate(start, start + 360, {
      duration: 8,
      ease: "linear",
      repeat: Infinity,
      onUpdate: setRot,
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al encenderse
  }, [on, reduce]);
  const tiles = discoTiles(rot);
  const glints = ["#ff7ad9", "#7ae0ff", "#fff2a8"];

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,#2a1a44,#0d0818_70%)]"
      />
      {on ? (
        <>
          {/* Los focos que apuntan a la bola y los reflejos que corren por las paredes. */}
          <span
            aria-hidden
            className="absolute top-[22%] left-0 block h-[40%] w-[60%] bg-[linear-gradient(135deg,rgb(255_122_217/0.25),transparent_60%)] [clip-path:polygon(0_0,18%_0,100%_70%,80%_100%)]"
          />
          <span
            aria-hidden
            className="absolute top-[22%] right-0 block h-[40%] w-[60%] bg-[linear-gradient(225deg,rgb(122_224_255/0.25),transparent_60%)] [clip-path:polygon(82%_0,100%_0,20%_100%,0_70%)]"
          />
          {SPARKS.map((p, k) => (
            <span
              key={k}
              aria-hidden
              className="absolute block rounded-full"
              style={{
                left: `${((((p.x + rot * 0.35 * (k % 2 ? 1 : 0.7)) % 110) + 110) % 110) - 5}%`,
                top: `${p.y}%`,
                width: p.s,
                height: p.s,
                background: glints[k % 3],
                boxShadow: `0 0 10px 2px ${glints[k % 3]}`,
              }}
            />
          ))}
        </>
      ) : null}
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#f7eefc]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Esta noche bailan</p>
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
          data-disco={on ? "encendida" : "apagada"}
          onPointerDown={(e) => {
            stop(e);
            if (on) return;
            drag.current = { x: e.clientX, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || on) return;
            e.stopPropagation();
            const dx = e.clientX - d.x;
            d.x = e.clientX;
            if (Math.abs(dx) > 1) d.moved = true;
            setRot((r) => r + dx * 0.9);
            spun.current += Math.abs(dx) * 0.9;
            if (spun.current >= DISCO_SPIN) light();
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            // Un toque sin girarla la enciende igual.
            if (d && !d.moved) light();
          }}
          className={`relative mt-2 flex touch-none flex-col items-center ${on ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          <span aria-hidden className="h-10 w-0.5 bg-[#8a8aa0]" />
          <span aria-hidden className="-mb-1 block h-2 w-4 rounded-t-[3px] bg-[#8a8aa0]" />
          {/* La bola: espejitos en filas que se acortan hacia los polos y giran con el dedo. */}
          <svg
            aria-hidden
            viewBox="10 10 120 120"
            className={`w-36 rounded-full ${on ? "shadow-[0_0_60px_14px_rgb(200_160_255/0.35)]" : ""}`}
          >
            <defs>
              <radialGradient id="disco-shade" cx="0.35" cy="0.3" r="0.75">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
                <stop offset="0.6" stopColor="#000000" stopOpacity="0" />
                <stop offset="1" stopColor="#000000" stopOpacity="0.55" />
              </radialGradient>
              <clipPath id="disco-ball">
                <circle cx="70" cy="70" r="60" />
              </clipPath>
            </defs>
            <g clipPath="url(#disco-ball)">
              <circle cx="70" cy="70" r="60" fill="#3a3c48" />
              {tiles.map((t) => {
                const glint = on && t.k % 9 === 0;
                const g = Math.round(90 + t.b * 165);
                return (
                  <rect
                    key={t.k}
                    x={t.x}
                    y={t.y}
                    width={t.w}
                    height={t.h}
                    fill={glint ? glints[t.k % 3] : `rgb(${g} ${g} ${Math.min(255, g + 12)})`}
                  />
                );
              })}
            </g>
            <circle cx="70" cy="70" r="60" fill="url(#disco-shade)" />
          </svg>
        </div>
        <After reduce={reduce} className="mt-6 text-[0.9375rem]">
          {on ? "¡A la pista!" : "Hazla girar con el dedo y empieza la fiesta."}
          <span className="mt-1 block text-[1.25rem] font-semibold text-[#ffd1f3] [text-shadow:0_0_12px_rgb(255_122_217/0.8)]">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
          </span>
          <span className="block">{event.city}</span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={light}
            disabled={on}
            className="mt-3 rounded-full bg-[#ff7ad9] px-6 py-2.5 text-[0.9375rem] font-medium text-[#2a0a24] disabled:opacity-70"
          >
            {on ? "Bola encendida" : "Encender la bola"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Cuaderno de viaje: se pasan las páginas hasta el destino ─────────────── */

function TravelJournalCover({ event, onOpen, reduce }: ConceptProps) {
  // Las páginas se pasan con el dedo: la hoja sigue al dedo hacia la izquierda y, pasada la mitad, gira.
  const [page, setPage] = useState(0);
  const [flip, setFlip] = useState(0);
  const drag = useRef<{ x: number; width: number; moved: boolean } | null>(null);
  const pages = [
    { kicker: "Día 1", title: "Así empezó", text: event.story.intro },
    {
      kicker: "Día 2",
      title: "El billete",
      text:
        event.region === event.city
          ? `Destino: ${event.city}.`
          : `Destino: ${event.city}, ${event.region}.`,
    },
    { kicker: "Día 3", title: "La fecha", text: formatLongDate(event.date) },
    { kicker: "Último día", title: "Te esperamos", text: "Falta tu firma en este cuaderno." },
  ];
  const last = page === pages.length - 1;
  const turned = () => {
    setPage((n) => Math.min(pages.length - 1, n + 1));
    setFlip(0);
    playPaper(0.3);
    haptic(8);
  };
  const next = () => {
    if (last) return;
    if (reduce) return turned();
    animate(flip, 1, {
      duration: 0.45 * (1 - flip) + 0.1,
      ease: "easeIn",
      onUpdate: setFlip,
      onComplete: turned,
    });
  };
  const letGo = (from: number) => {
    if (from >= 0.4) return next();
    if (reduce) return setFlip(0);
    animate(from, 0, { duration: 0.25, ease: "easeOut", onUpdate: setFlip });
  };
  const sheet = (n: number) => {
    const p = pages[Math.min(n, pages.length - 1)] ?? { kicker: "", title: "", text: "" };
    return (
      <>
        <span className="text-[0.625rem] tracking-[0.16em] uppercase">{p.kicker}</span>
        <span className="mt-1 text-[1rem] font-semibold" style={{ fontFamily: PLAYFAIR }}>
          {p.title}
        </span>
        <span className="mt-1 text-[0.8125rem] leading-snug">{p.text}</span>
        <span className="mt-auto self-end text-[0.6875rem]">
          {Math.min(n, pages.length - 1) + 1}/{pages.length}
        </span>
      </>
    );
  };
  const day = new Date(event.date).getDate();

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(160deg,#e8dcc6,#d8c6a4)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2f2418]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Cuaderno de viaje de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        <p className="mt-1 text-[0.9375rem]">
          <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
        </p>
        {/* El cuaderno abierto: a la izquierda, lo pegado de cada día; a la derecha, lo escrito. */}
        <div
          data-cuaderno={last ? "llegada" : `pagina-${page + 1}`}
          onPointerDown={(e) => {
            stop(e);
            if (last) return;
            drag.current = {
              x: e.clientX,
              width: e.currentTarget.getBoundingClientRect().width / 2,
              moved: false,
            };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            e.stopPropagation();
            const dx = d.x - e.clientX;
            if (Math.abs(dx) > 4) d.moved = true;
            setFlip(Math.min(1, Math.max(0, dx / d.width)));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            // Un toque sin arrastrar pasa la página entera.
            if (!d.moved) return next();
            letGo(flip);
          }}
          className={`relative mt-6 flex h-56 w-full max-w-[20rem] touch-none rounded-[6px] bg-[#7a4a2c] p-2 shadow-[0_18px_30px_-16px_rgb(60_40_20/0.6)] [perspective:1100px] ${last ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          <div aria-hidden className="relative flex-1 rounded-l-[3px] bg-[#fbf6ea] p-3">
            {page === 0 ? (
              <>
                <span className="absolute top-4 left-3 h-10 w-20 rotate-[-6deg] rounded-[2px] border border-dashed border-[#b23a2e] bg-[#f5d9c8]" />
                <span className="absolute top-16 left-8 h-16 w-16 rotate-[5deg] bg-[repeating-linear-gradient(45deg,#cfe0d6_0_6px,#e6efe9_6px_12px)] ring-1 ring-[#7a8a80]" />
                <span className="absolute bottom-4 left-4 h-12 w-14 rotate-[-3deg] bg-[#c9b48c] ring-4 ring-white" />
              </>
            ) : page === 1 ? (
              // El billete de tren, picado por el revisor.
              <span className="absolute top-8 left-2 flex h-16 w-[7.5rem] rotate-[-5deg] flex-col justify-between rounded-[3px] bg-[#f5d9c8] px-2 py-1.5 text-left ring-1 ring-[#b23a2e]/60">
                <span className="text-[0.5rem] tracking-[0.14em] uppercase">Billete · ida</span>
                <span className="truncate text-[0.6875rem] font-semibold">{event.city}</span>
                <span className="absolute top-2 right-3 block size-2 rounded-full bg-[#e8dcc6]" />
                <span className="absolute top-6 right-3 block size-2 rounded-full bg-[#e8dcc6]" />
              </span>
            ) : page === 2 ? (
              // La hoja del calendario arrancada, con el día rodeado.
              <span className="absolute top-6 left-5 flex h-24 w-20 rotate-[4deg] flex-col items-center bg-white shadow-[0_2px_4px_rgb(0_0_0/0.15)]">
                <span className="block h-4 w-full bg-[#b23a2e]" />
                <span
                  className="mt-2 flex size-12 items-center justify-center rounded-full border-2 border-[#b23a2e] text-[1.5rem] font-semibold"
                  style={{ fontFamily: PLAYFAIR }}
                >
                  {day}
                </span>
              </span>
            ) : (
              // Un trocito de mapa con la chincheta en el destino.
              <span className="absolute top-6 left-3 block h-24 w-28 rotate-[-3deg] bg-[repeating-linear-gradient(30deg,#dfe8dc_0_8px,#eef3ec_8px_16px)] ring-1 ring-[#7a8a80]">
                <svg viewBox="0 0 112 96" className="absolute inset-0 size-full">
                  <path
                    d="M8 80c20-10 30-40 52-36s26-22 44-30"
                    stroke="#b23a2e"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    fill="none"
                  />
                  <circle cx="98" cy="18" r="6" fill="#b23a2e" />
                  <path d="M98 24v10" stroke="#5a3a20" strokeWidth="2" />
                </svg>
              </span>
            )}
            <span className="absolute top-3 left-8 h-3 w-8 rotate-[-6deg] bg-[#f2e08a]/80" />
          </div>
          <span aria-hidden className="w-1 bg-[#d9ccb2]" />
          {/* La página de la derecha: debajo, la siguiente; encima, la que se está pasando. */}
          <div className="relative flex-1">
            <div className="absolute inset-0 flex flex-col rounded-r-[3px] bg-[#fbf6ea] p-3 text-left">
              {sheet(page + (flip > 0 ? 1 : 0))}
            </div>
            {flip > 0 ? (
              <div
                aria-hidden
                className="absolute inset-0 origin-left [transform-style:preserve-3d]"
                style={{ transform: `rotateY(${-180 * flip}deg)` }}
              >
                <div className="absolute inset-0 flex flex-col rounded-r-[3px] bg-[#fbf6ea] p-3 text-left shadow-[-6px_0_12px_-6px_rgb(60_40_20/0.4)] [backface-visibility:hidden]">
                  {sheet(page)}
                </div>
                {/* El dorso de la hoja, en blanco y algo más oscuro. */}
                <div className="absolute inset-0 [transform:rotateY(180deg)] rounded-l-[3px] bg-[linear-gradient(90deg,#efe6d2,#f7f0e0)] [backface-visibility:hidden]" />
              </div>
            ) : null}
          </div>
        </div>
        <After reduce={reduce} className="mt-5 text-[0.9375rem]">
          {last
            ? "Fin del viaje. Nos vemos allí."
            : "Pasa las páginas con el dedo hasta el destino."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={next}
            disabled={last}
            className="mt-3 rounded-full bg-[#7a4a2c] px-6 py-2.5 text-[0.9375rem] font-medium text-[#fbf6ea] disabled:opacity-70"
          >
            {last ? "Has llegado" : `Pasar página (${page + 1}/${pages.length})`}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const FIFTEENTH_NEW_COVERS = {
  sellos: StampsCover,
  disco: DiscoCover,
  cuaderno: TravelJournalCover,
};
