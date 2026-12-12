import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { check } from "../../assets/js/client.js";
import { describe as describeIssue, status } from "../../assets/js/checkmsg.js";
import { cases } from "./cases.ts";

const here = import.meta.dir;
const site = path.resolve(here, "../site");
const data = JSON.parse(readFileSync(path.join(site, "data.json"), "utf8"));
const langs: string[] = data.languages;
const strings: Record<string, any> = Object.fromEntries(langs.map((l) => [l, JSON.parse(readFileSync(path.join(site, "strings", `${l}.json`), "utf8"))]));
const base = langs[0];

const leaves = (v: unknown, p: string[] = [], out: [string, string][] = []) => {
  if (typeof v === "string") out.push([p.join("."), v]);
  else if (Array.isArray(v)) v.forEach((x, i) => leaves(x, [...p, String(i)], out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) leaves(x, [...p, k], out);
  return out;
};
const pick = (v: any, p: string) => p.split(".").reduce((o, k) => (o == null ? o : o[k]), v);
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => (m[1] === "roundsZh" ? "rounds" : m[1])).sort();
const ticks = (s: string) => [...s.matchAll(/`([^`]+)`/g)].map((m) => m[1]).sort();

const issues = cases.flatMap((spec) => { const [errors, warnings] = check(spec); return [...errors, ...warnings]; });
const ids = [...new Set(issues.map((e: any) => e.id))];

test("the cases cover every checker message", () => {
  const msgKeys = Object.keys(strings[base].checker.msg).filter((k) => !["sep", "child", "whereFirst", "whereAttach"].includes(k));
  expect(ids.sort()).toEqual(msgKeys.sort());
});

for (const lang of langs) {
  test(`${lang}: every checker issue renders`, () => {
    const m = strings[lang].checker.msg;
    for (const e of issues) {
      const text = describeIssue(e, m);
      expect(text).not.toMatch(/\{\w+\}|undefined|NaN/);
    }
  });

  test(`${lang}: every status line renders`, () => {
    const st = strings[lang].checker.status;
    for (const [e, w] of [[0, 0], [1, 0], [0, 1], [2, 3], [1, 1]]) {
      const text = status(Array(e).fill({}), Array(w).fill({}), st);
      expect(text).not.toMatch(/\{\w+\}|undefined|NaN/);
    }
  });

  if (lang === base) continue;
  test(`${lang}: placeholders and code spans match ${base}`, () => {
    const diff: string[] = [];
    for (const [p, v] of leaves(strings[base])) {
      const other = pick(strings[lang], p);
      if (placeholders(other).join() !== placeholders(v).join()) diff.push(`${p}: {${placeholders(other)}} vs {${placeholders(v)}}`);
      if (ticks(other).join() !== ticks(v).join()) diff.push(`${p}: \`${ticks(other)}\` vs \`${ticks(v)}\``);
    }
    expect(diff).toEqual([]);
  });
}

const sectionOf: Record<string, string> = { check: "checker", install: "installSec" };
const bare = (s: string) => s.replace(/\|/g, "").replace(/[\s。．.！!？?：:，,、]+$/u, "").trim();
for (const lang of langs) {
  test(`${lang}: the walking cat's lines do not repeat the section headings`, () => {
    const t = strings[lang];
    const same: string[] = [];
    for (const [id, line] of Object.entries(t.mascot.lines as Record<string, string>)) {
      const s = t[sectionOf[id] ?? id];
      const l = bare(line);
      if (l === bare(s.title) || bare(s.title).includes(l) || l.includes(bare(s.title)) || (s.lead && bare(s.lead).includes(l))) same.push(id);
    }
    expect(same).toEqual([]);
  });
}
