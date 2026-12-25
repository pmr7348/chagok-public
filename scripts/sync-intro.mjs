// 랜딩 정본(landing/site) → public/intro 로 필요한 파일만 복사. 사용: npm run sync-intro
import { cpSync, mkdirSync, rmSync } from "node:fs";
const src = "landing/site", dst = "public/intro";
rmSync(dst, { recursive: true, force: true });
mkdirSync(`${dst}/img`, { recursive: true });
cpSync(`${src}/index.html`, `${dst}/index.html`);
for (const f of ["app-goal.webp", "app-next.webp", "app-place.webp", "app-today.webp", "app-week.webp", "og.png"]) cpSync(`${src}/img/${f}`, `${dst}/img/${f}`);
console.log("public/intro 동기화 완료");
