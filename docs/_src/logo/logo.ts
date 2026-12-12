import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import * as fontkit from "fontkit";
import sharp from "sharp";

const [mascotFile, fontFile, outDir, paletteFile] = process.argv.slice(2);
if (!mascotFile || !fontFile || !outDir || !paletteFile) throw Error("usage: bun logo.ts <mascot.json> <geist-latin.woff2> <outDir> <palette.json>");
const ARITY: Record<string, number> = { M: 2, L: 2, C: 6, Q: 4, H: 1, V: 1, Z: 0 };
const TRACE_STEP = 10;
const GLYPH_STEP = 100;
function compact(d: string, step: number) {
  const snap = (v: number) => Math.round(v * step) / step;
  const num = (v: number) => String(snap(v) || 0).replace(/^(-?)0\./, "$1.");
  const tokens = d.match(/[A-Za-z]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) ?? [];
  let i = 0, cmd = "", out = "", last = "", x = 0, y = 0, sx = 0, sy = 0;
  const emit = (letter: string, vals: number[]) => {
    let s = letter === last && letter !== "z" ? "" : letter;
    for (const v of vals.map(num)) {
      const prev = (s || out).slice(-1);
      s += /[a-z]/i.test(prev) || prev === "" || v.startsWith("-") || (v.startsWith(".") && /\.\d*$/.test((s || out).match(/[-\d.]+$/)?.[0] ?? "")) ? v : ` ${v}`;
    }
    out += s;
    last = letter;
  };
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    const up = cmd.toUpperCase();
    const n = ARITY[up];
    if (n === undefined) throw Error(`compact: unsupported path command ${cmd}`);
    const rel = cmd !== up;
    const v = tokens.slice(i, i + n).map(Number);
    i += n;
    if (up === "Z") { emit("z", []); x = sx; y = sy; continue; }
    const abs = v.map((a, k) => {
      if (!rel) return snap(a);
      return snap(a + (up === "V" ? y : up === "H" ? x : k % 2 ? y : x));
    });
    if (up === "H") { emit("h", [abs[0] - x]); x = abs[0]; continue; }
    if (up === "V") { emit("v", [abs[0] - y]); y = abs[0]; continue; }
    if (up === "M" && out === "") emit("M", abs);
    else emit(up.toLowerCase(), abs.map((a, k) => a - (k % 2 ? y : x)));
    x = abs[n - 2];
    y = abs[n - 1];
    if (up === "M") { sx = x; sy = y; cmd = rel ? "l" : "L"; }
  }
  return out;
}
const raw = JSON.parse(readFileSync(mascotFile, "utf8"));
const m = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, typeof v === "string" ? compact(v, TRACE_STEP) : v]));
const P = JSON.parse(readFileSync(paletteFile, "utf8"));

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => "#" + rgb(a).map((v, i) => Math.round(v * t + rgb(b)[i] * (1 - t)).toString(16).padStart(2, "0")).join("");
const STRAND = 0.55;
const theme = (mode: "light" | "dark", rest: { tile: string; ink: string; halo: string; red: string; redHi: string }) =>
  ({ ...rest, frame: P.nude[mode], yarn: P.rose[mode], yarnHi: mix(P.rose[mode], rest.tile, STRAND), body: "#3a3940", shade: "#26252b", line: "#0e0e10" });
const THEMES = {
  light: theme("light", { tile: P.actionInk.light, ink: P.action.light, halo: "", red: "#cf2440", redHi: "#ff5d71" }),
  dark: theme("dark", { tile: P.actionInk.dark, ink: P.action.dark, halo: P.action.dark, red: "#ff5d71", redHi: "#ffb3bd" }),
};
type Theme = typeof THEMES.light;
const MONO = { black: "#17161c", white: "#ffffff" };
const CAT = { scale: 0.6, x: 132, y: 60, halo: 34 };
const BALL = { x: 150, y: 416, r: 36 };
const FRAME = "M150 416 C100 416 84 404 84 360 V118 Q84 70 132 70 H394 Q442 70 442 118 V398 Q442 446 394 446 H330";
const WORDMARK = { size: 200, x: 560, base: 330, weight: 640, gap: 24, top: 20, height: 472 };

const cat = (t: Theme, mono?: string) => mono
  ? `<g fill-rule="evenodd"><path fill="${mono}" d="${m.line}"/><path fill="${mono}" d="${m.red}"/></g>`
  : `<g fill-rule="evenodd">${t.halo ? `<path d="${m.body}" fill="${t.halo}" stroke="${t.halo}" stroke-width="${CAT.halo}" stroke-linejoin="round"/>` : ""}` +
    `<path fill="${t.body}" d="${m.body}"/><path fill="${t.shade}" d="${m.shade}"/><path fill="${t.line}" d="${m.line}"/>` +
    `<path fill="${t.red}" d="${m.red}"/><path fill="${t.redHi}" d="${m.redhi}"/></g>`;

const placed = (inner: string, s: number, x: number, y: number) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;

function ball(cx: number, cy: number, r: number, fill: string, hi: string) {
  const p = (a: number, b: number) => `${(cx + r * a).toFixed(1)} ${(cy + r * b).toFixed(1)}`;
  const strands = hi ? `<g fill="none" stroke="${hi}" stroke-width="${(r * 0.14).toFixed(1)}" stroke-linecap="round">` +
    `<path d="M${p(-0.8, -0.42)} Q${p(-0.05, -0.02)} ${p(0.46, -0.84)}"/>` +
    `<path d="M${p(-0.9, 0.16)} Q${p(0.05, 0.5)} ${p(0.86, -0.36)}"/>` +
    `<path d="M${p(-0.5, 0.76)} Q${p(0.28, 0.8)} ${p(0.9, 0.22)}"/></g>` : "";
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>${strands}`;
}

function mark(t: Theme, id: string, mono?: string) {
  const yarn = mono ?? t.yarn;
  const frame = mono ?? t.frame;
  const knock = mono ? 0 : CAT.halo;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="512" height="512"><rect width="512" height="512" fill="#fff"/>` +
    placed(`<path d="${m.body}" fill="#000" stroke="#000" stroke-width="${knock}"/>`, CAT.scale, CAT.x, CAT.y) + `</mask>` +
    `<path mask="url(#${id})" d="${FRAME}" fill="none" stroke="${frame}" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>` +
    placed(cat(t, mono), CAT.scale, CAT.x, CAT.y) + ball(BALL.x, BALL.y, BALL.r, yarn, mono ? "" : t.yarnHi);
}

const faviconMark = (t: Theme) => placed(cat(t), 0.72, 40, 30) + ball(78, 440, 52, t.yarn, t.yarnHi);
const tile = (t: Theme, inner: string) => `<rect width="512" height="512" rx="112" fill="${t.tile}"/>${inner}`;
const svg = (viewBox: string, body: string, w: number, h: number, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${w}" height="${h}" role="img" aria-label="Threads API Skill"><title>Threads API Skill</title>${extra}${body}</svg>\n`;

const font = (fontkit.openSync(fontFile) as any).getVariation({ wght: WORDMARK.weight });
function words(parts: [string, string][]) {
  const k = WORDMARK.size / font.unitsPerEm;
  let x = WORDMARK.x, out = "";
  for (const [text, color] of parts) {
    const run = font.layout(text);
    let d = "";
    run.glyphs.forEach((g: any, i: number) => {
      d += compact(g.path.scale(k, -k).translate(x, WORDMARK.base).toSVG(), GLYPH_STEP);
      x += run.positions[i].xAdvance * k;
    });
    out += `<path fill="${color}" d="${d}"/>`;
  }
  return { out, width: Math.ceil(x + WORDMARK.gap) };
}
function horizontal(t: Theme, id: string, mono?: string) {
  const w = words([["Threads API Skill", mono ?? t.ink]]);
  const h = 48;
  return svg(`0 ${WORDMARK.top} ${w.width} ${WORDMARK.height}`, mark(t, id, mono) + w.out, Math.round((w.width / WORDMARK.height) * h), h);
}

mkdirSync(path.resolve(outDir), { recursive: true });
const files: Record<string, string> = {
  "logo-mark.svg": svg("0 0 512 512", mark(THEMES.light, "ml"), 512, 512),
  "logo-mark-dark.svg": svg("0 0 512 512", mark(THEMES.dark, "md"), 512, 512),
  "logo-mark-mono.svg": svg("0 0 512 512", mark(THEMES.light, "mb", MONO.black), 512, 512),
  "logo-mark-mono-white.svg": svg("0 0 512 512", mark(THEMES.dark, "mw", MONO.white), 512, 512),
  "app-icon.svg": svg("0 0 512 512", tile(THEMES.light, mark(THEMES.light, "al")), 512, 512),
  "app-icon-dark.svg": svg("0 0 512 512", tile(THEMES.dark, mark(THEMES.dark, "ad")), 512, 512),
  "logo.svg": horizontal(THEMES.light, "hl"),
  "logo-dark.svg": horizontal(THEMES.dark, "hd"),
  "logo-mono.svg": horizontal(THEMES.light, "hb", MONO.black),
  "logo-mono-white.svg": horizontal(THEMES.dark, "hw", MONO.white),
  "mascot.svg": svg("-10 0 660 667", cat(THEMES.light), 132, 133),
  "mascot-dark.svg": svg("-10 0 660 667", cat(THEMES.dark), 132, 133),
  "favicon.svg": svg("0 0 512 512", `<g class="l">${tile(THEMES.light, faviconMark(THEMES.light))}</g><g class="d">${tile(THEMES.dark, faviconMark(THEMES.dark))}</g>`, 512, 512,
    `<style>.d{display:none}@media (prefers-color-scheme:dark){.l{display:none}.d{display:inline}}</style>`),
};
for (const [name, body] of Object.entries(files)) writeFileSync(path.join(outDir, name), body);

const rasters: [string, string, number][] = [
  ["favicon-32.png", tile(THEMES.light, faviconMark(THEMES.light)), 32],
  ["favicon-192.png", tile(THEMES.light, faviconMark(THEMES.light)), 192],
  ["apple-touch-icon.png", `<rect width="512" height="512" fill="${THEMES.light.tile}"/>${mark(THEMES.light, "at")}`, 180],
  ["app-icon-512.png", tile(THEMES.light, mark(THEMES.light, "ap")), 512],
];
for (const [name, body, size] of rasters) {
  const src = Buffer.from(svg("0 0 512 512", body, 512, 512));
  await sharp(src, { density: Math.max(72, (72 * size * 2) / 512) }).resize(size, size).png().toFile(path.join(outDir, name));
}
console.log([...Object.keys(files), ...rasters.map((r) => r[0])].join("\n"));
