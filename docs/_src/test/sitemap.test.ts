import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { sitemap, sitePages } from "../site/sitemap.ts";

const here = import.meta.dir;
const src = path.resolve(here, "..");
const docs = path.resolve(src, "..");
const data = JSON.parse(readFileSync(path.join(src, "site/data.json"), "utf8"));
const pages = sitePages();
const lastmod = "2026-12-12";
const xml = sitemap(data.site, pages, lastmod);
const urls = [...xml.matchAll(/<url><loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>(.*?)<\/url>/g)];
const altsOf = (s: string) => [...s.matchAll(/hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => `${m[1]} ${m[2]}`).sort();

test("the sitemap lists every language page once, in order", () => {
  expect(urls.map((m) => m[1])).toEqual(pages.map((p) => `${data.site}${p.dir}`));
  for (const m of urls) expect(m[2]).toBe(lastmod);
});

test("every sitemap entry carries the same hreflang alternates as the built pages", () => {
  for (const p of pages) {
    const head = readFileSync(path.join(docs, p.dir, "index.html"), "utf8").split("</head>")[0];
    const fromPage = altsOf([...head.matchAll(/<link rel="alternate" hreflang="[^"]+" href="[^"]+">/g)].map((m) => m[0]).join(""));
    for (const m of urls) expect(altsOf(m[3])).toEqual(fromPage);
  }
});

test("the command line writes the same sitemap and rejects a root without a trailing slash", () => {
  const run = (root: string) => Bun.spawnSync(["bun", "site/sitemap.ts", "--root", root, "--lastmod", lastmod], { cwd: src });
  const ok = run(data.site);
  expect(ok.exitCode).toBe(0);
  expect(ok.stdout.toString()).toBe(xml);
  expect(run(data.site.replace(/\/$/, "")).exitCode).not.toBe(0);
});
