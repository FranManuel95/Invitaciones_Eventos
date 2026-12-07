"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimotercera tanda (ronda 38): una caja de música a la que se da
 * cuerda, un farolillo de papel que sube al cielo y un barco de papel que navega hasta la boda.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/** Las primeras notas de una nana sencilla, para la caja de música. */
const LULLABY = [659, 587, 523, 587, 659, 659, 659, 587, 587, 587, 659, 784, 784];

/* ─────────────── Caja de música: se le da cuerda y gira la bailarina ─────────────── */

/** Ángulo (en grados) del puntero alrededor del centro de un elemento. */
function angleAround(e: PointerEvent, el: Element) {
  const r = el.getBoundingClientRect();
  return (
    (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) /
    Math.PI
  );
}

function MusicBoxCover({ event, onOpen, reduce }: ConceptProps) {
  // La llave se gira con el dedo: cada vuelta entera es una vuelta de cuerda; con tres, suena.
  const [spun, setSpun] = useState(0);
  const drag = useRef<{ a: number; moved: number } | null>(null);
  const turns = Math.min(3, Math.floor(spun / 360 + 0.001));
  const playing = turns >= 3;
  const advance = (next: number) => {
    const before = Math.min(3, Math.floor(spun / 360 + 0.001));
    const after = Math.min(3, Math.floor(next / 360 + 0.001));
    if (after > before) {
      haptic(8);
      if (after >= 3) {
        haptic([10, 30, 10]);
        playNotes(LULLABY, "triangle", 0.28);
      } else {
        playPaper(0.08);
      }
    }
    setSpun(Math.min(1080, next));
  };
  const wind = () => {
    if (playing) return;
    const to = (turns + 1) * 360;
    if (reduce) return advance(to);
    // La animación mueve la llave; el sonido de la vuelta suena una vez, al acabarla.
    const from = spun;
    animate(from, to, {
      duration: 0.5,
      ease: "easeOut",
      onUpdate: setSpun,
      onComplete: () => {
        haptic(8);
        if (to >= 1080) {
          haptic([10, 30, 10]);
          playNotes(LULLABY, "triangle", 0.28);
        } else {
          playPaper(0.08);
        }
      },
    });
  };
  // La tapa se abre del todo con la tercera vuelta y la bailarina sube.
  const lid = playing ? 1 : 0;

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#f7e7ea,#e6c9cf_70%)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#4a2028]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Suena la canción de</p>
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
          data-musicbox={playing ? "sonando" : "cerrada"}
          className="relative mt-6 h-64 w-56 [perspective:800px]"
        >
          {/* La tapa, con su espejo: tumbada mientras está cerrada, de pie al sonar. */}
          <div
            aria-hidden
            className="absolute inset-x-1 bottom-[7.25rem] h-32 origin-bottom rounded-t-[12px] border-[3px] border-[#c9a65d] bg-[linear-gradient(160deg,#f6d8df,#c98f9c)] p-2.5 transition-transform duration-1000"
            style={{
              transform: `rotateX(${78 - lid * 78}deg)`,
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            {/* Cerrada se ve la tapa por fuera, con su filete; abierta, el espejo. */}
            <span
              className={`block size-full rounded-[8px] ring-2 ring-[#c9a65d]/60 ${playing ? "bg-[linear-gradient(135deg,#ffffff,#cfd6de_55%,#f4f6f8)]" : "bg-[linear-gradient(160deg,#f3d9df,#d9b0ba)]"}`}
            />
          </div>
          {/* El hueco forrado de terciopelo, de donde sube la bailarina. */}
          <div
            aria-hidden
            className="absolute inset-x-3 bottom-[7.25rem] h-3 rounded-t-[4px] bg-[#7a2e3e]"
          />
          <svg
            viewBox="0 0 40 70"
            aria-hidden
            className={`absolute left-1/2 h-24 -translate-x-1/2 transition-[bottom] duration-1000 ${playing && !reduce ? "animate-[musicbox-spin_2.4s_linear_infinite]" : ""}`}
            style={{
              bottom: playing ? "7.25rem" : "4rem",
              visibility: playing ? "visible" : "hidden",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <circle cx="20" cy="8" r="5" fill="#5a3a40" />
            <path d="M17 6q3-5 6 0" stroke="#5a3a40" strokeWidth="2" fill="none" />
            <path d="M20 13v22" stroke="#5a3a40" strokeWidth="3" strokeLinecap="round" />
            <path
              d="M20 18 7 6M20 18l13-12"
              stroke="#5a3a40"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M4 44q16-18 32 0q-16 6-32 0z"
              fill="#f2b8c6"
              stroke="#d98ea0"
              strokeWidth="1"
            />
            <path
              d="M20 44l-5 22M20 44l7 20"
              stroke="#5a3a40"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
          {/* La caja: laca rosa, filetes dorados, una flor de marquetería y sus patas. */}
          <div className="absolute inset-x-0 bottom-3 flex h-28 flex-col items-center justify-center rounded-[10px] border-[3px] border-[#c9a65d] bg-[linear-gradient(180deg,#f3d9df,#d9b0ba)] shadow-[0_18px_30px_-16px_rgb(90_40_50/0.5)]">
            <span
              aria-hidden
              className="absolute inset-2 rounded-[6px] border border-[#c9a65d]/70"
            />
            <svg viewBox="0 0 40 16" aria-hidden className="w-10">
              <path
                d="M20 8c-6-8-14-6-16 0 2 6 10 8 16 0zm0 0c6-8 14-6 16 0-2 6-10 8-16 0z"
                fill="#c9a65d"
              />
              <circle cx="20" cy="8" r="2.5" fill="#7a2e3e" />
            </svg>
            <span className="mt-1 text-[0.6875rem] tracking-[0.2em] uppercase">Para siempre</span>
            <span className="mt-1 text-[1rem] font-semibold">
              <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
            </span>
          </div>
          <span
            aria-hidden
            className="absolute bottom-0 left-3 block h-3 w-5 rounded-b-[4px] bg-[#c9a65d]"
          />
          <span
            aria-hidden
            className="absolute right-3 bottom-0 block h-3 w-5 rounded-b-[4px] bg-[#c9a65d]"
          />
          {/* La llave de mariposa: se coge y se gira con el dedo. */}
          <div
            aria-hidden
            onPointerDown={(e) => {
              stop(e);
              if (playing) return;
              drag.current = { a: angleAround(e, e.currentTarget), moved: 0 };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              e.stopPropagation();
              const a = angleAround(e, e.currentTarget);
              let delta = a - d.a;
              if (delta > 180) delta -= 360;
              if (delta < -180) delta += 360;
              d.a = a;
              d.moved += Math.abs(delta);
              advance(spun + Math.abs(delta));
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              // Un toque sin girar da una vuelta entera.
              if (d && d.moved < 6) wind();
            }}
            className={`absolute -right-14 bottom-9 size-20 touch-none ${playing ? "" : "cursor-grab active:cursor-grabbing"}`}
          >
            <span className="absolute top-1/2 left-0 block h-1.5 w-6 -translate-y-1/2 rounded-full bg-[#b8902f]" />
            <svg
              viewBox="-20 -20 40 40"
              className="absolute top-1/2 left-4 size-14 -translate-y-1/2"
              style={{ transform: `rotate(${spun}deg)` }}
            >
              <path
                d="M0 0C-4-6-4-17 0-18 4-17 4-6 0 0zM0 0C-4 6-4 17 0 18 4 17 4 6 0 0z"
                fill="#e8c66a"
                stroke="#8a6418"
                strokeWidth="1.2"
              />
              <circle r="3.5" fill="#b8902f" stroke="#8a6418" strokeWidth="1" />
            </svg>
          </div>
        </div>
        <After reduce={reduce} className="mt-5 text-[0.9375rem]">
          {playing ? `En ${event.city}, a bailar.` : "Gira la llave tres vueltas para que suene."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={wind}
            disabled={playing}
            className="mt-3 rounded-full bg-[#7a2e3e] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {playing ? "Sonando…" : `Dar cuerda (${turns}/3)`}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Farolillo de papel: se enciende y sube ─────────────── */

/** Lo que hay que subir el dedo (en píxeles) para llevar el farolillo hasta donde se suelta. */
const LANTERN_LIFT = 240;

function LanternCover({ event, onOpen, reduce }: ConceptProps) {
  // Se coge el farolillo (al tocarlo prende la mecha), se sube con el dedo y, soltado alto, vuela.
  const [rise, setRise] = useState(0);
  const [lit, setLit] = useState(false);
  const [held, setHeld] = useState(false);
  const drag = useRef<{ y: number; start: number; moved: boolean } | null>(null);
  const up = rise >= 0.98;
  const kindle = () => {
    if (lit) return;
    setLit(true);
    haptic(10);
    playNotes([523], "sine", 0.2);
  };
  const release = (from: number) => {
    kindle();
    playNotes([523, 659, 784], "sine", 0.22);
    haptic([10, 40, 10]);
    if (reduce) return setRise(1);
    animate(from, 1, {
      duration: 2.4 * (1 - from) + 0.4,
      ease: [0.25, 1, 0.5, 1],
      onUpdate: setRise,
    });
  };
  const light = () => {
    if (up || held) return;
    release(Math.max(rise, 0.01));
  };
  const letGo = (from: number) => {
    if (from >= 0.25) return release(from);
    // No ha cogido altura: vuelve a las manos, encendido.
    if (reduce) return setRise(0);
    animate(from, 0, { duration: 0.4, ease: "easeOut", onUpdate: setRise });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#160f2e,#2b1d4a_60%,#4a2c4f)]"
      />
      {/* Otros farolillos, lejos, ya en el cielo. */}
      {[
        [14, 18, 0.5],
        [86, 22, 0.4],
        [64, 30, 0.6],
        [24, 40, 0.35],
        [88, 44, 0.3],
        [40, 8, 0.3],
      ].map(([x, y, sc], k) => (
        <span
          key={k}
          aria-hidden
          className="absolute block h-4 w-3 rounded-[40%_40%_25%_25%] bg-[#ffb35c] shadow-[0_0_14px_4px_rgb(255_170_80/0.55)]"
          style={{ left: `${x}%`, top: `${y}%`, transform: `scale(${sc})` }}
        />
      ))}
      {/* Las colinas y los tejados del pueblo, a contraluz. */}
      <svg
        aria-hidden
        viewBox="0 0 390 120"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[22%] w-full"
      >
        <path d="M0 50q60-30 130-6t140-8 120 10V120H0z" fill="#2a1a38" />
        <path
          d="M0 84h30V70l10-8 10 8v14h22V66h26v18h14V74l12-8 12 8v10h40V70h20v14h16V62l10-6 10 6v22h40V72h24v12h28V74l10-8 10 8v10h24V120H0z"
          fill="#1a1026"
        />
        <g fill="#ffcf5a" opacity="0.8">
          <rect x="80" y="74" width="4" height="4" />
          <rect x="226" y="76" width="4" height="4" />
          <rect x="312" y="78" width="4" height="4" />
        </g>
      </svg>
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#f6ead8]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Un deseo para</p>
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
          data-lantern={up ? "en-el-cielo" : lit ? "subiendo" : "apagado"}
          className="relative mt-2 h-[min(42svh,19rem)] w-full"
        >
          <div
            onPointerDown={(e) => {
              stop(e);
              if (up) return;
              kindle();
              setHeld(true);
              drag.current = { y: e.clientY, start: rise, moved: false };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              e.stopPropagation();
              const dy = d.y - e.clientY;
              if (Math.abs(dy) > 4) d.moved = true;
              setRise(Math.min(0.6, Math.max(0, d.start + dy / LANTERN_LIFT)));
            }}
            onPointerUp={() => {
              const d = drag.current;
              drag.current = null;
              setHeld(false);
              if (!d) return;
              // Un toque sin subirlo lo suelta igual.
              if (!d.moved) return release(Math.max(rise, 0.01));
              letGo(rise);
            }}
            className={`absolute left-1/2 flex touch-none flex-col items-center ${up ? "" : "cursor-grab active:cursor-grabbing"}`}
            style={{
              bottom: `${4 + rise * 34}%`,
              transform: `translateX(-50%) scale(${1 - Math.max(0, rise - 0.6) * 0.5})`,
            }}
          >
            {/* El papel arrugado, con las varillas de bambú que lo sostienen. */}
            <div
              className={`relative flex h-32 w-24 flex-col items-center justify-center overflow-hidden rounded-t-[45%] rounded-b-[18%] px-2 text-[#5a2a10] transition-[background,box-shadow] duration-700 ${lit ? "bg-[radial-gradient(circle_at_50%_78%,#fff1c9,#ffc46e_45%,#f29a3c_95%)] shadow-[0_0_44px_16px_rgb(255_170_80/0.45)]" : "bg-[linear-gradient(90deg,#d9c3a2,#efe0c6_50%,#d9c3a2)]"}`}
            >
              <span
                aria-hidden
                className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0_23px,rgb(90_42_16/0.25)_23px_24px)]"
              />
              <span
                aria-hidden
                className="absolute inset-0 bg-[repeating-linear-gradient(170deg,transparent_0_9px,rgb(255_255_255/0.08)_9px_11px)]"
              />
              <span className="relative text-[0.625rem] tracking-[0.16em] uppercase">
                Pedid un deseo
              </span>
              <span
                className="relative mt-1 text-[0.8125rem] leading-tight font-semibold"
                translate="no"
              >
                {hostsOf(event).first}
                <br />♥<br />
                {hostsOf(event).second}
              </span>
            </div>
            {/* El aro de la boca, el alambre en cruz y la mecha. */}
            <span aria-hidden className="h-1.5 w-[5.5rem] rounded-full bg-[#7a4a2c]" />
            <svg viewBox="0 0 88 22" aria-hidden className="-mt-0.5 w-[5.5rem]">
              <path d="M2 0 44 16 86 0" stroke="#8a7a6a" strokeWidth="1" fill="none" />
              <rect x="39" y="13" width="10" height="7" rx="2" fill="#5a3a20" />
              {lit ? (
                <ellipse cx="44" cy="10" rx="4" ry="7" fill="#ffdd8a">
                  {reduce ? null : (
                    <animate
                      attributeName="ry"
                      values="7;5.5;7"
                      dur="0.6s"
                      repeatCount="indefinite"
                    />
                  )}
                </ellipse>
              ) : null}
            </svg>
          </div>
        </div>
        <After reduce={reduce} className="mt-2 text-[0.9375rem]">
          {up
            ? "Que se cumpla el"
            : lit
              ? "Súbelo con el dedo y suéltalo alto."
              : "Coge el farolillo: se enciende al tocarlo."}
          <span className="block text-[1.0625rem] font-semibold">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>, en {event.city}
          </span>
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={light}
            disabled={up || rise > 0.6}
            className="mt-3 rounded-full bg-[#ffb35c] px-6 py-2.5 text-[0.9375rem] font-medium text-[#2b1407] disabled:opacity-70"
          >
            {up ? "Deseo pedido" : rise > 0.6 ? "Subiendo…" : "Encender el farolillo"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Barco de papel: se suelta y navega hasta el lugar ─────────────── */

function PaperBoatCover({ event, onOpen, reduce }: ConceptProps) {
  const [sail, setSail] = useState(0);
  const sailing = sail > 0;
  const arrived = sail >= 0.98;
  const venue = event.venues.at(-1)?.name ?? event.city;
  const launch = () => {
    if (sailing) return;
    playPaper(0.5);
    const done = () => haptic([10, 30, 10]);
    if (reduce) {
      setSail(1);
      done();
      return;
    }
    animate(0.01, 1, { duration: 2.8, ease: "easeInOut", onUpdate: setSail, onComplete: done });
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(180deg,#f4efe4,#e9e1d0_50%,#b9d3d6_50%,#8fb7bd)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Rumbo a la boda de</p>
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
          <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
        </p>
        <div
          data-boat={arrived ? "en-puerto" : sailing ? "navegando" : "en-la-orilla"}
          onPointerDown={(e) => {
            stop(e);
            launch();
          }}
          className="relative mt-auto mb-2 h-40 w-full cursor-pointer"
        >
          {/* El muelle de destino, con el nombre del lugar. */}
          <div className="absolute top-2 right-0 flex flex-col items-end">
            <span className="rounded-[3px] bg-[#1f3b44] px-2 py-1 text-[0.75rem] font-semibold text-[#f4efe4]">
              {venue}
            </span>
            <span className="mr-3 h-10 w-1.5 bg-[#5b4a3a]" />
          </div>
          <svg
            viewBox="0 0 120 70"
            aria-hidden
            className={`absolute bottom-6 w-28 ${sailing && !arrived && !reduce ? "animate-[boat-bob_1.2s_ease-in-out_infinite]" : ""}`}
            style={{ left: `calc(${sail * 62}% )` }}
          >
            <path d="M8 40h104L94 64H26z" fill="#fbfaf6" stroke="#8a8170" strokeWidth="1.2" />
            <path d="M60 4L60 40H24z" fill="#efe9dc" stroke="#8a8170" strokeWidth="1.2" />
            <path d="M60 4l30 36H60z" fill="#fbfaf6" stroke="#8a8170" strokeWidth="1.2" />
            <path d="M40 40l20-12 20 12" fill="none" stroke="#8a8170" strokeWidth="1" />
          </svg>
          <span
            aria-hidden
            className="absolute inset-x-[-1.5rem] bottom-0 h-8 bg-[repeating-radial-gradient(circle_at_50%_-60%,transparent_0_14px,rgb(255_255_255/0.35)_15px_16px)]"
          />
        </div>
        <After reduce={reduce} className="text-[0.9375rem]">
          {arrived
            ? `Ha llegado a ${event.city}. Te esperamos en el muelle.`
            : "Suelta el barco y mira dónde atraca."}
        </After>
        <div className="flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={launch}
            disabled={sailing}
            className="mt-3 rounded-full bg-[#1f3b44] px-6 py-2.5 text-[0.9375rem] font-medium text-[#f4efe4] disabled:opacity-70"
          >
            {arrived ? "En puerto" : sailing ? "Navegando…" : "Soltar el barco"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const TWELFTH_NEW_COVERS = {
  musica: MusicBoxCover,
  farolillo: LanternCover,
  barco: PaperBoatCover,
};
