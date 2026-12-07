import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/*
 * Invitaciones que no son bodas: cada tipo tiene su evento de ejemplo (`?tipo=`) y ni la portada
 * ni el interior hablan de boda. El aniversario sí puede (cuenta la boda de entonces).
 */
const KINDS = [
  { tipo: "cumpleanos", name: "Lucía", verb: /celebra su cumpleaños/ },
  { tipo: "comunion", name: "Pablo", verb: /hace su primera comunión/ },
  { tipo: "bautizo", name: "Martín", verb: /se bautiza/ },
  { tipo: "quince", name: "Valeria", verb: /celebra sus XV años/ },
] as const;

const WEDDING = /\b(boda|novios?|casamos|se casan|pareja)\b/i;

test.describe("invitaciones de otros tipos", () => {
  for (const { tipo, name, verb } of KINDS) {
    test(`${tipo}: portada e interior sin hablar de boda`, async ({ page }) => {
      await page.goto(`/i/familia-garcia?tipo=${tipo}`);
      await expect(page.getByRole("heading", { level: 1, name })).toBeAttached();
      await expect(page.getByText(verb).first()).toBeAttached();
      await page.getByRole("button", { name: "Saltar intro" }).click();
      await expect(page.locator("#confirmar")).toBeAttached();
      expect(await page.locator("body").innerText()).not.toMatch(WEDDING);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(
        violations.filter((v) => ["serious", "critical"].includes(v.impact ?? "")).map((v) => v.id),
      ).toEqual([]);
    });
  }

  test("las veinte plantillas de concepto adaptan sus textos al tipo", async ({ page }) => {
    test.setTimeout(120_000);
    for (const plantilla of [
      "gaceta",
      "embarque",
      "premio",
      "telegrama",
      "postal",
      "vinilo",
      "pasaporte",
      "carta",
      "mapa",
      "constelacion",
      "comic",
      "cosecha",
      "tarot",
      "arcade",
      "semillas",
      "instantanea",
      "abanico",
      "cerillas",
      "galleta",
      "casete",
    ]) {
      await page.goto(`/i/familia-garcia?tipo=bautizo&plantilla=${plantilla}`);
      const stage = page.locator(`[data-cover='${plantilla}']`);
      await expect(stage, plantilla).toBeAttached();
      expect(await stage.innerText(), plantilla).not.toMatch(WEDDING);
    }
  });
});
