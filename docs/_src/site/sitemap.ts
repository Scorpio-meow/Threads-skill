import { readFileSync } from "node:fs";
import path from "node:path";

export type SitemapPage = { lang: string; dir: string };

export function sitemap(root: string, pages: SitemapPage[], lastmod: string) {
  const alts = pages.map((p) => `<xhtml:link rel="alternate" hreflang="${p.lang}" href="${root}${p.dir}"/>`).join("") + `<xhtml:link rel="alternate" hreflang="x-default" href="${root}"/>`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${pages.map((p) => `  <url><loc>${root}${p.dir}</loc><lastmod>${lastmod}</lastmod>${alts}</url>`).join("\n")}
</urlset>
`;
}

export function sitePages(): SitemapPage[] {
  const here = import.meta.dir;
  const data = JSON.parse(readFileSync(path.join(here, "data.json"), "utf8"));
  return (data.languages as string[]).map((code) => {
    const t = JSON.parse(readFileSync(path.join(here, "strings", `${code}.json`), "utf8"));
    return { lang: t.lang, dir: t.dir };
  });
}

if (import.meta.main) {
  const arg = (name: string) => {
    const value = process.argv[process.argv.indexOf(name) + 1];
    if (!process.argv.includes(name) || !value) throw Error(`usage: bun site/sitemap.ts --root <site URL ending in /> --lastmod <YYYY-MM-DD>`);
    return value;
  };
  const root = arg("--root");
  if (!root.endsWith("/")) throw Error(`--root must end in /: ${root}`);
  process.stdout.write(sitemap(root, sitePages(), arg("--lastmod")));
}
