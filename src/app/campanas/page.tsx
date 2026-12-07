import type { Metadata, Viewport } from "next";
import { notFound, redirect } from "next/navigation";
import { demoReport, periodOf, rangeOf, type Report } from "@/lib/marketing/report";
import { siteUrl } from "@/lib/site";
import { createSessionClient } from "@/lib/supabase/server";
import { ReportView } from "./report-view";

export const metadata: Metadata = {
  title: "Campañas",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#1b2033" };

/**
 * Informe de campañas: de dónde llegan las visitas a la venta, qué hacen y qué solicitudes trae
 * cada canal, más el generador de enlaces etiquetados. Solo para las cuentas de site_admins; sin
 * base de datos (demostración), con datos inventados.
 */
export default async function CampaignsPage(props: PageProps<"/campanas">) {
  const params = await props.searchParams;
  const days = periodOf(params.dias);
  const { since, until } = rangeOf(days);
  const base = siteUrl() ?? "https://invitaciones.efeleeventos.com";

  const supabase = await createSessionClient();
  if (!supabase) {
    return <ReportView report={demoReport(days)} days={days} base={base} demo />;
  }
  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) redirect("/entrar?siguiente=/campanas");
  const { data: admin } = await supabase.rpc("is_site_admin");
  if (admin !== true) notFound();
  const { data, error } = await supabase.rpc("marketing_report", {
    p_since: since,
    p_until: until,
  });
  if (error) throw new Error(`No se pudo leer el informe: ${error.message}`);
  return <ReportView report={data as Report} days={days} base={base} />;
}
