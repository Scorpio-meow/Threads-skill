import sharp from "sharp";
import potrace from "potrace";
import { writeFileSync } from "node:fs";
const [src, out] = process.argv.slice(2);
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const lum = (i: number) => 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
const isRed = (i: number) => data[i] > 120 && data[i] - data[i + 1] > 70;
const layers: [string, (i: number) => boolean][] = [
  ["body", (i) => data[i + 3] > 128 && (lum(i) < 120 || isRed(i))],
  ["shade", (i) => data[i + 3] > 128 && !isRed(i) && lum(i) < 50],
  ["line", (i) => data[i + 3] > 128 && !isRed(i) && lum(i) < 24],
  ["red", (i) => data[i + 3] > 128 && isRed(i)],
  ["redhi", (i) => data[i + 3] > 128 && data[i] > 200 && data[i + 1] > 90 && data[i+1] < 200 && data[i] - data[i+1] > 50],
];
const result: Record<string, string> = {};
for (const [name, test] of layers) {
  const buf = Buffer.alloc(W * H);
  for (let p = 0; p < W * H; p++) buf[p] = test(p * 4) ? 0 : 255;
  const png = await sharp(buf, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  const svg: string = await new Promise((res, rej) => potrace.trace(png, { turdSize: 12, optTolerance: 0.4, alphaMax: 1.0, threshold: 128 }, (e: any, s: string) => e ? rej(e) : res(s)));
  result[name] = svg.match(/ d="([^"]+)"/)![1].replace(/-?\d+\.\d+/g, (n) => String(Math.round(+n * 10) / 10));
}
writeFileSync(out, JSON.stringify({ width: W, height: H, ...result }));
console.log(Object.fromEntries(Object.entries(result).map(([k, v]) => [k, typeof v === "string" ? v.length : v])));
