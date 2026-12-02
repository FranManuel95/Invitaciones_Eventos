"use client";

import { animate } from "motion/react";
import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimocuarta tanda (ronda 38): un cuaderno con una rama de olivo
 * prensada, un fajo de cartas atadas con cinta y el ramo de novia que se lanza.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Herbario: se abre el cuaderno y aparece la rama prensada ─────────────── */

function HerbariumCover({ event, onOpen, reduce }: ConceptProps) {
  // La tapa se pasa con el dedo, como un libro: sigue al dedo y, pasada la mitad, se queda abierta.
  const [open, setOpen] = useState(false);
  const [flip, setFlip] = useState(0);
  const drag = useRef<{ x: number; width: number; moved: boolean } | null>(null);
  const turn = () => {
    if (open) return;
    setOpen(true);
    setFlip(1);
    playPaper(0.5);
    haptic(12);
  };
  const letGo = (from: number) => {
    if (from >= 0.45) return turn();
    if (reduce) return setFlip(0);
    animate(from, 0, { duration: 0.35, ease: "easeOut", onUpdate: setFlip });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="paper-grain absolute inset-0 opacity-60" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Del herbario de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        {/* El cuaderno: la tapa de tela gira y deja ver la hoja con la rama y su etiqueta. */}
        <div
          data-prensado={open ? "abierto" : "cerrado"}
          onPointerDown={(e) => {
            stop(e);
            if (open) return;
            drag.current = {
              x: e.clientX,
              width: e.currentTarget.getBoundingClientRect().width,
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
            // Un toque sin arrastrar pasa la tapa entera.
            if (!d.moved) return turn();
            letGo(flip);
          }}
          className={`relative mt-6 aspect-[4/5] w-[min(17rem,72vw)] touch-none [perspective:1200px] ${open ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          <div className="absolute inset-0 flex flex-col items-center rounded-[4px] bg-[#fbf8ef] px-4 pt-3 pb-3 shadow-[0_18px_30px_-18px_rgb(40_50_30/0.5)]">
            {/* Dos tiras de papel engomado sujetan la rama a la hoja. */}
            <span
              aria-hidden
              className="absolute top-[18%] left-[22%] z-[1] block h-3.5 w-12 -rotate-12 bg-[#e8d9b0]/85"
            />
            <span
              aria-hidden
              className="absolute top-[52%] right-[20%] z-[1] block h-3.5 w-12 rotate-[18deg] bg-[#e8d9b0]/85"
            />
            <Image
              src="/acuarelas/olivo-herbario.webp"
              alt=""
              width={464}
              height={520}
              className="h-[62%] w-auto"
            />
            {/* La etiqueta del pliego, como en los herbarios de verdad. */}
            <dl className="mt-auto w-full border border-[#6b5a3c] px-2 py-1.5 text-left text-[0.6875rem] leading-snug text-[#3a3020]">
              <div className="flex gap-1">
                <dt className="font-semibold">Especie:</dt>
                <dd className="italic">Olea europaea, la del sí</dd>
              </div>
              <div className="flex gap-1">
                <dt className="font-semibold">Recogida:</dt>
                <dd>
                  <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
                </dd>
              </div>
              <div className="flex gap-1">
                <dt className="font-semibold">Lugar:</dt>
                <dd>{event.city}</dd>
              </div>
            </dl>
          </div>
          <div
            aria-hidden
            className="absolute inset-0 z-[2] flex origin-left flex-col items-center justify-center rounded-[4px] border-2 border-[#c9b98a] bg-[linear-gradient(135deg,#4f6145,#3a4a33)] text-[#f1e8cf] shadow-[0_18px_30px_-18px_rgb(40_50_30/0.6)] transition-transform duration-[900ms] [backface-visibility:hidden]"
            style={{
              transform: `rotateY(${-170 * flip}deg)`,
              transition: open && !reduce ? "transform 0.6s ease-out" : "none",
            }}
          >
            {/* Tela con su trama, cantoneras doradas y la cinta del registro. */}
            <span className="absolute inset-0 rounded-[3px] bg-[repeating-linear-gradient(45deg,rgb(255_255_255/0.04)_0_2px,transparent_2px_4px)]" />
            <span className="absolute top-0 right-0 block size-7 bg-[#c9a65d] [clip-path:polygon(0_0,100%_0,100%_100%)]" />
            <span className="absolute right-0 bottom-0 block size-7 bg-[#c9a65d] [clip-path:polygon(100%_0,100%_100%,0_100%)]" />
            <span className="absolute -bottom-5 left-8 block h-8 w-2.5 bg-[#8e2a36] [clip-path:polygon(0_0,100%_0,100%_100%,50%_80%,0_100%)]" />
            <svg viewBox="0 0 40 40" className="mb-3 w-10 opacity-80">
              <path d="M20 36V8" stroke="#c9b98a" strokeWidth="1.5" />
              {[12, 18, 24, 30].map((y, k) => (
                <path
                  key={y}
                  d={k % 2 ? `M20 ${y}q8-6 12-2q-6 6-12 2` : `M20 ${y}q-8-6-12-2q6 6 12 2`}
                  fill="#c9b98a"
                />
              ))}
            </svg>
            <span
              className="border-y border-[#c9b98a] px-4 py-2 text-[1.25rem] tracking-[0.18em] uppercase"
              style={{ fontFamily: FRAUNCES }}
            >
              Herbario
            </span>
            <span className="mt-3 text-[0.75rem] tracking-[0.16em] uppercase">
              N.º 1 · Para siempre
            </span>
          </div>
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {open
            ? "Guardada para siempre, entre estas dos hojas."
            : "Pasa la tapa con el dedo para ver qué guardamos."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={turn}
            disabled={open}
            className="mt-3 rounded-full bg-[#3a4a33] px-6 py-2.5 text-[0.9375rem] font-medium text-[#f1e8cf] disabled:opacity-70"
          >
            {open ? "Herbario abierto" : "Pasar la tapa"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Cartas atadas: se tira del lazo y se abren en abanico ─────────────── */

/** Lo que hay que tirar del cabo de la cinta (en píxeles) para deshacer el lazo. */
const RIBBON_PULL = 120;

function LettersCover({ event, onOpen, reduce }: ConceptProps) {
  // `pull` va de 0 a 1 mientras se tira del cabo; al pasar de la mitad, el lazo se deshace.
  const [pull, setPull] = useState(0);
  const [loose, setLoose] = useState(false);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const untie = () => {
    if (loose) return;
    setPull(1);
    setLoose(true);
    playPaper(0.6);
    haptic([10, 30, 10]);
  };
  const letGo = (from: number) => {
    if (from >= 0.5) return untie();
    if (reduce) return setPull(0);
    animate(from, 0, { duration: 0.3, ease: "easeOut", onUpdate: setPull });
  };
  const ceremony = event.program[0];
  const letters = [
    { kicker: "Primera carta", text: `Nos casamos el ${formatLongDate(event.date)}.` },
    {
      kicker: "Segunda carta",
      text: ceremony
        ? `A las ${ceremony.time}, en ${event.venues[0]?.name ?? event.city}.`
        : `En ${event.city}.`,
    },
    { kicker: "Tercera carta", text: "Y queremos que estés. ¿Vienes?" },
  ];
  const bow = 1 - pull * 0.55;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#efe6d6,#e3d5bd)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a2a1c]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Cartas de amor de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        <p className="mt-1 text-[0.9375rem]">
          <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
        </p>
        <div
          data-cartas={loose ? "sueltas" : "atadas"}
          onPointerDown={(e) => {
            stop(e);
            untie();
          }}
          className="relative mt-4 h-80 w-full cursor-pointer"
        >
          {letters.map((letter, k) => {
            // Atadas, en un montón; sueltas, caen escalonadas y cada una asoma su texto.
            const angle = loose ? (k - 1) * 3 : (k - 1) * 2.5;
            const y = loose ? k * 80 : k * -4;
            const x = loose ? (k - 1) * 10 : (k - 1) * 3;
            return (
              <div
                key={letter.kicker}
                className="absolute top-2 left-1/2 flex h-40 w-56 flex-col justify-start rounded-[3px] border border-[#d6c6a8] bg-[#fbf7ee] px-4 pt-3 text-left shadow-[0_10px_20px_-12px_rgb(60_40_20/0.5)] transition-transform duration-700"
                style={{
                  transform: `translateX(calc(-50% + ${x}px)) translateY(${y}px) rotate(${angle}deg)`,
                  zIndex: loose ? k + 1 : 3 - k,
                  transitionDuration: reduce ? "0ms" : undefined,
                }}
              >
                {/* Atadas, solo se ve el sobre de arriba; el texto aparece al soltarlas. */}
                <span
                  className="text-[0.625rem] tracking-[0.16em] uppercase"
                  style={{ visibility: loose ? "visible" : "hidden" }}
                >
                  {letter.kicker}
                </span>
                <span
                  className="mt-1 text-[0.9375rem] leading-snug"
                  style={{ fontFamily: PLAYFAIR, visibility: loose ? "visible" : "hidden" }}
                >
                  {letter.text}
                </span>
              </div>
            );
          })}
          {/* El sobre de arriba del montón: «Para ti», con su sello y el matasellos. */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-2 left-1/2 z-[5] h-40 w-56 -translate-x-1/2 rotate-[-2.5deg] rounded-[3px] border border-[#cdb994] bg-[#f6eedc] transition-opacity duration-500"
            style={{
              opacity: loose ? 0 : 1,
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <span className="absolute inset-x-0 top-0 block h-16 bg-[#efe3c9] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <span className="absolute top-3 right-3 flex h-10 w-8 items-center justify-center bg-[#b2414f] text-[0.75rem] text-[#fbf7ee] outline-1 outline-offset-1 outline-[#b2414f] outline-dashed">
              ♥
            </span>
            <span className="absolute top-5 right-8 block size-9 rounded-full border border-[#7a6a50]/60" />
            <span
              className="absolute bottom-5 left-5 text-[1.25rem] italic"
              style={{ fontFamily: PLAYFAIR }}
            >
              Para ti
            </span>
          </div>
          {/* La cinta burdeos con su lazo: se deshace al tirar del cabo suelto. */}
          <div
            aria-hidden
            className="pointer-events-none absolute top-2 left-1/2 z-10 h-40 w-56 -translate-x-1/2 rotate-[-2.5deg] transition-[opacity,transform] duration-500"
            style={{
              opacity: loose ? 0 : 1,
              transform: loose ? "translate(-50%, 40px)" : undefined,
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <span className="absolute inset-y-0 left-[58%] w-3 bg-[linear-gradient(90deg,#6a1822,#8e2a36,#6a1822)]" />
            <span className="absolute inset-x-0 top-[55%] h-3 bg-[linear-gradient(180deg,#6a1822,#8e2a36,#6a1822)]" />
            <svg
              viewBox="0 0 60 30"
              className="absolute top-[55%] left-[58%] w-20 -translate-x-[45%] -translate-y-[40%]"
              style={{ transform: `scale(${bow}) rotate(${pull * 25}deg)` }}
            >
              <path
                d="M30 15C20 2 6 4 8 15 6 26 20 28 30 15ZM30 15C40 2 54 4 52 15 54 26 40 28 30 15Z"
                fill="#8e2a36"
                stroke="#5e141d"
                strokeWidth="1"
              />
              <path
                d="M30 15c-4 3-10 6-14 6M30 15c4 3 10 6 14 6"
                stroke="#5e141d"
                strokeWidth="1"
                fill="none"
              />
              <circle cx="30" cy="15" r="4" fill="#5e141d" />
            </svg>
          </div>
          {/* El cabo suelto: se coge y se tira hacia abajo. */}
          {!loose ? (
            <div
              aria-hidden
              onPointerDown={(e) => {
                stop(e);
                drag.current = { y: e.clientY, moved: false };
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = drag.current;
                if (!d) return;
                e.stopPropagation();
                const dy = e.clientY - d.y;
                if (Math.abs(dy) > 4) d.moved = true;
                setPull(Math.min(1, Math.max(0, dy / RIBBON_PULL)));
              }}
              onPointerUp={() => {
                const d = drag.current;
                drag.current = null;
                if (!d) return;
                if (!d.moved) return untie();
                letGo(pull);
              }}
              className="absolute top-[7.5rem] left-[calc(50%+1.25rem)] z-20 w-10 cursor-grab touch-none active:cursor-grabbing"
              style={{ height: 120 + pull * RIBBON_PULL }}
            >
              <svg
                viewBox="0 0 40 240"
                preserveAspectRatio="none"
                className="absolute inset-0 size-full overflow-visible"
              >
                <path
                  d="M8 0C18 40 6 80 14 120S10 200 16 236"
                  stroke="#8e2a36"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          ) : null}
        </div>
        <After reduce={reduce} className="mt-6 text-[0.9375rem]">
          {loose ? "Léelas en orden: son para ti." : "Tira del cabo de la cinta para leerlas."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={untie}
            disabled={loose}
            className="mt-3 rounded-full bg-[#7a1f2a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {loose ? "Cartas sueltas" : "Tirar del lazo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Ramo de novia: se lanza y lo coges tú ─────────────── */

function BouquetCover({ event, onOpen, reduce }: ConceptProps) {
  const [flight, setFlight] = useState(0);
  const thrown = flight > 0;
  const caught = flight >= 0.98;
  const toss = () => {
    if (thrown) return;
    playPaper(0.3);
    const done = () => {
      haptic([10, 30, 10, 30]);
      playNotes([784, 988, 1175], "sine", 0.12);
    };
    if (reduce) {
      setFlight(1);
      done();
      return;
    }
    animate(0.01, 1, { duration: 1.6, ease: "easeInOut", onUpdate: setFlight, onComplete: done });
  };
  // Un arco: sube un poco, gira y baja hasta las manos.
  const top = 8 + flight * 62 - Math.sin(flight * Math.PI) * 22;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,#fff8f2,#f3e3dc_70%)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">El ramo de</p>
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
          data-ramo={caught ? "cogido" : thrown ? "en-el-aire" : "en-las-manos"}
          onPointerDown={(e) => {
            stop(e);
            toss();
          }}
          className="relative mt-2 h-[min(46svh,21rem)] w-full cursor-pointer"
        >
          <svg
            viewBox="0 0 100 110"
            aria-hidden
            className="absolute left-1/2 w-28 drop-shadow-[0_10px_12px_rgb(80_40_40/0.25)]"
            style={{
              top: `${top}%`,
              transform: `translateX(-50%) rotate(${flight * 340}deg)`,
            }}
          >
            {/* Tallos atados con cinta y una cúpula de flores. */}
            <path
              d="M44 62l-6 44M50 62v46M56 62l6 44"
              stroke="#6b8a5a"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <rect x="40" y="70" width="20" height="8" rx="2" fill="#f2c9cf" />
            {[
              [50, 30, 14, "#fbf3ee"],
              [32, 40, 12, "#f2c9cf"],
              [68, 40, 12, "#f2c9cf"],
              [40, 22, 10, "#e8a7b3"],
              [60, 22, 10, "#fbf3ee"],
              [50, 50, 11, "#e8a7b3"],
              [26, 54, 8, "#a9c09a"],
              [74, 54, 8, "#a9c09a"],
            ].map(([cx, cy, r, fill], i) => (
              <circle
                key={i}
                cx={cx}
                cy={cy}
                r={r}
                fill={fill as string}
                stroke="#d49aa5"
                strokeWidth="0.8"
              />
            ))}
          </svg>
          {/* Tus manos, abajo, esperando. */}
          <svg
            viewBox="0 0 120 40"
            aria-hidden
            className="absolute bottom-0 left-1/2 w-40 -translate-x-1/2"
          >
            <path
              d="M10 38C14 20 30 12 46 18L58 26 70 18C86 12 102 20 110 38Z"
              fill="#e9c6ad"
              stroke="#b98d70"
              strokeWidth="1.2"
            />
          </svg>
        </div>
        <After reduce={reduce} className="mt-2 text-[0.9375rem]">
          {caught ? "¡Lo has cogido! Ya sabes lo que significa…" : "Lánzalo y a ver quién lo coge."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={toss}
            disabled={thrown}
            className="mt-3 rounded-full bg-[#9c3a4c] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {caught ? "¡Cogido!" : thrown ? "En el aire…" : "Lanzar el ramo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const THIRTEENTH_NEW_COVERS = {
  prensado: HerbariumCover,
  cartas: LettersCover,
  ramo: BouquetCover,
};
