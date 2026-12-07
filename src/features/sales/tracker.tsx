"use client";

import { useEffect } from "react";
import {
  deviceOf,
  eventForLink,
  readAttribution,
  type TrackPayload,
} from "@/lib/marketing/tracking";

/*
 * Medición de la página de venta: anota la visita (con el enlace etiquetado o la web por la que
 * llegó) y los clics que importan, sin cookies ni nada guardado en el navegador del visitante. Los
 * clics se reconocen por adónde llevan o por su atributo data-track (lib/marketing/tracking).
 *
 * No mide a quien pide no ser seguido (Global Privacy Control) ni a quien abre la web una vez con
 * «?no-medir» (por ejemplo, vosotros desde vuestro móvil: queda apuntado en ese navegador; con
 * «?medir» se vuelve a medir).
 */

const OPT_OUT = "efele-sin-medir";

function skip() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has("no-medir")) localStorage.setItem(OPT_OUT, "1");
    if (params.has("medir")) localStorage.removeItem(OPT_OUT);
    if (localStorage.getItem(OPT_OUT)) return true;
  } catch {
    // Sin almacenamiento (modo privado estricto): se mide igual.
  }
  return Boolean((navigator as { globalPrivacyControl?: boolean }).globalPrivacyControl);
}

function send(payload: TrackPayload) {
  const body = JSON.stringify(payload);
  const sent = navigator.sendBeacon?.("/api/medir", new Blob([body], { type: "application/json" }));
  if (!sent) void fetch("/api/medir", { method: "POST", body, keepalive: true }).catch(() => {});
}

/** Anota un clic o un paso que importa (por ejemplo, la solicitud enviada). */
export function track(name: string, detail?: string) {
  if (typeof window === "undefined" || skip()) return;
  send({ type: "evento", name, detail, path: window.location.pathname });
}

const UTM = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "ref"];

export function Tracker() {
  useEffect(() => {
    if (skip()) return;
    const where = readAttribution(
      window.location.href,
      document.referrer,
      window.location.hostname,
    );
    send({
      type: "visita",
      path: window.location.pathname,
      ...where,
      device: deviceOf(navigator.userAgent, window.innerWidth),
    });
    // Ya anotada: se quitan las etiquetas de la dirección para que, si alguien la comparte, no
    // cuente como la misma campaña.
    const url = new URL(window.location.href);
    if (UTM.some((key) => url.searchParams.has(key))) {
      UTM.forEach((key) => url.searchParams.delete(key));
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }

    const onClick = (event: MouseEvent) => {
      const target = (event.target as Element | null)?.closest<HTMLElement>("a, [data-track]");
      if (!target) return;
      const found = eventForLink(target.getAttribute("href") ?? "", target.dataset.track ?? null);
      if (found) send({ type: "evento", path: window.location.pathname, ...found });
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
  return null;
}
