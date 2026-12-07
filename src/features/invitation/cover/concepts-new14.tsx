"use client";

import { animate } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import type { WeddingEvent } from "@/lib/domain/types";
import { hostNames, hostsOf } from "@/lib/event-kind";
import { formatLongDate, formatNumericDate, isoDay } from "@/lib/format";
import { haptic, playNotes, playPaper } from "../effects/sound";
import { After, FRAUNCES, OpenHint, PLAYFAIR, SANS, type ConceptProps } from "./concept-kit";

/*
 * Portadas de concepto de la decimoquinta tanda (ronda 38): el estuche de los anillos con la fecha
 * grabada, un carné de baile de los de antes y una cápsula del tiempo que se desentierra.
 */

const names = (event: WeddingEvent, joiner = " y ") => hostNames(hostsOf(event), joiner);
const stop = (e: PointerEvent) => e.stopPropagation();

/* ─────────────── Anillos: el estuche se abre y la fecha va grabada ─────────────── */

function RingsCover({ event, onOpen, reduce }: ConceptProps) {
  const [open, setOpen] = useState(false);
  const hosts = hostsOf(event);
  const initials = `${hosts.first.charAt(0)}${hosts.second ? ` & ${hosts.second.charAt(0)}` : ""}`;
  const click = () => {
    if (open) return;
    setOpen(true);
    haptic(18);
    playNotes([1319, 1568], "sine", 0.1);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,#3a2433,#1a0f18_75%)]"
      />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#f6e9d8]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Dos anillos para</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] italic outline-none"
          style={{ fontFamily: PLAYFAIR }}
        >
          {names(event)}
        </h1>
        {/* El estuche de terciopelo: la tapa gira hacia atrás y deja ver los anillos. */}
        <div
          data-anillos={open ? "abierto" : "cerrado"}
          onPointerDown={(e) => {
            stop(e);
            click();
          }}
          className="relative mt-10 h-52 w-60 cursor-pointer [perspective:800px]"
        >
          <div
            className="absolute inset-x-0 bottom-24 h-28 origin-bottom rounded-t-[40px] bg-[linear-gradient(180deg,#7a2440,#4e1428)] shadow-[inset_0_-6px_12px_rgb(0_0_0/0.35)] transition-transform duration-700"
            style={{
              transform: open ? "rotateX(-70deg)" : "rotateX(-92deg)",
              transitionDuration: reduce ? "0ms" : undefined,
            }}
          >
            <span className="absolute inset-3 rounded-t-[32px] bg-[linear-gradient(180deg,#f3ece4,#d9cfc4)]" />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-24 items-start justify-center gap-3 rounded-b-[14px] bg-[linear-gradient(180deg,#6e1f38,#3d0f1f)] pt-3 shadow-[0_18px_30px_-16px_rgb(0_0_0/0.7)]">
            {open
              ? ["oro", "oro blanco"].map((metal) => (
                  <span
                    key={metal}
                    aria-hidden
                    className={`block size-14 rounded-full border-[7px] shadow-[0_2px_6px_rgb(0_0_0/0.4)] ${metal === "oro" ? "border-[#d8b25e]" : "border-[#d9dde2]"}`}
                  />
                ))
              : null}
          </div>
        </div>
        <After reduce={reduce} className="mt-5 text-[0.9375rem]">
          {open ? (
            <>
              Grabado por dentro: <span translate="no">{initials}</span>
              <span className="block text-[1.0625rem] font-semibold">
                <time dateTime={isoDay(event.date)}>{formatNumericDate(event.date)}</time> ·{" "}
                {event.city}
              </span>
            </>
          ) : (
            <>
              Ábrelo para leer lo que llevan grabado.
              <span className="block text-[1.0625rem] font-semibold">
                <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
              </span>
            </>
          )}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={click}
            disabled={open}
            className="mt-3 rounded-full bg-[#d8b25e] px-6 py-2.5 text-[0.9375rem] font-medium text-[#2a1020] disabled:opacity-70"
          >
            {open ? "Estuche abierto" : "Abrir el estuche"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Carné de baile: se apunta tu nombre en el primer baile libre ─────────────── */

function DanceCardCover({ event, guestName, onOpen, reduce }: ConceptProps) {
  // En la línea libre se firma con el dedo: al dejar bastante tinta, queda vuestro nombre escrito.
  const [signed, setSigned] = useState(false);
  const [ink, setInk] = useState<{ x: number; y: number }[][]>([]);
  const inked = useRef(0);
  const pen = useRef<{ r: DOMRect; last: { x: number; y: number } } | null>(null);
  const hosts = hostsOf(event);
  const party = event.program.find((p) => p.icon === "party");
  const dances = [
    { dance: "Vals", partner: hosts.first },
    { dance: "Pasodoble", partner: hosts.second ?? hosts.first },
    { dance: "Rumba", partner: signed ? (guestName ?? "Tú") : "" },
    { dance: "Hasta el final", partner: "Todos" },
  ];
  const sign = () => {
    if (signed) return;
    setSigned(true);
    playPaper(0.25);
    haptic(10);
  };

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(160deg,#f4ecf2,#e2d4e2)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2e1d33]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Carné de baile de la boda de</p>
        <h1
          id="cover-title"
          tabIndex={-1}
          translate="no"
          className="mt-1 text-[clamp(2.1rem,9.4vw,2.8rem)] leading-[1.02] outline-none"
          style={{ fontFamily: FRAUNCES }}
        >
          {names(event)}
        </h1>
        {/* La tarjetita con su cordón y su lápiz. */}
        <div
          data-baile={signed ? "apuntado" : "libre"}
          className="relative mt-6 w-[min(16rem,72vw)] rounded-[6px] border-2 border-[#8a6a9a] bg-[#fffaf4] px-4 pt-6 pb-4 text-left shadow-[0_18px_30px_-18px_rgb(60_30_70/0.5)]"
        >
          <span
            aria-hidden
            className="absolute -top-6 left-1/2 h-8 w-0.5 -translate-x-1/2 bg-[#8a6a9a]"
          />
          <span
            aria-hidden
            className="absolute -top-7 left-1/2 size-3 -translate-x-1/2 rounded-full bg-[#c9a65d]"
          />
          {/* El lapicito que cuelga del cordón, para apuntarse. */}
          <svg
            aria-hidden
            viewBox="0 0 30 90"
            className="absolute top-4 -right-8 w-6 rotate-[14deg]"
          >
            <path d="M15 0c-6 10 6 16 0 26" stroke="#8a6a9a" strokeWidth="1.2" fill="none" />
            <rect x="10" y="26" width="10" height="46" rx="1.5" fill="#c9a65d" />
            <rect x="10" y="26" width="10" height="6" fill="#8e2a36" />
            <path d="M10 72h10l-5 14z" fill="#efe0c6" />
            <path d="M13.5 82h3L15 86z" fill="#2e1d33" />
          </svg>
          <p className="text-center text-[0.6875rem] tracking-[0.18em] uppercase">
            <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
          </p>
          <p className="text-center text-[0.75rem]">
            {party ? `${party.place}, desde las ${party.time}` : event.city}
          </p>
          <ol className="mt-3 divide-y divide-dashed divide-[#cdb8d4]">
            {dances.map(({ dance, partner }, i) => (
              <li key={dance} className="flex items-baseline justify-between gap-3 py-1.5">
                <span className="text-[0.8125rem] font-semibold">
                  {i + 1}. {dance}
                </span>
                <span
                  className={`relative min-w-[6rem] border-b border-[#8a6a9a] text-right text-[0.9375rem] italic ${i === 2 && !signed ? "h-7 min-w-[7.5rem] cursor-crosshair touch-none bg-[#f3e9f6]" : ""}`}
                  style={{ fontFamily: PLAYFAIR }}
                  translate="no"
                  {...(i === 2 && !signed
                    ? {
                        "data-firma": "",
                        onPointerDown: (e: PointerEvent<HTMLSpanElement>) => {
                          stop(e);
                          const r = e.currentTarget.getBoundingClientRect();
                          const p = { x: e.clientX - r.left, y: e.clientY - r.top };
                          pen.current = { r, last: p };
                          setInk((strokes) => [...strokes, [p]]);
                          e.currentTarget.setPointerCapture(e.pointerId);
                        },
                        onPointerMove: (e: PointerEvent<HTMLSpanElement>) => {
                          const d = pen.current;
                          if (!d) return;
                          e.stopPropagation();
                          const p = { x: e.clientX - d.r.left, y: e.clientY - d.r.top };
                          inked.current += Math.hypot(p.x - d.last.x, p.y - d.last.y);
                          d.last = p;
                          setInk((strokes) => [
                            ...strokes.slice(0, -1),
                            [...(strokes.at(-1) ?? []), p],
                          ]);
                          if (inked.current > 140) sign();
                        },
                        onPointerUp: () => {
                          pen.current = null;
                          // Un toque sin escribir apunta igual.
                          if (inked.current < 6) sign();
                        },
                      }
                    : {})}
                >
                  {i === 2 && !signed ? (
                    <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
                      {ink.map((stroke, k) => (
                        <polyline
                          key={k}
                          points={stroke.map((p) => `${p.x},${p.y}`).join(" ")}
                          fill="none"
                          stroke="#5a3a6a"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      ))}
                    </svg>
                  ) : null}
                  {partner}
                </span>
              </li>
            ))}
          </ol>
        </div>
        <After reduce={reduce} className="mt-5 text-[0.9375rem]">
          {signed ? "Apuntado. La rumba es tuya." : "Queda la rumba libre: firma en su línea."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={sign}
            disabled={signed}
            className="mt-3 rounded-full bg-[#5a3a6a] px-6 py-2.5 text-[0.9375rem] font-medium text-white disabled:opacity-70"
          >
            {signed ? "Baile reservado" : "Apuntarme al baile"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Cápsula del tiempo: se desentierra y dentro está la fecha ─────────────── */

/** Cuánto hay que frotar la tierra con el dedo (en píxeles) para llegar a la cápsula. */
const DIG_NEEDED = 900;
/** Dónde está la superficie y entre qué alturas está enterrada la lata (en % del hueco). */
const GROUND = 26;
const CAN_TOP = 58;
const CAN_BOTTOM = 92;

function TimeCapsuleCover({ event, onOpen, reduce }: ConceptProps) {
  // Se cava frotando la tierra: el hoyo baja hasta la lata y, al destaparla, la lata sube sola.
  const [dig, setDig] = useState(0);
  const [lift, setLift] = useState(0);
  const drag = useRef<{ x: number; y: number; moved: number } | null>(null);
  const found = lift >= 0.98;
  const digging = dig > 0;
  const raise = () => {
    playNotes([523, 659, 784, 1047], "triangle", 0.12);
    haptic([10, 30, 10]);
    if (reduce) return setLift(1);
    animate(0, 1, { duration: 1, ease: [0.22, 1, 0.36, 1], onUpdate: setLift });
  };
  const deepen = (next: number) => {
    if (dig >= 1) return;
    setDig(Math.min(1, next));
    if (next >= 1) raise();
  };
  const unearth = () => {
    if (digging) return;
    playPaper(0.4);
    if (reduce) {
      setDig(1);
      raise();
      return;
    }
    animate(0.01, 1, {
      duration: 1.4,
      ease: "easeInOut",
      onUpdate: setDig,
      onComplete: raise,
    });
  };
  const year = new Date(event.date).getFullYear();
  const holeBottom = GROUND + dig * (CAN_BOTTOM - GROUND);
  // La parte de la lata que todavía tapa la tierra, en % de su altura.
  const buried = Math.max(
    0,
    Math.min(100, ((CAN_BOTTOM - holeBottom) / (CAN_BOTTOM - CAN_TOP)) * 100),
  );

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ fontFamily: SANS }}>
      <div aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,#e9f0e4,#cfd9c2)]" />
      <div className="relative mx-auto flex h-full w-full max-w-[24rem] flex-col items-center px-6 pt-[max(4.5rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] text-center text-[#2a2418]">
        <p className="text-[0.75rem] tracking-[0.22em] uppercase">Cápsula del tiempo de</p>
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
          Para abrir el <time dateTime={isoDay(event.date)}>{formatLongDate(event.date)}</time>
        </p>
        {/* El jardín en corte: hierba, capas de tierra con piedras y raíces, y la lata enterrada. */}
        <div
          data-capsula={found ? "desenterrada" : digging ? "cavando" : "enterrada"}
          onPointerDown={(e) => {
            stop(e);
            if (dig >= 1) return;
            drag.current = { x: e.clientX, y: e.clientY, moved: 0 };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            e.stopPropagation();
            const step = Math.hypot(e.clientX - d.x, e.clientY - d.y);
            d.x = e.clientX;
            d.y = e.clientY;
            d.moved += step;
            deepen(dig + step / DIG_NEEDED);
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            // Un toque sin cavar la desentierra de una vez.
            if (d && d.moved < 6) unearth();
          }}
          className="relative -mx-6 mt-4 h-72 w-[calc(100%+3rem)] cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        >
          <svg
            aria-hidden
            viewBox="0 0 390 288"
            preserveAspectRatio="none"
            className="absolute inset-0 size-full"
          >
            <rect y={(GROUND / 100) * 288} width="390" height="288" fill="#8a6a4a" />
            <rect y={0.5 * 288} width="390" height="288" fill="#6e5236" />
            <rect y={0.8 * 288} width="390" height="288" fill="#5a4129" />
            {[
              [40, 110, 6],
              [320, 140, 8],
              [90, 200, 5],
              [280, 230, 7],
              [350, 260, 5],
              [30, 250, 6],
            ].map(([cx, cy, r = 5], k) => (
              <ellipse key={k} cx={cx} cy={cy} rx={r} ry={r * 0.7} fill="#a8927a" />
            ))}
            <path
              d="M60 76c4 20-6 30 2 48M64 100c-10 8-16 8-22 16M330 76c-6 26 8 36 0 56M332 104c10 6 14 12 18 20"
              stroke="#c9b08a"
              strokeWidth="1.5"
              fill="none"
            />
            {/* La hierba y unas flores sobre la superficie. */}
            <path d={`M0 ${(GROUND / 100) * 288}h390v-6H0z`} fill="#6a8a4a" />
            {[30, 70, 300, 350].map((x) => (
              <g key={x}>
                <path d={`M${x} 75v-16`} stroke="#4f6b2f" strokeWidth="2" />
                <circle cx={x} cy="57" r="5" fill={x % 20 ? "#f2b8c6" : "#ffd97a"} />
              </g>
            ))}
          </svg>
          {/* El hoyo, que baja según se cava. */}
          <span
            aria-hidden
            className="absolute left-1/2 block w-40 -translate-x-1/2 rounded-b-[40%] bg-[linear-gradient(180deg,#3a2a1a,#2a1d10)]"
            style={{ top: `${GROUND - 2}%`, height: `${holeBottom - GROUND + 2}%` }}
          />
          {/* La lata: se ve solo lo que ya está destapado; al llegar al fondo, sube. */}
          <div
            className="absolute left-1/2 flex w-28 -translate-x-1/2 flex-col items-center justify-center rounded-[10px] border-2 border-[#5d6b70] bg-[linear-gradient(90deg,#9aa8ad,#d6dee0_45%,#8d9ba0)] text-[#1e2a2e] shadow-[0_12px_20px_-10px_rgb(0_0_0/0.5)]"
            style={{
              top: `${CAN_TOP - lift * (CAN_TOP - GROUND + 22)}%`,
              height: `${CAN_BOTTOM - CAN_TOP}%`,
              clipPath: lift > 0 ? "none" : `inset(0 0 ${buried}% 0)`,
              visibility: buried >= 100 ? "hidden" : "visible",
            }}
          >
            <span className="absolute inset-x-0 top-0 h-4 rounded-t-[8px] bg-[#5d6b70]" />
            <span className="rounded-[2px] bg-[#fbf7ee] px-2 py-1 text-[0.6875rem] leading-tight font-semibold">
              NO ABRIR
              <br />
              HASTA {year}
            </span>
          </div>
          {/* La pala clavada a un lado; se mueve al cavar. */}
          <svg
            aria-hidden
            viewBox="0 0 30 120"
            className="absolute top-[4%] right-[14%] w-6 origin-bottom"
            style={{ transform: `rotate(${12 + Math.sin(dig * 40) * 6}deg)` }}
          >
            <rect x="13" y="0" width="4" height="70" rx="2" fill="#8a6418" />
            <rect x="7" y="0" width="16" height="6" rx="3" fill="#5a3a20" />
            <path d="M5 70h20v30q-10 14-20 0z" fill="#9aa8ad" stroke="#5d6b70" />
          </svg>
        </div>
        <After reduce={reduce} className="mt-3 text-[0.9375rem]">
          {found
            ? `Ya se puede abrir: nos vemos en ${event.city}.`
            : "Frota la tierra con el dedo para cavar."}
        </After>
        <div className="mt-auto flex w-full flex-col items-center">
          <button
            type="button"
            onPointerDown={stop}
            onClick={unearth}
            disabled={digging}
            className="mt-3 rounded-full bg-[#5e452e] px-6 py-2.5 text-[0.9375rem] font-medium text-[#fbf3e6] disabled:opacity-70"
          >
            {found ? "Desenterrada" : digging ? "Cavando…" : "Desenterrar la cápsula"}
          </button>
          <OpenHint onOpen={onOpen} />
        </div>
      </div>
    </div>
  );
}

export const FOURTEENTH_NEW_COVERS = {
  anillos: RingsCover,
  baile: DanceCardCover,
  capsula: TimeCapsuleCover,
};
