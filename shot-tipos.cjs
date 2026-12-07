// Capturas de cada plantilla con el ejemplo de cada tipo: public/venta/tipos/<tipo>/<plantilla>.webp
const { chromium } = require("playwright");
const sharp = require("sharp");
const fs = require("fs");
const base = "http://localhost:3123";
const ids = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const kinds = process.argv[3].split(",");
(async () => {
  const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  for (const kind of kinds) {
    fs.mkdirSync(`public/venta/tipos/${kind}`, { recursive: true });
    for (const id of ids) {
      await p.goto(`${base}/i/familia-garcia?tipo=${kind}&plantilla=${id}`);
      await p.getByRole("button", { name: /toca para abrir/i }).waitFor({ timeout: 20000 }).catch(() => {});
      await p.waitForTimeout(2200);
      const png = await p.screenshot();
      await sharp(png).resize({ width: 480 }).webp({ quality: 72 }).toFile(`public/venta/tipos/${kind}/${id}.webp`);
    }
    console.log("hecho", kind);
  }
  await b.close();
})().catch((e) => { console.error(String(e).slice(0, 600)); process.exit(1); });
