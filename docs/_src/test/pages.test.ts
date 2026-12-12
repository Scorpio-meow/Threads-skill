import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const here = import.meta.dir;
const docs = path.resolve(here, "../..");
const data = JSON.parse(readFileSync(path.join(here, "../site/data.json"), "utf8"));
const dirs: Record<string, string> = Object.fromEntries((data.languages as string[]).map((l) => [l, JSON.parse(readFileSync(path.join(here, "../site/strings", `${l}.json`), "utf8")).dir]));

for (const [lang, dir] of Object.entries(dirs)) {
  const html = readFileSync(path.join(docs, dir, "index.html"), "utf8");
  test(`${lang}: the old section anchors still land on a section`, () => {
    const missing = Object.keys(data.anchors).filter((id) => !html.includes(`id="${id}"`));
    expect(missing).toEqual([]);
    for (const to of Object.values(data.anchors as Record<string, string>)) expect(html).toContain(`<section class="sec sec--${to}" id="${to}"`);
  });
  test(`${lang}: no break markers leak into the page`, () => {
    const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ");
    expect(text.includes("|")).toBe(false);
    expect(html.match(/content="[^"]*\|[^"]*"/g)).toBeNull();
  });
  test(`${lang}: the video chapters and text version follow the scene list`, () => {
    const at = [...html.matchAll(/<button class="film__ch" type="button" data-at="([\d.]+)">/g)].map((m) => Number(m[1]));
    expect(at).toEqual(data.video.chapters);
    expect(html.match(/<li class="script__scene">/g)?.length).toBe(data.video.chapters.length);
    const start = html.indexOf('<figure class="film"');
    const film = html.slice(start, html.indexOf("</details>", start));
    expect(film.includes("·")).toBe(false);
    expect(film).not.toMatch(/\{\w+\}/);
  });
  test(`${lang}: the head carries the Search Console verification`, () => {
    expect(html).toContain(`<meta name="google-site-verification" content="${data.googleSiteVerification}">`);
  });
  test(`${lang}: the footer has the bar wordmark with the cat on the last bar`, () => {
    const mark = html.match(/<p class="markbar" aria-hidden="true">([\s\S]*?)<\/p>/)?.[1] ?? "";
    expect([...mark.matchAll(/data-l="(.)"/g)].map((m) => m[1]).join("")).toBe((data.wordmark as [string, number][][]).flat().map(([l]) => l).join(""));
    expect(mark.split("<i></i>").length).toBe(data.wordmark.length);
    expect(mark).toMatch(/<span style="--h:[\d.]+" data-l="."><b class="markbar__cat" data-foot-cat><img class="on-light"[^>]*><img class="on-dark"[^>]*><\/b><\/span>$/);
    expect(mark.match(/data-foot-cat/g)?.length).toBe(1);
  });
  test(`${lang}: every font the first screen needs is preloaded`, () => {
    const want = data.fonts.preload;
    const root = "../".repeat(dir.split("/").filter(Boolean).length);
    const got = [...html.matchAll(/<link rel="preload" href="([^"]+)" as="font" type="font\/woff2" crossorigin>/g)].map((m) => m[1]);
    expect(got).toEqual(want.map((f: string) => root + f));
  });
  test(`${lang}: the two halves of the h1 are separate words`, () => {
    expect(html).toMatch(/<h1 class="hero__title"><span>[\s\S]*?<\/span> <span class="accent">/);
  });
}
