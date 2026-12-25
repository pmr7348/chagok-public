// 링크 공유 대표 그림 public/og.png (1200×630) 만들기 — 다시 만들기: node design/04-build/og/make-og.mjs
// 원본: design/04-build/og/og.template.html · 문구는 content.json(common.brand.name · common.meta.og-description) · 색은 SEED 토큰(all.css) · 로고는 src/assets/brand/logo-mark.svg
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = path.resolve(import.meta.dirname, "..", "..", "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const common = JSON.parse(read("design/03-rules/content.json")).common;
const css = read("node_modules/@seed-design/css/all.css");
const token = (name) => {
  const m = css.match(new RegExp(`--seed-color-palette-${name}:\\s*(#[0-9a-fA-F]+)`));
  if (!m) throw new Error(`SEED 토큰 없음: ${name}`);
  return `--seed-color-palette-${name}: ${m[1]};`;
};
const vars = ["carrot-1000", "yellow-100", "yellow-200", "yellow-300", "yellow-900"].map(token).join(" ");
const esc = (v) => v.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const font = "file:///" + path.join(root, "public/fonts/PretendardVariable.woff2").replace(/\\/g, "/");

const html = read("design/04-build/og/og.template.html")
  .replace("{{VARS}}", vars)
  .replace("{{FONT}}", font)
  .replace("{{LOGO}}", read("src/assets/brand/logo-mark.svg"))
  .replace("{{NAME}}", esc(common["brand.name"]))
  .replace("{{TAGLINE}}", esc(common["meta.og-description"]).replace(/(쪼개|\.) /g, "$1<br>")); // 줄 나누기: 뜻 단위(쪼개 · 마침표 뒤)에서만 — 글자는 content.json 그대로

const out = path.join(root, "public/og.png");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: out, clip: { x: 0, y: 0, width: 1200, height: 630 } });
await browser.close();

// 크기 측정 증거 — PNG 머리(IHDR)에서 읽는다
const buf = fs.readFileSync(out);
const width = buf.readUInt32BE(16), height = buf.readUInt32BE(20);
const evDir = path.join(root, "design/04-build/evidence");
fs.mkdirSync(evDir, { recursive: true });
fs.writeFileSync(path.join(evDir, "og-image--size.json"), JSON.stringify({ file: "public/og.png", width, height, bytes: buf.length, expected: { width: 1200, height: 630 }, ok: width === 1200 && height === 630, measuredBy: "design/04-build/og/make-og.mjs (PNG IHDR)" }, null, 2));
console.log(`og.png ${width}x${height} ${buf.length}B`);
