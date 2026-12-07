import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page, type Request } from "@playwright/test";

/** Lo que la página manda a /api/medir mientras ocurre `action`. */
async function tracked(page: Page, action: () => Promise<unknown>) {
  const sent: Record<string, unknown>[] = [];
  const listener = (request: Request) => {
    if (request.url().endsWith("/api/medir") && request.method() === "POST")
      sent.push(JSON.parse(request.postData() ?? "{}") as Record<string, unknown>);
  };
  page.on("request", listener);
  await action();
  await page.waitForTimeout(600);
  page.off("request", listener);
  return sent;
}

test.describe("medición de campañas", () => {
  // Lo que se manda con sendBeacon no se puede leer en las pruebas: se fuerza el envío con fetch.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "sendBeacon", { value: undefined });
    });
  });

  test("anota la visita con el canal del enlace y limpia la dirección", async ({ page }) => {
    const sent = await tracked(page, () =>
      page.goto("/?utm_source=instagram&utm_medium=historia&utm_campaign=navidad#precio"),
    );
    expect(sent).toContainEqual(
      expect.objectContaining({
        type: "visita",
        path: "/",
        source: "instagram",
        medium: "historia",
        campaign: "navidad",
      }),
    );
    // Las etiquetas se quitan de la dirección (si alguien la comparte, no cuenta como la campaña).
    await expect(page).toHaveURL(/\/#precio$/);
  });

  test("anota los clics que importan", async ({ page }) => {
    await page.goto("/");
    const sent = await tracked(page, () => page.locator('a[href="#pedir"]').first().click());
    expect(sent).toContainEqual(expect.objectContaining({ type: "evento", name: "pedir" }));
  });

  test("quien abre la web con «?no-medir» deja de contar en ese navegador", async ({ page }) => {
    await page.goto("/?no-medir");
    // Queda apuntado en este navegador en cuanto carga la página.
    await expect.poll(() => page.evaluate(() => localStorage.getItem("efele-sin-medir"))).toBe("1");
    const sent = await tracked(page, async () => {
      await page.goto("/ejemplos");
      await page.locator('a[href^="/i/"]').first().click();
    });
    expect(sent).toEqual([]);
  });

  test("el informe enseña los canales y genera enlaces etiquetados", async ({ page }) => {
    await page.goto("/campanas");
    await expect(page.getByRole("heading", { level: 1, name: "Campañas" })).toBeVisible();
    await expect(page.getByText(/datos de ejemplo/)).toBeVisible();
    await expect(page.getByRole("cell", { name: "Instagram, anuncio", exact: true })).toBeVisible();

    await page.getByLabel("Dónde lo publicas").selectOption("qr");
    await page.getByLabel("Campaña (opcional)").fill("Feria Bodas 2027");
    await expect(page.getByLabel("Enlace etiquetado")).toHaveText(
      /\?utm_source=qr&utm_medium=impreso&utm_campaign=feria-bodas-2027$/,
    );

    // Con el gasto apuntado, sale lo que cuesta cada solicitud.
    const spend = page.getByLabel(/Gasto en Instagram, anuncio/);
    await spend.fill("60");
    await spend.blur();
    await expect(page.getByRole("row", { name: /Instagram, anuncio/ })).toContainText("10,00 €");

    const { violations } = await new AxeBuilder({ page }).analyze();
    const serious = violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""));
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
  });

  test("la política de privacidad explica la medición", async ({ page }) => {
    await page.goto("/privacidad");
    await expect(
      page.getByRole("heading", { name: "Medición de visitas a esta web" }),
    ).toBeVisible();
  });
});
