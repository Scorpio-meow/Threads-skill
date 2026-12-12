import { readFileSync, writeFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import subsetFont from "subset-font";
import { page, notFound, type Ctx } from "./page.ts";
import { check as jsCheck, links as jsLinks } from "../../assets/js/client.js";

const here = import.meta.dir;
const repo = path.resolve(here, "../../..");
const docs = path.join(repo, "docs");
const python = process.env.PYTHON;
const notoSource = process.env.NOTO_SANS_TC;
if (!python) throw Error("Set PYTHON to a Python 3.8+ executable; the build runs threads_client.py check.");
if (!notoSource) throw Error("Set NOTO_SANS_TC to the Noto Sans TC variable font (NotoSansTC[wght].ttf).");

const data = JSON.parse(readFileSync(path.join(here, "data.json"), "utf8"));
const skill = readFileSync(path.join(repo, "threads-api/SKILL.md"), "utf8");
const version = skill.match(/^\s+version:\s*"([^"]+)"/m)?.[1];
const synced = skill.match(/synced (\d{4}-\d{2}-\d{2})/)?.[1];
const changelogLatest = skill.match(/newest entry is still \*\*(\d{4}-\d{2}-\d{2})\*\*/)?.[1];
if (!version || !synced || !changelogLatest) throw Error("SKILL.md has no metadata.version, 'synced YYYY-MM-DD' or the changelog's newest entry.");

const changelogHead = readFileSync(path.join(repo, "CHANGELOG.md"), "utf8").match(/^## \[([^\]]+)\] - (\d{4}-\d{2}-\d{2})/m);
if (!changelogHead) throw Error("CHANGELOG.md has no '## [x] - YYYY-MM-DD' heading.");
const changelog = { version: changelogHead[1], date: changelogHead[2] };
if (changelog.version !== version) throw Error(`CHANGELOG's latest is ${changelog.version}, SKILL.md says ${version}.`);

function mp4Info(file: string) {
  const buf = readFileSync(file);
  const at = (tag: string, from = 0) => buf.indexOf(Buffer.from(tag, "latin1"), from);
  const mvhd = at("mvhd");
  if (mvhd < 0) throw Error(`${file} has no mvhd box.`);
  const v1 = buf[mvhd + 4] === 1;
  const timescale = buf.readUInt32BE(mvhd + (v1 ? 24 : 16));
  const duration = v1 ? Number(buf.readBigUInt64BE(mvhd + 28)) : buf.readUInt32BE(mvhd + 20);
  let width = 0, height = 0;
  for (let i = at("tkhd"); i >= 0 && !width; i = at("tkhd", i + 4)) {
    const base = i + 4 + (buf[i + 4] === 1 ? 88 : 76);
    width = buf.readUInt32BE(base) / 65536;
    height = buf.readUInt32BE(base + 4) / 65536;
  }
  if (!timescale || !width) throw Error(`${file}: could not read duration or size.`);
  return { seconds: Math.round(duration / timescale), width, height };
}
const videoInfo = mp4Info(path.join(docs, data.video.src));

function keyPaths(o: any, prefix = ""): string[] {
  if (Array.isArray(o)) return [`${prefix}[${o.length}]`, ...o.flatMap((v, i) => keyPaths(v, `${prefix}[${i}]`))];
  if (o && typeof o === "object") return Object.keys(o).flatMap((k) => [`${prefix}.${k}`, ...keyPaths(o[k], `${prefix}.${k}`)]);
  return [];
}
const STRINGS = Object.fromEntries((data.languages as string[]).map((c) => [c, JSON.parse(readFileSync(path.join(here, "strings", `${c}.json`), "utf8"))]));
const baseKeys = new Set(keyPaths(STRINGS[data.languages[0]]));
for (const code of data.languages.slice(1)) {
  const keys = new Set(keyPaths(STRINGS[code]));
  const missing = [...baseKeys].filter((k) => !keys.has(k)), extra = [...keys].filter((k) => !baseKeys.has(k));
  if (missing.length || extra.length) throw Error(`strings/${code}.json differs from ${data.languages[0]}.json: missing ${missing.join(", ") || "none"}; extra ${extra.join(", ") || "none"}`);
}

const bench = JSON.parse(readFileSync(path.join(repo, "evals/benchmark.json"), "utf8"));
const pct = (runs: any[]) => Math.round(100 * runs.reduce((s: number, r: any) => s + r.result.passed / r.result.total, 0) / runs.length);
const roundRates = bench.iterations.map((it: any) => pct(it.runs.filter((r: any) => r.configuration === "with_skill")));
const rounds = roundRates.length;
if (new Set(roundRates).size !== 1) throw Error(`With-skill pass rates differ between rounds (${roundRates.join("%, ")}%), so the "every round" copy in strings/*.json no longer holds. Rewrite it before building.`);
const withSkill = `${roundRates[0]}%`;

const roundsData = bench.iterations.map((it: any) => {
  const w = it.runs.filter((r: any) => r.configuration === "with_skill");
  const wo = it.runs.filter((r: any) => r.configuration === "without_skill");
  return { n: it.iteration, date: it.metadata.timestamp.slice(0, 10), tasks: w.map((r: any) => r.eval_id), with: pct(w), without: pct(wo) };
});

const models = new Set(bench.iterations.map((it: any) => `${it.metadata.executor_model} ${it.metadata.analyzer_model}`));
if (models.size !== 1) throw Error(`benchmark.json rounds use different executor or grader models: ${[...models].join("; ")}. Update the evals and rounds copy.`);
const ER = data.evalReplay;
const erIt = bench.iterations.find((it: any) => it.iteration === ER.round);
const erRun = (cfg: string) => {
  const r = erIt?.runs.find((x: any) => x.eval_id === ER.id && x.configuration === cfg);
  if (!r) throw Error(`benchmark.json has no ${cfg} run of eval ${ER.id} in round ${ER.round}.`);
  return r;
};
const erWith = erRun("with_skill"), erWithout = erRun("without_skill");
function benchmarkFacts(file: string) {
  const md = readFileSync(path.join(repo, file), "utf8");
  const title = md.match(new RegExp(`^\\| ${ER.id}\\. (.+?) \\|`, "m"))?.[1];
  const reasons = md.split("\n").map((l) => l.match(new RegExp(`^\\| ${ER.id} \\| ([^|]+) \\| (.+) \\|$`))).filter((m) => m && new RegExp(`\\b${ER.round}\\b`).test(m[1])).map((m) => m![2]);
  if (!title || !reasons.length) throw Error(`${file}: no title or failure rows for eval ${ER.id}, round ${ER.round}.`);
  return { title, reasons };
}


const ZH_DIGITS = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
function zhNumber(n: number) {
  if (n < 10) return ZH_DIGITS[n];
  if (n < 100) return `${n >= 20 ? ZH_DIGITS[Math.floor(n / 10)] : ""}十${n % 10 ? ZH_DIGITS[n % 10] : ""}`;
  return String(n);
}

function installCommand(readme: string) {
  const text = readFileSync(path.join(repo, readme), "utf8");
  const cmd = text.split("\n").find((l) => l.startsWith("bunx skills add "));
  if (!cmd) throw Error(`${readme} has no 'bunx skills add' line.`);
  return cmd.trim();
}

function installTools(file: string) {
  const lines = readFileSync(path.join(repo, file), "utf8").split("\n");
  const start = lines.findIndex((l, i) => l.startsWith("| ") && /^\|[-| ]+\|$/.test(lines[i + 1] ?? ""));
  if (start < 0) throw Error(`${file} has no tool table.`);
  const cells = (l: string) => l.slice(1, -1).split("|").map((x) => x.trim());
  const headers = cells(lines[start]);
  const rows = [];
  for (let i = start + 2; lines[i]?.startsWith("|"); i++) {
    const [name, flag, user, project, invoke] = cells(lines[i]);
    const value = flag.match(/^`([^`]+)`$/)?.[1];
    if (!value) throw Error(`${file}: the -a column of "${name}" is not a single code value.`);
    rows.push({ name, flag: value, user, project, invoke });
  }
  if (headers.length !== 5 || !rows.length) throw Error(`${file}: the tool table should have 5 columns and at least one row.`);
  return { headers, rows };
}

const work = mkdtempSync(path.join(tmpdir(), "tas-site-"));
function runClient(args: string[]) {
  const r = spawnSync(python!, [path.join(repo, "threads-api/scripts/threads_client.py"), ...args], { encoding: "utf8", cwd: work });
  if (r.status !== 0) throw Error(`threads_client.py ${args.join(" ")} failed: ${r.stderr}`);
  return r.stdout.trim();
}

const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k) => {
  if (!(k in vars)) throw Error(`missing value for {${k}} in "${s}"`);
  return String(vars[k]);
});

const pages: { file: string; html: string; lang: string }[] = [];
for (const code of data.languages as string[]) {
  const t = STRINGS[code];
  const spec = { media_type: "TEXT", text: t.replay.postText, poll_attachment: { option_a: t.replay.poll[0], option_b: t.replay.poll[1] } };
  const specFile = path.join(work, "spec.json");
  writeFileSync(specFile, JSON.stringify(spec, null, 2));
  const checkOut = runClient(["check", "spec.json"]);
  const checked = JSON.parse(checkOut);
  if (checked.errors.length) throw Error(`replay spec for ${code} fails check: ${checked.errors.join("; ")}`);
  const ckSpec = { media_type: "TEXT", text: t.replay.postText, poll_attachment: { option_a: t.replay.poll[0], option_b: t.replay.poll[1] }, is_ghost_post: true };
  writeFileSync(specFile, JSON.stringify(ckSpec, null, 2));
  const ckOut = runClient(["check", "spec.json"]);
  const ckPy = JSON.parse(ckOut);
  const [ckErr, ckWarn] = jsCheck(ckSpec);
  const ckLinks = [...jsLinks(ckSpec)].sort();
  if (JSON.stringify([ckErr.map((e: any) => e.msg), ckWarn.map((e: any) => e.msg), ckLinks]) !== JSON.stringify([ckPy.errors, ckPy.warnings, ckPy.links])) throw Error(`client.js and threads_client.py disagree on the checker preset for ${code}.`);
  if (!ckErr.length) throw Error(`the checker preset for ${code} should be blocked by check().`);
  const ghostSpec = { media_type: "TEXT", text: t.replay.postText, is_ghost_post: true };
  writeFileSync(specFile, JSON.stringify(ghostSpec, null, 2));
  const ghostOut = runClient(["check", "spec.json"]);
  const ghostChecked = JSON.parse(ghostOut);
  if (ghostChecked.errors.length || ghostChecked.warnings.length) throw Error(`the ghost-post branch for ${code} should pass check() cleanly.`);
  const bf = benchmarkFacts(t.benchmark);
  const vars = { synced, version, changelogLatest, rounds, roundsZh: zhNumber(rounds), withSkill, account: data.example.account, postText: t.replay.postText, pollA: t.replay.poll[0], pollB: t.replay.poll[1] };
  const root = t.dir ? "../".repeat(t.dir.split("/").filter(Boolean).length) : "";
  const ctx: Ctx = {
    t, vars, fill, root, data, version, synced,
    install: installCommand(t.readme),
    spec, checkOut, textLength: checked.text_length,
    alternates: (data.languages as string[]).map((c) => ({ code: c, lang: STRINGS[c].lang, name: STRINGS[c].langName, dir: STRINGS[c].dir })),
    video: videoInfo,
    checker: { spec: ckSpec, errors: ckErr, warnings: ckWarn, textLength: ckPy.text_length, linkCount: ckPy.links.length, out: ckOut },
    ghost: { spec: ghostSpec, checkOut: ghostOut, textLength: ghostChecked.text_length },
    tools: installTools(t.installDoc),
    evalReplay: {
      round: ER.round, id: ER.id, folder: ER.folder, model: erIt.metadata.executor_model, grader: erIt.metadata.analyzer_model,
      total: erWith.result.total, withPassed: erWith.result.passed, withoutPassed: erWithout.result.passed,
      withSkill: erWith.expectations.map((e: any) => e.passed), withoutSkill: erWithout.expectations.map((e: any) => e.passed),
      title: bf.title, reasons: bf.reasons,
    },
    rounds: roundsData,
    changelog,
  };
  const out = path.join(docs, t.dir, "index.html");
  mkdirSync(path.dirname(out), { recursive: true });
  const html = page(ctx);
  writeFileSync(out, html);
  pages.push({ file: out, html, lang: t.lang });
}
rmSync(work, { recursive: true, force: true });
const ordered = (data.languages as string[]).map((code) => ({ t: STRINGS[code] }));
writeFileSync(path.join(docs, "404.html"), notFound(data, ordered));

const textOf = (html: string) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
const zhText = pages.filter((p) => p.lang.startsWith("zh")).map((p) => textOf(p.html)).join("") + readFileSync(path.join(here, "strings", "zh.json"), "utf8");
const ascii = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i)).join("");
const isEmoji = (ch: string) => { const cp = ch.codePointAt(0)!; return (cp >= 0x2600 && cp <= 0x27bf) || cp >= 0x1f000 || cp === 0xfe0f || cp === 0x200d; };
const chars = Array.from(new Set(Array.from(zhText + ascii + "，。、：；？！「」『』（）／…—"))).filter((ch) => !isEmoji(ch)).join("");
const font = await subsetFont(readFileSync(notoSource), chars, { targetFormat: "woff2", variationAxes: { wght: { min: 400, max: 900 } } });
writeFileSync(path.join(docs, "assets/fonts/noto-sans-tc.woff2"), font);
console.log(pages.map((p) => path.relative(repo, p.file)).join("\n"));
console.log(`noto-sans-tc.woff2: ${chars.length} chars, ${font.length} bytes`);
