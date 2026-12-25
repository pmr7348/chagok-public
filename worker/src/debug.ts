// 개발용 로그인 확인 페이지 — DEV_TOOLS=1(로컬 .dev.vars)일 때만 열린다. 운영에서는 501
// 카카오 로그인 → 돌아오면 주소 # 의 세션으로 /api/auth/kakao · /api/me 를 불러 결과를 보여 준다
const HTML = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>차곡 로그인 확인 (개발용)</title>
<style>body{font:16px/1.6 system-ui,sans-serif;max-width:560px;margin:40px auto;padding:0 20px;color:#3a2410}
a.btn{display:inline-block;background:#fee500;color:#191600;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:700}
pre{background:#f6f1e7;padding:12px;border-radius:8px;white-space:pre-wrap;word-break:break-all}.ok{color:#1d7a3a}.bad{color:#b3261e}</style></head>
<body><h1>차곡 로그인 확인 <small>(개발용)</small></h1>
<p><a class="btn" href="/api/auth/kakao/start?next=/api/auth/debug">카카오로 로그인해 보기</a></p>
<div id="out"></div>
<script>
const out = document.getElementById("out");
const show = (t, c) => { const p = document.createElement("pre"); p.className = c || ""; p.textContent = t; out.appendChild(p); };
const q = new URLSearchParams(location.search);
if (q.get("login") === "error") show("로그인 실패: " + q.get("reason"), "bad");
const h = new URLSearchParams(location.hash.slice(1));
const token = h.get("access_token");
history.replaceState(null, "", location.pathname);
if (token) (async () => {
  show("✔ 세션 받음 (만료 " + new Date(Number(h.get("expires_at")) * 1000).toLocaleString() + ")", "ok");
  const auth = { Authorization: "Bearer " + token, "Content-Type": "application/json" };
  const r1 = await fetch("/api/auth/kakao", { method: "POST", headers: auth, body: JSON.stringify({ terms: true, privacy: true }) });
  show("POST /api/auth/kakao → " + r1.status + " " + await r1.text(), r1.ok ? "ok" : "bad");
  const r2 = await fetch("/api/me", { headers: auth });
  show("GET /api/me → " + r2.status + " " + await r2.text(), r2.ok ? "ok" : "bad");
})();
</script></body></html>`;

export const debugPage = (): Response =>
  new Response(HTML, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
