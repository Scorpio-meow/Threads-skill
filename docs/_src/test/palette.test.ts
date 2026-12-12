import { expect, test } from "bun:test";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const here = import.meta.dir;
const docs = path.resolve(here, "../..");
const P = JSON.parse(readFileSync(path.join(here, "../site/palette.json"), "utf8"));
const css = readFileSync(path.join(docs, "assets/css/site.css"), "utf8");
const TOKENS: [string, string][] = [["rose", "rose"], ["nude", "nude"], ["mark", "mark"], ["action", "action"], ["action-ink", "actionInk"]];
const PURPLE = /#(6d28d9|5b21b6|a78bfa|c4b5fd|9d7ef5|ede9fe|7c3aed|8b5cf6|ddd6fe|4c1d95)\b|rgb\((109 40 217|167 139 250)\b/i;

const block = (start: string) => {
  const i = css.indexOf(start);
  if (i < 0) throw Error(`missing ${start}`);
  return css.slice(i, css.indexOf("}", i));
};
const modes: [string, "light" | "dark"][] = [[":root {", "light"], [":root:not([data-theme=\"light\"]) {", "dark"], [":root[data-theme=\"dark\"] {", "dark"]];

for (const [start, mode] of modes) {
  test(`${start} uses the ${mode} palette`, () => {
    const b = block(start);
    for (const [token, key] of TOKENS) expect(b).toContain(`--${token}: ${P[key][mode]};`);
  });
}

const lin = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const mode of ["light", "dark"] as const) {
  test(`${mode}: button text and highlighted headline stay readable`, () => {
    expect(ratio(P.action[mode], P.actionInk[mode])).toBeGreaterThanOrEqual(4.5);
    expect(ratio(P.action[mode], P.mark[mode])).toBeGreaterThanOrEqual(4.5);
  });
}

test("no purple is left in the site, logos or scripts", () => {
  const files = [
    path.join(docs, "assets/css/site.css"),
    path.join(docs, "assets/js/site.js"),
    path.join(here, "../logo/logo.ts"),
    path.join(here, "../og/og.ts"),
    ...readdirSync(path.join(docs, "assets/img")).filter((f) => f.endsWith(".svg")).map((f) => path.join(docs, "assets/img", f)),
  ];
  for (const f of files) expect({ f, hit: readFileSync(f, "utf8").match(PURPLE)?.[0] ?? null }).toEqual({ f, hit: null });
});

test("logo marks are drawn from the palette", () => {
  const light = readFileSync(path.join(docs, "assets/img/logo-mark.svg"), "utf8");
  const dark = readFileSync(path.join(docs, "assets/img/logo-mark-dark.svg"), "utf8");
  expect(light).toContain(P.rose.light);
  expect(light).toContain(P.nude.light);
  expect(dark).toContain(P.rose.dark);
  expect(dark).toContain(P.nude.dark);
});
