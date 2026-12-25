import react from "@vitejs/plugin-react";
import fs from "node:fs";
import { defineConfig, loadEnv, type Plugin } from "vite";

// 링크 공유 미리보기(OG) 기준 주소 — 운영 주소 한 곳. og:url · og:image 는 절대 주소여야 한다 (VITE_SITE_URL 로 바꿀 수 있다)
const SITE_URL = "https://chagok.pmr7348.workers.dev";
const OG_IMAGE_PATH = "/og.png";
const OG_IMAGE_SIZE = { width: 1200, height: 630 };

// <title> · meta · og · twitter 문구는 content.json 의 common.meta.* 에서 빌드 때 주입한다 (index.html 에 손으로 적지 않는다)
function metaTags(siteUrl: string): Plugin {
  const esc = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return {
    name: "inject-meta-tags",
    transformIndexHtml(html) {
      const content = JSON.parse(fs.readFileSync("design/03-rules/content.json", "utf8"));
      const c = content.common as Record<string, string>;
      const need = (k: string) => {
        if (!c[k]) throw new Error(`content.json common.${k} 없음`);
        return esc(c[k]);
      };
      const base = siteUrl.replace(/\/+$/, "");
      const tags = [
        `<title>${need("meta.title")}</title>`,
        `<meta name="description" content="${need("meta.description")}" />`,
        `<meta property="og:type" content="website" />`,
        `<meta property="og:site_name" content="${need("brand.name")}" />`,
        `<meta property="og:locale" content="ko_KR" />`,
        `<meta property="og:title" content="${need("meta.og-title")}" />`,
        `<meta property="og:description" content="${need("meta.og-description")}" />`,
        `<meta property="og:url" content="${base}/" />`,
        `<meta property="og:image" content="${base}${OG_IMAGE_PATH}" />`,
        `<meta property="og:image:type" content="image/png" />`,
        `<meta property="og:image:width" content="${OG_IMAGE_SIZE.width}" />`,
        `<meta property="og:image:height" content="${OG_IMAGE_SIZE.height}" />`,
        `<meta property="og:image:alt" content="${need("meta.og-image-alt")}" />`,
        `<meta name="twitter:card" content="summary_large_image" />`,
        `<meta name="twitter:title" content="${need("meta.og-title")}" />`,
        `<meta name="twitter:description" content="${need("meta.og-description")}" />`,
        `<meta name="twitter:image" content="${base}${OG_IMAGE_PATH}" />`,
      ];
      return html.replace("<!--META_TAGS-->", tags.join("\n    "));
    },
  };
}

// 개발 포트는 design/config.json 의 devPort 다 — /init(또는 scaffold --migrate-port)이 server.port 에 넣는다.
// strictPort: 다른 프로젝트가 그 포트를 쓰고 있으면 다른 번호로 옮기지 않고 오류 (capture 가 이 포트로 연다)
// VITE_API_MODE=live 이면 /api/* 를 Worker(wrangler dev)로 넘긴다 — mock(기본)에서는 msw 가 받는다
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const live = env.VITE_API_MODE === "live";
  return {
    server: {
      port: 5797,
      strictPort: true,
      proxy: live ? { "/api": { target: env.VITE_WORKER_ORIGIN || "http://localhost:8799", changeOrigin: false } } : undefined,
    },
    plugins: [react(), metaTags(env.VITE_SITE_URL || SITE_URL)],
  };
});
