import type { Viewport } from "next";
import { KindLanding, kindMetadata } from "@/features/sales/kind-landing";
import "../venta.css";

export const viewport: Viewport = { themeColor: "#1b2033" };
export const generateMetadata = () => kindMetadata("bautizo");

export default function Page() {
  return <KindLanding kind="bautizo" />;
}
