"use client";

import { animate } from "motion/react";
import { useEffect, useEffectEvent, useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la vigesimoprimera tanda (ronda 38): dos pares de huellas que caminan
 * por la arena, una nevera con la tarta de boda dentro y una tetera que sirve el té.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Huellas: dos pares de pasos que avanzan juntos ─────────────── */

const STEPS = 7;

function FootprintsCover({ event, onOpen, reduce }: ConceptProps) {
  const [walked, setWalked] = useState(0);
  const arrived = walked >= STEPS;
  const walk = () => {
    if (walked > 0) return;
    playPaper(0.4);
    const done = () => haptic([10, 30, 10]);
    if (reduce) {
      setWalked(STEPS);
      done();
      return;
    }
    animate(0, STEPS, {
      duration: 2.4,
      ease: "linear",
      onUpdate: (v) => setWalked(Math.floor(v)),
      onComplete: () => {
        setWalked(STEPS);
        done();
      },
    });
  };
  const foot = (x: number, y: number, rot: number, key: string) => (
    <svg
      key={key}
      viewBox="0 0 20 34"
      aria-hidden
      className="absolute w-4"
      style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${rot}deg)` }}
    >
      <ellipse cx="10" cy="20" rx="6" ry="11" fill="#c2a477" />
      {[3, 7, 11, 15].map((cx, i) => (
        <circle key={cx} cx={cx + 1} cy={6 - (i % 2)} r="2" fill="#c2a477" />
      ))}
    </svg>
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#bfe3ea,#e9dcc0_22%,#f2e6cc)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a2c1c]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Caminando juntos</p>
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
          data-huellas={arrived ? "en-la-orilla" : walked > 0 ? "caminando" : "quietas"}
          onPointerDown={(e) => {
            stop(e);
            walk();
          }}
          className="relative mt-4 h-72 w-full cursor-pointer"
        >
          {/* Dos caminos que empiezan separados y terminan juntos, de abajo hacia arriba. */}
          {Array.from({ length: walked }, (_, i) => {
            const t = i / (STEPS - 1);
            const y = 88 - t * 70;
            const left = 22 + t * 18;
            const right = 70 - t * 18;
            return [
              foot(left + (i % 2 ? 4 : 0), y, 8, `a${i}`),
              foot(right + (i % 2 ? 0 : 4), y + 4, -8, `b${i}`),
            ];
          })}
          {/* La fecha escrita con el dedo en la orilla. */}
          <p
            className="absolute inset-x-0 top-0 text-[1.25rem] font-semibold text-[#6b4a2a] transition-[filter] duration-700"
            style={{
              fontFamily: PLAYFAIR,
              filter: arrived ? "none" : "blur(6px)",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
          </p>
        </div>
        <After reduce={reduce} className="text-[0.9375rem]">
          {arrived ? `Hasta la orilla de ${event.city}.` : "Camina con nosotros hasta la orilla."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={walk}
            disabled={walked > 0}
            className="mt-3 rounded-full bg-[#6b4a2a] px-6 py-2.5 text-[0.9375rem] font-medium text-[#fbf3e6] disabled:opacity-70"
          >
            {arrived ? "En la orilla" : walked > 0 ? "Caminando…" : "Echar a andar"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Nevera: se abre la puerta y dentro está la tarta ─────────────── */

function FridgeCover({ event, onOpen, reduce }: ConceptProps) {
  const [open, setOpen] = useState(false);
  const hosts = hostsOf(event);
  const pull = () => {
    if (open) return;
    setOpen(true);
    playNotes([1046, 1318], "sine", 0.08);
    haptic(12);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#e7f1ee,#d5e6e0)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#1f2e2a]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Nota en la nevera de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        {/* La nevera retro: dentro, la tarta de boda con la fecha; fuera, la nota con imán. */}
        <div
          data-nevera={open ? "abierta" : "cerrada"}
          onPointerDown={(e) => {
            stop(e);
            pull();
          }}
          className="relative mt-5 h-72 w-48 cursor-pointer [perspective:1000px]"
        >
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[24px] bg-[#f4fbfa] p-4 ring-4 ring-[#8fc1b5]">
            <span aria-hidden className="block h-0.5 w-full bg-[#cfe3dd]" />
            {/* La tarta de dos pisos. */}
            <div className="flex flex-col items-center">
              <span aria-hidden className="block h-3 w-3 rounded-full bg-[#e8a7b3]" />
              <span
                aria-hidden
                className="block h-8 w-16 rounded-t-[6px] bg-[#fff6ef] ring-1 ring-[#e8cfc4]"
              />
              <span
                aria-hidden
                className="block h-10 w-24 rounded-t-[6px] bg-[#fff6ef] ring-1 ring-[#e8cfc4]"
              />
            </div>
            <span className="rounded-[3px] bg-[#e8a7b3] px-2 py-0.5 text-[0.75rem] font-semibold text-[#3a1a24]">
              <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
            </span>
            <span aria-hidden className="block h-0.5 w-full bg-[#cfe3dd]" />
            <span className="text-[0.6875rem]">«No tocar hasta el día de la boda»</span>
          </div>
          <div
            className="absolute inset-0 flex origin-left flex-col items-center rounded-[24px] bg-[linear-gradient(90deg,#9fd3c7,#b8e2d8)] pt-8 shadow-[0_18px_30px_-16px_rgb(30_60_50/0.5)] transition-transform duration-700 [backface-visibility:hidden]"
            style={{
              transform: open ? "rotateY(-105deg)" : "none",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <span
              aria-hidden
              className="absolute top-20 right-3 h-16 w-2 rounded-full bg-[#e9efe9]"
            />
            <span
              className="rotate-[-4deg] bg-[#fff7a8] px-3 py-2 text-left text-[0.75rem] leading-snug text-[#3a2c1c] shadow-[0_4px_8px_rgb(0_0_0/0.15)]"
              translate="no"
            >
              Compra:
              <br />— Anillos ✓
              <br />— Traje ✓
              <br />— Tarta ✓ ({hosts.first} y {hosts.second})
            </span>
            <span
              aria-hidden
              className="mt-4 block size-5 rounded-full bg-[#e4572e] shadow-[0_2px_4px_rgb(0_0_0/0.3)]"
            />
          </div>
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {open
            ? `La tarta ya está lista. Nos vemos en ${event.city}.`
            : "Abre la nevera: hay algo para ti."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={pull}
            disabled={open}
            className="mt-3 rounded-full bg-[#2f6b5e] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {open ? "Nevera abierta" : "Abrir la nevera"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Tetera: se sirve el té y aparecen los posos ─────────────── */

/** El punto sobre el que gira la tetera y la punta del pitorro, en el dibujo. */
const TEAPOT_PIVOT = { x: 104, y: 112 };
const SPOUT_TIP = { x: 178, y: 58 };
/** Redondea a centésimas: el servidor y el navegador no dan los mismos últimos decimales. */
const r2 = (n: number) => Math.round(n * 100) / 100;

function TeapotCover({ event, onOpen, reduce }: ConceptProps) {
  // La tetera se inclina con el dedo; mientras está inclinada, sale el chorro y la taza se llena.
  const [tilt, setTilt] = useState(0);
  const [fill, setFill] = useState(0);
  const [poured, setPoured] = useState(false);
  const drag = useRef<{ y: number; moved: boolean } | null>(null);
  const pouring = !poured && tilt > 0.55;
  const finish = () => {
    setPoured(true);
    setFill(1);
    playPaper(0.7);
    haptic([8, 20, 8]);
    if (reduce) return setTilt(0);
    animate(tilt, 0, { duration: 0.5, ease: "easeOut", onUpdate: setTilt });
  };
  // Mientras cae el chorro, la taza se va llenando; llena, la tetera vuelve a su sitio.
  const fillRef = useRef(0);
  const onFull = useEffectEvent(finish);
  useEffect(() => {
    if (!pouring) return;
    const id = window.setInterval(() => {
      fillRef.current = Math.min(1, fillRef.current + 0.06);
      setFill(fillRef.current);
      if (fillRef.current >= 1) {
        window.clearInterval(id);
        onFull();
      }
    }, 60);
    return () => window.clearInterval(id);
  }, [pouring]);
  const pour = () => {
    if (poured) return;
    if (reduce) return finish();
    // Se inclina sola; el chorro llena la taza como con el dedo.
    animate(tilt, 1, { duration: 0.4, ease: "easeOut", onUpdate: setTilt });
  };
  const angle = tilt * 42;
  const rad = (angle * Math.PI) / 180;
  const tip = {
    x: r2(
      TEAPOT_PIVOT.x +
        (SPOUT_TIP.x - TEAPOT_PIVOT.x) * Math.cos(rad) -
        (SPOUT_TIP.y - TEAPOT_PIVOT.y) * Math.sin(rad),
    ),
    y: r2(
      TEAPOT_PIVOT.y +
        (SPOUT_TIP.x - TEAPOT_PIVOT.x) * Math.sin(rad) +
        (SPOUT_TIP.y - TEAPOT_PIVOT.y) * Math.cos(rad),
    ),
  };
  const teaTop = r2(228 - fill * 46);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#fbf1e6,#efdcc6_75%)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#3a2416]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">A la hora del té</p>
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
          data-tetera={poured ? "servida" : "llena"}
          onPointerDown={(e) => {
            stop(e);
            if (poured) return;
            drag.current = { y: e.clientY, moved: false };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d || poured) return;
            e.stopPropagation();
            const dy = e.clientY - d.y;
            if (Math.abs(dy) > 4) d.moved = true;
            setTilt(Math.min(1, Math.max(0, dy / 110)));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d || poured) return;
            // Un toque sin inclinarla sirve el té de una vez.
            if (!d.moved) return pour();
            if (reduce) return setTilt(0);
            animate(tilt, 0, { duration: 0.35, ease: "easeOut", onUpdate: setTilt });
          }}
          className={`relative mt-4 w-full max-w-[21rem] touch-none ${poured ? "" : "cursor-grab active:cursor-grabbing"}`}
        >
          <svg viewBox="0 0 300 250" aria-hidden className="w-full overflow-visible">
            <defs>
              <clipPath id="taza">
                <path d="M196 180h88q0 46-44 46t-44-46z" />
              </clipPath>
            </defs>
            {/* El platillo y la taza, con el té que sube y los posos al fondo. */}
            <ellipse cx="240" cy="230" rx="58" ry="8" fill="#5a7aa6" />
            <ellipse cx="240" cy="227" rx="50" ry="5" fill="#e6eef8" />
            <path
              d="M196 180h88q0 46-44 46t-44-46z"
              fill="#fdfbf6"
              stroke="#5a7aa6"
              strokeWidth="2.5"
            />
            <path d="M284 190q14 0 14 12t-18 12" stroke="#5a7aa6" strokeWidth="4" fill="none" />
            <rect x="190" y={teaTop} width="100" height="60" fill="#b5652a" clipPath="url(#taza)" />
            {poured ? (
              <g fill="#5a2a0c" opacity="0.85">
                {[
                  [232, 190],
                  [228, 186],
                  [236, 186],
                  [240, 190],
                  [244, 186],
                  [252, 186],
                  [248, 190],
                  [240, 198],
                  [234, 194],
                  [246, 194],
                  [240, 204],
                ].map(([x, y], k) => (
                  <circle key={k} cx={x} cy={y} r="2" />
                ))}
              </g>
            ) : null}
            <path d="M196 180h88" stroke="#5a7aa6" strokeWidth="2.5" />
            {/* El vapor, en cuanto hay té. */}
            {fill > 0.3 && !reduce ? (
              <g stroke="#c9b8a4" strokeWidth="2" fill="none" strokeLinecap="round">
                <path
                  d="M228 168q-6-10 0-18t0-18"
                  className="animate-[smoke-rise_2.4s_ease-out_infinite]"
                />
                <path
                  d="M252 168q6-10 0-18t0-18"
                  className="animate-[smoke-rise_2.8s_ease-out_0.6s_infinite]"
                />
              </g>
            ) : null}
            {/* El chorro de té, del pitorro a la taza. */}
            {pouring ? (
              <path
                d={`M${tip.x} ${tip.y}Q${tip.x + 14} ${r2((tip.y + teaTop) / 2)} 238 ${teaTop}`}
                stroke="#b5652a"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
            ) : null}
            {/* La tetera de porcelana con flores azules, que gira sobre su base. */}
            <g transform={`rotate(${r2(angle)} ${TEAPOT_PIVOT.x} ${TEAPOT_PIVOT.y})`}>
              <path
                d="M150 74q22-4 28-16"
                stroke="#fdfbf6"
                strokeWidth="11"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M150 74q22-4 28-16"
                stroke="#5a7aa6"
                strokeWidth="2"
                fill="none"
                strokeLinecap="round"
              />
              <path d="M58 62q-30 4-26 26t30 18" stroke="#5a7aa6" strokeWidth="6" fill="none" />
              <path
                d="M54 56q0 58 50 58t50-58z"
                fill="#fdfbf6"
                stroke="#5a7aa6"
                strokeWidth="2.5"
              />
              <ellipse
                cx="104"
                cy="56"
                rx="50"
                ry="7"
                fill="#e6eef8"
                stroke="#5a7aa6"
                strokeWidth="2.5"
              />
              <path d="M80 50q24-22 48 0z" fill="#fdfbf6" stroke="#5a7aa6" strokeWidth="2.5" />
              <circle cx="104" cy="32" r="6" fill="#5a7aa6" />
              {[
                [80, 80],
                [104, 92],
                [128, 80],
              ].map(([cx, cy]) => (
                <g key={cx}>
                  {[0, 72, 144, 216, 288].map((a) => (
                    <ellipse
                      key={a}
                      cx={cx}
                      cy={(cy ?? 0) - 4}
                      rx="2.6"
                      ry="4"
                      fill="#e8a7b3"
                      transform={`rotate(${a} ${cx} ${cy})`}
                    />
                  ))}
                  <circle cx={cx} cy={cy} r="2" fill="#d4af37" />
                </g>
              ))}
              <path
                d="M70 70q6 4 0 8M138 70q-6 4 0 8"
                stroke="#6a9a5a"
                strokeWidth="2"
                fill="none"
              />
            </g>
          </svg>
          {poured ? (
            <span className="absolute right-[6%] bottom-[2%] rounded-[4px] bg-[#c98a4f] px-1.5 text-[0.6875rem] font-semibold text-[#2a1608]">
              Los posos dicen: boda
            </span>
          ) : null}
        </div>
        <After reduce={reduce} className="mt-4 text-[0.9375rem]">
          {poured
            ? "Los posos no mienten: hay boda el"
            : "Inclina la tetera con el dedo hasta llenar la taza."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={pour}
            disabled={poured}
            className="mt-3 rounded-full bg-[#3f5f8a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {poured ? "Té servido" : "Servir el té"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const TWENTIETH_NEW_COVERS = {
  huellas: FootprintsCover,
  nevera: FridgeCover,
  tetera: TeapotCover,
};
