import "server-only";
import { headers } from "next/headers";

/**
 * Quién hace la petición, para el identificador diario de visitante (se calcula en la base de
 * datos con una sal secreta; la IP no se guarda). En Vercel, la IP real va en x-forwarded-for.
 */
export async function requestOrigin() {
  const list = await headers();
  const forwarded = list.get("x-forwarded-for")?.split(",")[0]?.trim();
  return {
    ip: forwarded || list.get("x-real-ip") || null,
    agent: list.get("user-agent") ?? "",
    country: list.get("x-vercel-ip-country") || null,
  };
}
