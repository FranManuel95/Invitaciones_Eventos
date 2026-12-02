"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la vigesimotercera tanda (ronda 38): dos campanas que repican, el hilo
 * rojo del destino que une dos meñiques y una pajarera de la que salen dos pájaros.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Campanas: se tira de la cuerda y repican ─────────────── */

/** Lo que hay que bajar la cuerda (en píxeles) para que las campanas den la vuelta. */
const ROPE_PULL = 120;

function BellsCover({ event, onOpen, reduce }: ConceptProps) {
  // La cuerda se baja con el dedo: las campanas se inclinan con ella y, soltada abajo, repican.
  const [ringing, setRinging] = useState(false);
  const [pull, setPull] = useState(0);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const hosts = hostsOf(event);
  const ring = () => {
    if (ringing) return;
    setRinging(true);
    setPull(0);
    haptic([30, 60, 30, 60]);
    playNotes([784, 659, 784, 659, 523, 659], "sine", 0.22);
  };
  const letGo = (from: number) => {
    if (from >= 0.55) return ring();
    if (reduce) return setPull(0);
    animate(from, 0, { duration: 0.6, ease: [0.3, 1.6, 0.5, 1], onUpdate: setPull });
  };
  const bell = (name: string, side: "l" | "r") => (
    <div
      className={`flex origin-top flex-col items-center ${ringing && !reduce ? (side === "l" ? "animate-[bell-left_1.2s_ease-in-out_infinite]" : "animate-[bell-right_1.2s_ease-in-out_infinite]") : ""}`}
      style={
        ringing ? undefined : { transform: `rotate(${(side === "l" ? -1 : 1) * pull * 32}deg)` }
      }
    >
      <svg viewBox="0 0 80 100" aria-hidden className="w-24">
        {/* El yugo de madera del que cuelga. */}
        <rect x="18" y="0" width="44" height="9" rx="2" fill="#6b4320" />
        <path
          d="M40 9c-4 0-6 3-6 6v4C18 23 12 39 12 57c0 10-4 16-8 20h72c-4-4-8-10-8-20 0-18-6-34-22-38v-4c0-3-2-6-6-6z"
          fill="url(#bronce)"
          stroke="#8a6416"
          strokeWidth="2"
        />
        <path d="M8 72h64" stroke="#8a6416" strokeWidth="2" />
        <circle cx="40" cy="86" r="7" fill="#8a6416" />
        <defs>
          <linearGradient id="bronce" x1="0" x2="1">
            <stop offset="0" stopColor="#a87a26" />
            <stop offset="0.4" stopColor="#f0c860" />
            <stop offset="1" stopColor="#9a6c1c" />
          </linearGradient>
        </defs>
      </svg>
      <span
        className="-mt-[3.6rem] mb-10 text-[0.75rem] font-semibold text-[#3a2a08]"
        translate="no"
      >
        {name}
      </span>
    </div>
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#e9eef4,#f6f1e4)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2a2618]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Tocan a boda por</p>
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
          data-campanas={ringing ? "repicando" : "quietas"}
          className="relative mt-4 flex w-full flex-col items-center"
        >
          {/* La espadaña de sillares, con un hueco en arco para cada campana. */}
          <div
            className="flex w-72 items-start justify-center gap-4 rounded-t-[120px] px-4 pt-7 pb-3"
            style={{
              background:
                "linear-gradient(90deg, rgb(120 100 70 / 0.25) 1px, transparent 1px) 0 0 / 36px 18px, linear-gradient(rgb(120 100 70 / 0.25) 1px, transparent 1px) 0 0 / 36px 18px, #d8ccb2",
            }}
          >
            {[hosts.first, hosts.second ?? hosts.first].map((name, k) => (
              <div
                key={k}
                className="flex h-36 w-28 justify-center rounded-t-full bg-[#2e2a24]/85 pt-1 shadow-[inset_0_6px_10px_rgb(0_0_0/0.5)] [@media(max-height:720px)]:h-28"
              >
                {bell(name, k === 0 ? "l" : "r")}
              </div>
            ))}
          </div>
          <span aria-hidden className="block h-3 w-80 rounded-[2px] bg-[#b8a98a]" />
          {/* La cuerda: se coge por la borla y se tira hacia abajo. */}
          <div
            aria-hidden
            onPointerDown={(e) => {
              stop(e);
              if (ringing) return;
              drag.current = { y: e.clientY, moved: false };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              e.stopPropagation();
              const dy = e.clientY - d.y;
              if (Math.abs(dy) > 4) d.moved = true;
              setPull(Math.min(1, Math.max(0, dy / ROPE_PULL)));
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              if (!d) return;
              // Un toque sin tirar las hace repicar igual.
              if (!d.moved) return ring();
              letGo(pull);
            }}
            className={`flex h-40 w-14 touch-none flex-col items-center [@media(max-height:720px)]:h-28 ${ringing ? "" : "cursor-grab active:cursor-grabbing"}`}
          >
            <span
              className="block w-1.5 rounded-b-full bg-[repeating-linear-gradient(160deg,#a8865a_0_4px,#7a5a36_4px_7px)]"
              style={{ height: 64 + pull * ROPE_PULL * 0.6 }}
            />
            <span className="block h-7 w-4 rounded-b-[40%] bg-[repeating-linear-gradient(90deg,#b3243a_0_2px,#8a1a2c_2px_4px)]" />
          </div>
        </div>
        <After reduce={reduce} className="mt-3 text-[0.9375rem]">
          {ringing
            ? "¡Din, don! Repican por la boda del"
            : "Tira de la cuerda hacia abajo para que repiquen."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={ring}
            disabled={ringing}
            className="mt-3 rounded-full bg-[#8a6416] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {ringing ? "Repicando…" : "Tirar de la cuerda"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Hilo rojo: une dos meñiques ─────────────── */

function RedThreadCover({ event, onOpen, reduce }: ConceptProps) {
  const [tied, setTied] = useState(0);
  const joined = tied >= 0.99;
  const hosts = hostsOf(event);
  const tie = () => {
    if (tied > 0) return;
    playPaper(0.3);
    const done = () => {
      haptic([10, 30, 10]);
      playNotes([523, 784], "sine", 0.2);
    };
    if (reduce) {
      setTied(1);
      done();
      return;
    }
    animate(0.01, 1, { duration: 1.8, ease: "easeInOut", onUpdate: setTied, onComplete: done });
  };
  // El hilo se dibuja desde un meñique hasta el otro, con una curva que se tensa.
  const length = 400;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#fbf3ee,#f3e2da)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a1a1e]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Unidos por el hilo rojo</p>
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
          data-hilo={joined ? "unido" : tied > 0 ? "atando" : "suelto"}
          onPointerDown={(e) => {
            stop(e);
            tie();
          }}
          className="relative mt-6 h-64 w-full cursor-pointer"
        >
          <svg viewBox="0 0 300 200" aria-hidden className="absolute inset-0 size-full">
            {/* Dos manos con el meñique extendido, una a cada lado. */}
            <g fill="#f0c9b4" stroke="#b98a74" strokeWidth="1.5">
              <path d="M0 120h40c8 0 12-6 12-12s-4-10-10-10H30l-4-14c-2-6-10-6-10 2l2 14H0z" />
              <path d="M300 120h-40c-8 0-12-6-12-12s4-10 10-10h12l4-14c2-6 10-6 10 2l-2 14h18z" />
            </g>
            <path
              d="M46 100C90 20 130 180 150 100S210 20 254 100"
              fill="none"
              stroke="#c8102e"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={length}
              strokeDashoffset={length * (1 - tied)}
            />
          </svg>
          <div
            className="absolute inset-x-0 bottom-2 flex justify-between px-2 text-[0.8125rem] font-semibold"
            translate="no"
          >
            <span>{hosts.first}</span>
            <span>{hosts.second}</span>
          </div>
        </div>
        <After reduce={reduce} className="text-[0.9375rem]">
          {joined
            ? "Dicen que un hilo rojo une a quienes están destinados. El nuestro se ata el"
            : "Ata el hilo de un meñique al otro."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={tie}
            disabled={tied > 0}
            className="mt-3 rounded-full bg-[#a80d27] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {joined ? "Unidos" : tied > 0 ? "Atando…" : "Atar el hilo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Pajarera: se abre la puerta y salen dos pájaros ─────────────── */

function BirdcageCover({ event, onOpen, reduce }: ConceptProps) {
  // La puertecita se sube con el dedo, como una guillotina; pasada la mitad, los pájaros salen.
  const [open, setOpen] = useState(false);
  const [door, setDoor] = useState(0);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const release = () => {
    if (open) return;
    setOpen(true);
    setDoor(1);
    playNotes([1318, 1568, 1318, 1760], "sine", 0.09);
    haptic([8, 16, 8]);
  };
  const letGo = (from: number) => {
    if (from >= 0.5) return release();
    if (reduce) return setDoor(0);
    animate(from, 0, { duration: 0.25, ease: "easeIn", onUpdate: setDoor });
  };
  // Un periquito en su palo: al abrir, vuela batiendo las alas.
  const bird = (
    dx: number,
    dy: number,
    flip: boolean,
    color: string,
    perch: number,
    key: string,
  ) => (
    <svg
      key={key}
      viewBox="0 0 40 30"
      aria-hidden
      className="absolute top-[52%] left-1/2 w-10 transition-transform duration-[1400ms] ease-out"
      style={{
        transform: `translate(calc(-50% + ${open ? dx : perch}px), ${open ? dy : 0}px)${flip ? " scaleX(-1)" : ""}`,
        transitionDuration: reduce ? "0ms" : undefined,
      }}
    >
      <path
        d="M8 18c0-7 6-12 13-12 5 0 9 3 10 7l7 1-6 3c-1 6-7 9-13 9-6 0-11-3-11-8z"
        fill={color}
      />
      <circle cx="28" cy="12" r="1.5" fill="#1a1a1a" />
      <path d="M31 13l5 1-5 2z" fill="#e8a23a" />
      <path
        d="M14 14q-8-8-12-4 4 6 12 8z"
        fill={color}
        stroke="#1a1a1a"
        strokeOpacity="0.2"
        className={
          open && !reduce
            ? "origin-[14px_16px] animate-[aleteo_0.25s_ease-in-out_infinite_alternate]"
            : ""
        }
      />
      <path d="M8 22l-6 4M10 23l-5 6" stroke={color} strokeWidth="2" />
    </svg>
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#eef5f0,#f8f3e8)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#1f2d26]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Volamos juntos</p>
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
          data-pajarera={open ? "abierta" : "cerrada"}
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
            setDoor(Math.min(1, Math.max(0, dy / 80)));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            // Un toque sin subir la puerta la abre entera.
            if (!d.moved) return release();
            letGo(door);
          }}
          className={`relative mt-4 h-72 w-full touch-none ${open ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          {/* La jaula de alambre dorado: cúpula con remate, barrotes, palo, comedero y hiedra. */}
          <svg
            viewBox="0 0 120 160"
            aria-hidden
            className="absolute top-4 left-1/2 h-64 -translate-x-1/2"
          >
            <path d="M60 2v12" stroke="#a8863a" strokeWidth="3" />
            <circle cx="60" cy="4" r="4" fill="none" stroke="#a8863a" strokeWidth="2" />
            <circle cx="60" cy="16" r="3" fill="#c9a65d" />
            <path d="M60 19v20" stroke="#a8863a" strokeWidth="2" />
            <path
              d="M14 70C14 30 106 30 106 70V150H14Z"
              fill="rgb(255 255 255 / 0.35)"
              stroke="#a8863a"
              strokeWidth="2.5"
            />
            {[22, 30, 38, 46, 74, 82, 90, 98].map((x) => (
              <path
                key={x}
                d={`M${x} ${x < 60 ? 40 + (60 - x) / 2.2 : 40 + (x - 60) / 2.2}V150`}
                stroke="#c9a65d"
                strokeWidth="1.2"
              />
            ))}
            <path d="M15 70h90M14 112h36M70 112h36" stroke="#a8863a" strokeWidth="1.6" />
            {/* El palo donde se posan y el comedero. */}
            <path d="M24 90h72" stroke="#8a5a2c" strokeWidth="3" strokeLinecap="round" />
            <path d="M84 130h14v8H84z" fill="#c9a65d" />
            <rect x="8" y="148" width="104" height="8" rx="2" fill="#a8863a" />
            <path d="M8 152h104" stroke="#e8c66a" strokeWidth="1.5" />
            {/* Hiedra que trepa por un lado. */}
            <path d="M16 150c4-20-6-36 4-58" stroke="#5a7a3a" strokeWidth="1.6" fill="none" />
            {[140, 124, 108, 96].map((y, k) => (
              <path key={y} d={`M${k % 2 ? 22 : 12} ${y}q-6-6 0-10q6 4 0 10z`} fill="#6a8a4a" />
            ))}
            {/* La puerta de guillotina: sube con el dedo. */}
            <clipPath id="hueco-puerta">
              <rect x="48" y="66" width="24" height="46" />
            </clipPath>
            <g clipPath="url(#hueco-puerta)">
              <g transform={`translate(0 ${-door * 44})`}>
                <rect
                  x="50"
                  y="68"
                  width="20"
                  height="44"
                  fill="rgb(201 166 93 / 0.2)"
                  stroke="#a8863a"
                  strokeWidth="1.6"
                />
                {[55, 60, 65].map((x) => (
                  <path key={x} d={`M${x} 68v44`} stroke="#a8863a" strokeWidth="1" />
                ))}
                <circle cx="60" cy="108" r="2" fill="#a8863a" />
              </g>
            </g>
          </svg>
          {bird(-120, -120, false, "#e88aa8", -16, "a")}
          {bird(110, -100, true, "#5a8fb0", 16, "b")}
        </div>
        <After reduce={reduce} className="text-[0.9375rem]">
          {open ? "Libres y juntos, desde el" : "Sube la puertecita con el dedo."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={release}
            disabled={open}
            className="mt-3 rounded-full bg-[#3a6a54] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {open ? "¡Han volado!" : "Abrir la pajarera"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const TWENTYSECOND_NEW_COVERS = {
  campanas: BellsCover,
  hilo: RedThreadCover,
  pajarera: BirdcageCover,
};
