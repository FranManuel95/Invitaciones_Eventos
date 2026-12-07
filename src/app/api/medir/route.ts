import { isBot, TrackPayload } from "@/lib/marketing/tracking";
import { requestOrigin } from "@/lib/marketing/request";
import { createAnonClient } from "@/lib/supabase/server";

/*
 * Recibe las visitas y los clics de la página de venta (ver features/sales/tracker.tsx) y los
 * apunta con las funciones track_visit y track_event. Siempre responde «sin contenido»: la medición
 * nunca debe molestar a quien navega, ni siquiera si falla.
 */
export async function POST(request: Request) {
  const done = new Response(null, { status: 204 });
  const { ip, agent, country } = await requestOrigin();
  if (isBot(agent)) return done;
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return done;
  }
  const parsed = TrackPayload.safeParse(body);
  const supabase = createAnonClient();
  if (!parsed.success || !supabase) return done;
  const data = parsed.data;
  const { error } =
    data.type === "visita"
      ? await supabase.rpc("track_visit", {
          p_ip: ip,
          p_agent: agent,
          p_path: data.path,
          p_source: data.source ?? null,
          p_medium: data.medium ?? null,
          p_campaign: data.campaign ?? null,
          p_content: data.content ?? null,
          p_term: data.term ?? null,
          p_referrer: data.referrer ?? null,
          p_device: data.device ?? null,
          p_country: country,
        })
      : await supabase.rpc("track_event", {
          p_ip: ip,
          p_agent: agent,
          p_name: data.name,
          p_path: data.path,
          p_detail: data.detail ?? null,
        });
  if (error) console.warn(`medición: ${error.message}`);
  return done;
}
