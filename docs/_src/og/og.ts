import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const chrome = process.env.CHROME_PATH;
if (!chrome) throw Error("Set CHROME_PATH to a Chrome or Chromium executable.");

const here = import.meta.dir;
const docs = path.resolve(here, "../..");
const site = path.resolve(here, "../site");
const data = JSON.parse(readFileSync(path.join(site, "data.json"), "utf8"));
const asset = (p: string) => pathToFileURL(path.join(docs, p)).href;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const W = 1200, H = 630;
const work = mkdtempSync(path.join(tmpdir(), "tas-og-"));
const browser = await chromium.launch({ executablePath: chrome, headless: true, args: ["--force-color-profile=srgb", "--allow-file-access-from-files"] });
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, colorScheme: "light" });

for (const code of data.languages as string[]) {
  const t = JSON.parse(readFileSync(path.join(site, "strings", `${code}.json`), "utf8"));
  const knots = t.replay.knots as string[];
  const html = `<!doctype html><html lang="${t.lang}" class="js"><head><meta charset="utf-8">
<link rel="stylesheet" href="${asset("assets/css/site.css")}">
<style>
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
  body { min-height: 0; }
  .og { position: relative; width: ${W}px; height: ${H}px; padding: 56px 64px; box-sizing: border-box; }
  .og__logo { height: 52px; width: auto; }
  .og__title { position: absolute; left: 64px; top: 150px; width: 760px; font-weight: 800; line-height: 1.16; letter-spacing: -0.015em; text-wrap: balance; }
  .og__title span { display: block; }
  .og__title.is-oneline { width: max-content; }
  .og__title.is-oneline span { white-space: nowrap; }
  :lang(ja) .og__title { word-break: auto-phrase; }
  :lang(ko) .og__title { word-break: keep-all; }
  .og__title .accent { width: max-content; max-width: 100%; margin: 0 -0.1em; padding: 0 0.1em; border-radius: 0.1em; background: var(--mark); }
  .og__cat { position: absolute; right: 60px; top: 150px; width: 290px; height: auto; }
  .og__line { position: absolute; inset: 0; width: ${W}px; height: ${H}px; }
  .og__line path { fill: none; stroke: var(--nude); stroke-width: 4; stroke-linecap: round; }
  .og__knot { position: absolute; width: 18px; height: 18px; margin: -9px 0 0 -9px; border: 4px solid var(--nude); border-radius: 50%; background: var(--nude); box-sizing: border-box; }
  .og__label { position: absolute; translate: -50% 18px; color: var(--ink-2); font-size: 19px; font-weight: 600; white-space: nowrap; }
  .og__ball { position: absolute; width: 44px; height: 44px; margin: -22px 0 0 -22px; border-radius: 50%;
    background: radial-gradient(circle at 34% 30%, color-mix(in srgb, var(--rose) 30%, white) 0 18%, transparent 19%), repeating-linear-gradient(135deg, var(--rose) 0 6px, color-mix(in srgb, var(--rose) 70%, white) 6px 9px); }
</style></head><body>
<div class="og">
  <img class="og__logo" src="${asset("assets/img/logo.svg")}" alt="">
  <h1 class="og__title"><span>${esc(t.h1[0]).replace(/\|/g, "<wbr>")}</span><span class="accent">${esc(t.h1[1]).replace(/\|/g, "<wbr>")}</span></h1>
  <img class="og__cat" src="${asset("assets/img/mascot.svg")}" alt="">
  <svg class="og__line" viewBox="0 0 ${W} ${H}"><path/></svg>
  <span class="og__ball"></span>
  ${knots.map((k) => `<span class="og__knot"></span><span class="og__label">${esc(k)}</span>`).join("")}
</div>
<script>
  const title = document.querySelector(".og__title");
  let size = 66;
  title.style.fontSize = size + "px";
  title.classList.add("is-oneline");
  while (title.scrollWidth > 730 && size > 48) { size -= 2; title.style.fontSize = size + "px"; }
  if (title.scrollWidth > 730) {
    title.classList.remove("is-oneline");
    size = 66;
    title.style.fontSize = size + "px";
    while (title.offsetHeight > 250 && size > 30) { size -= 2; title.style.fontSize = size + "px"; }
  }
  const y = 520, x0 = 96, x1 = 960;
  const ball = [1000, 452];
  const pts = ${JSON.stringify(knots)}.map((_, i, a) => [x0 + (x1 - 120 - x0) * i / (a.length - 1), y]);
  const knotEls = document.querySelectorAll(".og__knot"), labelEls = document.querySelectorAll(".og__label");
  pts.forEach(([x, yy], i) => { for (const el of [knotEls[i], labelEls[i]]) { el.style.left = x + "px"; el.style.top = yy + "px"; } });
  const b = document.querySelector(".og__ball"); b.style.left = ball[0] + "px"; b.style.top = ball[1] + "px";
  const route = [ball, ...pts.slice().reverse()];
  let d = "M" + route[0][0] + " " + route[0][1];
  for (let i = 1; i < route.length; i++) {
    const [ax, ay] = route[i - 1], [bx, by] = route[i];
    const sway = (i % 2 ? 1 : -1) * 16;
    d += " C" + (ax - (ax - bx) * 0.35) + " " + (ay + sway) + " " + (ax - (ax - bx) * 0.65) + " " + (by - sway) + " " + bx + " " + by;
  }
  document.querySelector(".og__line path").setAttribute("d", d);
  window.ready = document.fonts.ready.then(() => true);
</script>
</body></html>`;
  const file = path.join(work, `${code}.html`);
  writeFileSync(file, html);
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate(() => (window as any).ready);
  await page.waitForTimeout(200);
  const out = path.join(docs, t.ogImage);
  await page.screenshot({ path: out, type: "png" });
  console.log(path.relative(docs, out));
}
await browser.close();
rmSync(work, { recursive: true, force: true });
