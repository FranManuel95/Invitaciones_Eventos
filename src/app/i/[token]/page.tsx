import { hostNames } from "@/lib/event-kind";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationExperience } from "@/features/invitation/experience";
import { getInvitation } from "@/lib/data/repository";
import { applyTemplate, TEMPLATE_IDS, type TemplateId } from "@/lib/theme";
import { parseTheme } from "@/lib/theme/schema";
import { kindDemo } from "@/data/demo/kind-events";
import { demoVariant } from "@/data/demo/variants";
import { forRecording } from "@/lib/recording";
import { getForecast } from "@/lib/forecast";

// Las invitaciones reales viven en la base de datos (y su respuesta puede cambiar), así que se
// pintan en cada petición. Los tokens desconocidos devuelven 404.
export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/i/[token]">): Promise<Metadata> {
  const { token } = await props.params;
  const invitation = await getInvitation(token);
  if (!invitation) return {};
  const { couple } = invitation.event;
  return {
    title: hostNames(couple),
    description: `Invitación para ${invitation.group.displayName}`,
  };
}

export default async function InvitationPage(props: PageProps<"/i/[token]">) {
  const { token } = await props.params;
  const invitation = await getInvitation(token);
  if (!invitation) notFound();
  // En la demostración se pueden probar los temas desde la URL: ?plantilla=costa, o pieza a
  // pieza con ?estilo=noche&sobre=kraft…
  const query = await props.searchParams;
  const pick = (key: string) => (typeof query[key] === "string" ? query[key] : undefined);
  const template = pick("plantilla");
  const base =
    template && (TEMPLATE_IDS as readonly string[]).includes(template)
      ? applyTemplate(invitation.theme, template as TemplateId)
      : invitation.theme;
  // En la demo, ?regalos=1 enciende la sección «Regalo», que las plantillas traen oculta.
  const withGifts =
    pick("regalos") === "1" ? { hidden: base.hidden.filter((id) => id !== "regalo") } : {};
  const theme = invitation.group.persisted
    ? invitation.theme
    : parseTheme({
        ...base,
        ...withGifts,
        ...Object.fromEntries(
          Object.entries({
            style: pick("estilo"),
            envelope: pick("sobre"),
            wax: pick("lacre"),
            calendar: pick("calendario"),
            opening: pick("apertura"),
            film: pick("pelicula"),
            cover: pick("portada"),
            coverEffect: pick("efecto"),
          }).filter(([, v]) => v !== undefined),
        ),
      });
  // En la demo también se puede ver la fase de «save the date»: ?fase=save-the-date.
  const phase = invitation.group.persisted
    ? invitation.phase
    : pick("fase") === "save-the-date"
      ? "save_the_date"
      : invitation.phase;
  // Algunas plantillas de la demo traen su propia boda ficticia (otra pareja, otro sitio).
  // y con ?tipo=bautizo (cumpleanos, comunion, quince, aniversario) la demo es de ese tipo.
  const variant = invitation.group.persisted
    ? null
    : (kindDemo(pick("tipo")) ?? demoVariant(template));
  const recording = !invitation.group.persisted && pick("grabar") === "1";
  // Cuando faltan dos semanas, la previsión real del día sustituye al tiempo habitual. La demo va
  // sin red: con ?prevision=1 enseña una previsión de ejemplo.
  const forecast = invitation.group.persisted
    ? await getForecast(invitation.event)
    : pick("prevision") === "1"
      ? { max: 24, min: 13, rainChance: 10 }
      : null;
  const shownEvent = { ...(variant?.event ?? invitation.event), forecast };
  return (
    <InvitationExperience
      event={recording ? forRecording(shownEvent) : shownEvent}
      group={invitation.group}
      initialResponse={invitation.response}
      theme={theme}
      phase={phase}
      recording={recording}
      albumToken={invitation.albumToken}
      gifts={invitation.gifts}
      guestbook={variant?.guestbook ?? invitation.guestbook}
    />
  );
}
