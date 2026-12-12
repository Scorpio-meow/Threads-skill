import { expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { check, textLen, links } from "../../assets/js/client.js";
import { cases } from "./cases.ts";

const python = process.env.PYTHON;
if (!python) throw Error("Set PYTHON to a Python 3.8+ executable to run the parity test.");

const here = import.meta.dir;
const repo = path.resolve(here, "../../..");
const clientPy = path.join(repo, "threads-api/scripts/threads_client.py");


const run = spawnSync(python, [path.join(here, "check_cases.py"), clientPy], { input: Buffer.from(JSON.stringify(cases), "utf8"), maxBuffer: 1 << 26 });
if (run.status !== 0) throw Error(`check_cases.py failed: ${run.stderr.toString("utf8")}`);
const expected = JSON.parse(run.stdout.toString("utf8"));

test("the case list is the expected size", () => {
  expect(cases.length).toBe(expected.length);
  expect(cases.length).toBeGreaterThanOrEqual(100);
});

cases.forEach((spec, i) => {
  test(`case ${i}: ${JSON.stringify(spec).slice(0, 80)}`, () => {
    const [errors, warnings] = check(spec);
    expect({
      errors: errors.map((e: any) => e.msg),
      warnings: warnings.map((e: any) => e.msg),
      text_length: textLen((spec as any).text || ""),
      links: [...links(spec)].sort(),
    }).toEqual(expected[i]);
  });
});
