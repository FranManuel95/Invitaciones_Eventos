"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la vigésima tanda (ronda 38): un molinillo de viento que se sopla, el
 * candado del amor que se cierra en un puente y una gramola que pone vuestra canción.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Molinillo: se sopla y gira ─────────────── */

function PinwheelCover({ event, onOpen, reduce }: ConceptProps) {
  const [spinning, setSpinning] = useState(false);
  const blow = () => {
    if (spinning) return;
    setSpinning(true);
    playPaper(0.8);
    haptic([6, 12, 6, 12, 6]);
  };
  const colors = ["#ff6b6b", "#ffd166", "#06d6a0", "#118ab2"];

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#dff3f7,#fdf8ec_60%,#d9ecc4)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#1f2d33]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Sopla fuerte, que se casan</p>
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
          data-molinillo={spinning ? "girando" : "quieto"}
          onPointerDown={(e) => {
            stop(e);
            blow();
          }}
          className="relative mt-6 flex cursor-pointer flex-col items-center"
        >
          <svg
            viewBox="0 0 100 100"
            aria-hidden
            className={`size-44 ${spinning && !reduce ? "animate-[pinwheel-spin_0.9s_linear_infinite]" : ""}`}
            style={spinning && reduce ? { transform: "rotate(45deg)" } : undefined}
          >
            {colors.map((c, i) => (
              <path
                key={c}
                d="M50 50L50 4Q74 8 74 30Z"
                fill={c}
                transform={`rotate(${i * 90} 50 50)`}
                stroke="#fff"
                strokeWidth="1"
              />
            ))}
            <circle cx="50" cy="50" r="5" fill="#fff" stroke="#1f2d33" strokeWidth="1.5" />
          </svg>
          <span aria-hidden className="h-36 w-1.5 rounded-full bg-[#8a6a4a]" />
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {spinning ? "¡Ya gira! Y el viento trae la fecha:" : "Sopla (o toca) para que gire."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={blow}
            disabled={spinning}
            className="mt-3 rounded-full bg-[#0b6a8a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {spinning ? "Girando…" : "Soplar el molinillo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Candado del amor: se cierra en el puente ─────────────── */

function LovelockCover({ event, onOpen, reduce }: ConceptProps) {
  const [locked, setLocked] = useState(false);
  const hosts = hostsOf(event);
  const lock = () => {
    if (locked) return;
    setLocked(true);
    haptic([20, 40, 10]);
    playNotes([330, 247], "square", 0.08);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#f6d7c3,#e9b9a4_45%,#5f7d95_45%,#3f5a70)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2c1c1c]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Un candado para siempre</p>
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
          data-candado={locked ? "cerrado" : "abierto"}
          onPointerDown={(e) => {
            stop(e);
            lock();
          }}
          className="relative mt-4 flex h-64 w-full cursor-pointer flex-col items-center"
        >
          {/* La barandilla del puente, de la que cuelga el candado. */}
          <span aria-hidden className="absolute inset-x-[-1.5rem] top-6 h-2 bg-[#2b2b2b]" />
          <span aria-hidden className="absolute inset-x-[-1.5rem] top-14 h-1 bg-[#2b2b2b]" />
          <svg viewBox="0 0 80 110" aria-hidden className="relative z-10 mt-2 w-28">
            <path
              d="M22 48V28a18 18 0 0 1 36 0v20"
              stroke="#b8b8c0"
              strokeWidth="8"
              fill="none"
              className="transition-transform duration-500"
              style={{
                transform: locked ? "none" : "translateY(-14px)",
                transitionDuration: reduce ? "0ms" : undefined,
              }}
            />
            <rect x="8" y="46" width="64" height="58" rx="10" fill="#d23b52" />
            <path d="M40 62c-6-6-14-1-10 6l10 10 10-10c4-7-4-12-10-6z" fill="#f6d7c3" />
          </svg>
          <span
            className="z-10 mt-1 rounded-[3px] bg-[#fff6ef] px-2 py-0.5 text-[0.75rem] font-semibold"
            translate="no"
          >
            {hosts.first.charAt(0)} + {hosts.second?.charAt(0) ?? ""}
          </span>
          {/* La llave, que cae al río al cerrar el candado. */}
          <svg
            viewBox="0 0 40 16"
            aria-hidden
            className="absolute right-[18%] w-12 transition-[top,transform] duration-700"
            style={{
              top: locked ? "92%" : "38%",
              transform: locked ? "rotate(80deg)" : "rotate(-20deg)",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <circle cx="7" cy="8" r="6" fill="none" stroke="#d4af37" strokeWidth="3" />
            <path d="M13 8h24M30 8v5M35 8v4" stroke="#d4af37" strokeWidth="3" />
          </svg>
        </div>
        <After reduce={reduce} className="mt-2 text-[0.9375rem] text-[#fbf3ee]">
          {locked
            ? "Cerrado y la llave, al río. Para siempre desde el"
            : "Cierra el candado y tira la llave."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center text-[#fbf3ee]">
          <button
            type="button"
            onPointerDown={stop}
            onClick={lock}
            disabled={locked}
            className="mt-3 rounded-full bg-[#fbf3ee] px-6 py-2.5 text-[0.9375rem] font-medium text-[#8a1f30] disabled:opacity-70"
          >
            {locked ? "Candado cerrado" : "Cerrar el candado"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Gramola: se elige la canción y suena ─────────────── */

function JukeboxCover({ event, onOpen, reduce }: ConceptProps) {
  // La moneda se arrastra hasta la ranura; al caer, baja el brazo y suena el primer baile.
  const [step, setStep] = useState<"moneda" | "cayendo" | "sonando">("moneda");
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const coinRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLSpanElement>(null);
  const playing = step === "sonando";
  // La gramola no sabe qué canciones pediréis: lleva tres huecos con nombre propio.
  const songs = ["El primer baile", "La de los novios", "La que pidas tú"];
  const song = songs[0];
  /** Cuánto hay que mover la moneda para dejarla en la ranura. */
  const toSlot = () => {
    const c = coinRef.current?.getBoundingClientRect();
    const sl = slotRef.current?.getBoundingClientRect();
    if (!c || !sl) return null;
    return {
      dx: sl.left + sl.width / 2 - (c.left + c.width / 2),
      dy: sl.top + sl.height / 2 - (c.top + c.height / 2),
    };
  };
  const play = () => {
    if (step !== "moneda") return;
    const d = toSlot();
    if (d) setPos((p) => ({ x: p.x + d.dx, y: p.y + d.dy }));
    setStep("cayendo");
    playNotes([1568, 1318], "square", 0.04);
    haptic(10);
    window.setTimeout(
      () => {
        setStep("sonando");
        playNotes([523, 587, 659, 784, 659, 587, 523], "triangle", 0.14);
      },
      reduce ? 0 : 650,
    );
  };
  const goHome = () => {
    if (reduce) return setPos({ x: 0, y: 0 });
    const from = pos;
    animate(1, 0, {
      duration: 0.35,
      ease: "easeOut",
      onUpdate: (t) => setPos({ x: from.x * t, y: from.y * t }),
    });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#3a1a2c,#14080f_75%)]"
      />
      {/* El suelo de baldosas del bar, en damero. */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-[30%] bg-[conic-gradient(#2a1420_25%,#1a0c14_0_50%,#2a1420_0_75%,#1a0c14_0)] [mask-image:linear-gradient(180deg,transparent,#000_60%)] bg-[length:44px_44px]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#fbeee6]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Pon una moneda por</p>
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
          data-gramola={step === "moneda" ? "en-silencio" : step}
          className="relative mt-5 w-full"
        >
          {/* La gramola: arco de tubos de neón, cúpula de cristal con el plato, lista y rejilla. */}
          <div
            className={`relative mx-auto flex w-60 flex-col items-center rounded-t-[120px] p-[7px] transition-shadow duration-700 ${playing ? "shadow-[0_0_46px_8px_rgb(255_158_61/0.5)]" : ""}`}
            style={{
              background: playing
                ? "linear-gradient(90deg,#ff5d8f,#ffb43d,#7bd389,#4cc9f0,#ff5d8f)"
                : "linear-gradient(90deg,#6a3a4a,#7a5a3a,#4a5a4a,#3a4a5a,#6a3a4a)",
            }}
          >
            <div className="flex w-full flex-col items-center rounded-t-[114px] bg-[linear-gradient(180deg,#6a2e1c,#3a160e_60%,#2a0f0a)] px-4 pt-5 pb-3">
              {/* La cúpula de cristal: el disco en su plato y el brazo que baja al sonar. */}
              <div className="relative h-28 w-44 overflow-hidden rounded-t-[88px] bg-[radial-gradient(ellipse_at_50%_20%,rgb(255_240_220/0.25),rgb(20_8_12/0.85)_70%)] ring-2 ring-[#c9a65d]/70">
                <span
                  aria-hidden
                  className={`absolute top-6 left-1/2 block size-24 -translate-x-1/2 rounded-full border-4 border-[#111] bg-[repeating-radial-gradient(circle,#161616_0_2px,#2a2a2a_2px_4px)] ${playing && !reduce ? "animate-[spin_1.8s_linear_infinite]" : ""}`}
                >
                  <span className="absolute inset-0 m-auto block size-7 rounded-full bg-[#ff9e3d]">
                    <span className="absolute inset-0 m-auto block size-1.5 rounded-full bg-[#111]" />
                  </span>
                </span>
                <span
                  aria-hidden
                  className="absolute top-4 right-5 block h-16 w-1.5 origin-top rounded-full bg-[linear-gradient(90deg,#d8d8d8,#8a8a8a)] transition-transform duration-500"
                  style={{ transform: `rotate(${playing ? 22 : -8}deg)` }}
                >
                  <span className="absolute -bottom-1 -left-1 block h-3 w-3.5 rounded-[2px] bg-[#c9a65d]" />
                </span>
              </div>
              <ol className="mt-3 w-full space-y-1 text-left text-[0.75rem]">
                {songs.map((s, k) => (
                  <li
                    key={s}
                    className={`flex justify-between rounded-[3px] px-2 py-0.5 text-[#2a120c] ${k === 0 && playing ? "bg-[#ff9e3d]" : "bg-[#fbeee6]"}`}
                  >
                    <span>
                      A{k + 1} · {s}
                    </span>
                    {k === 0 && playing ? <span aria-hidden>♪</span> : null}
                  </li>
                ))}
              </ol>
              {/* La rejilla del altavoz y, a su lado, la ranura de las monedas. */}
              <div className="mt-3 flex w-full items-center gap-3">
                <span
                  aria-hidden
                  className="block h-12 flex-1 rounded-[4px] bg-[repeating-linear-gradient(90deg,#c9a65d_0_2px,#2a0f0a_2px_7px)]"
                />
                <span aria-hidden className="flex flex-col items-center gap-1">
                  <span
                    ref={slotRef}
                    className={`block h-6 w-2 rounded-full bg-[#0a0406] ring-2 transition-[box-shadow] ${step === "moneda" ? "shadow-[0_0_10px_2px_rgb(255_207_90/0.6)] ring-[#ffcf5a]" : "ring-[#c9a65d]"}`}
                  />
                  <span className="text-[0.5625rem] tracking-[0.12em] text-[#e8c66a] uppercase">
                    1 €
                  </span>
                </span>
              </div>
            </div>
          </div>
          {/* La moneda, a un lado: se coge y se lleva a la ranura. */}
          <div
            ref={coinRef}
            aria-hidden
            onPointerDown={(e) => {
              stop(e);
              if (step !== "moneda") return;
              drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y, moved: false };
              setDragging(true);
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              e.stopPropagation();
              const next = { x: e.clientX - d.x, y: e.clientY - d.y };
              if (Math.hypot(next.x - pos.x, next.y - pos.y) > 2) d.moved = true;
              setPos(next);
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              setDragging(false);
              if (!d) return;
              const left = toSlot();
              // Un toque, o soltarla cerca de la ranura, la echa.
              if (!d.moved || (left && Math.hypot(left.dx, left.dy) < 44)) return play();
              goHome();
            }}
            className={`absolute top-28 -left-3 z-10 flex size-12 touch-none items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff1b8,#d9a93a_55%,#8a6418)] text-[0.75rem] font-bold text-[#5a3a08] shadow-[0_4px_10px_rgb(0_0_0/0.5)] ring-2 ring-[#b8862a] ${step === "moneda" ? "cursor-grab active:cursor-grabbing" : ""}`}
            style={{
              transform: `translate(${pos.x}px, ${pos.y}px) ${step === "moneda" ? "" : "scaleX(0.18) scaleY(0.7)"}`,
              transition: dragging || reduce ? "none" : "transform 0.35s ease",
              visibility: playing ? "hidden" : "visible",
            }}
          >
            1€
          </div>
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {playing ? `Suena «${song}». A bailar el` : "Echa la moneda en la ranura."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={play}
            disabled={step !== "moneda"}
            className="mt-3 rounded-full bg-[#ff9e3d] px-6 py-2.5 text-[0.9375rem] font-medium text-[#2a120c] disabled:opacity-70"
          >
            {playing ? "Sonando" : step === "cayendo" ? "Cae la moneda…" : "Echar una moneda"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const NINETEENTH_NEW_COVERS = {
  molinillo: PinwheelCover,
  candado: LovelockCover,
  gramola: JukeboxCover,
};
