// 기능별 보기 — captures/ 의 PNG 를 화면별 폴더로 "복사"한다 (원본 · index.json 은 건드리지 않는다)
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "..", "..");
const src = path.join(root, "design/04-build/captures");
const dst = path.join(root, "design/04-build/captures-by-screen");
const order = ["start","today","week-plan","goal-list","goal-detail","month-view","review","past-goals","settings","withdraw","terms","notice"];
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(dst, { recursive: true });
let n = 0;
for (const f of fs.readdirSync(src)) {
  if (!f.endsWith(".png")) continue;
  const i = f.indexOf("--");
  const screen = f.slice(0, i);
  const idx = order.indexOf(screen);
  if (idx < 0) { console.error("알 수 없는 화면:", f); continue; }
  const dir = path.join(dst, `${String(idx + 1).padStart(2, "0")}-${screen}`);
  fs.mkdirSync(dir, { recursive: true });
  fs.copyFileSync(path.join(src, f), path.join(dir, f.slice(i + 2)));
  n++;
}
console.log(`captures-by-screen: ${n}장 복사`);
