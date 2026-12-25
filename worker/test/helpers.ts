// 테스트 도우미 — 진짜 Supabase 대신: 우리가 만든 ES256 키로 토큰을 서명하고, PostgREST 응답을 흉내 낸다
export const SUPABASE_URL = "https://test-project.supabase.co";
export const KID = "test-kid-1";

const b64url = (bytes: Uint8Array | string) => {
  const bin = typeof bytes === "string" ? bytes : String.fromCharCode(...bytes);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const utf8 = (s: string) => String.fromCharCode(...new TextEncoder().encode(s));

export async function makeKeys() {
  const pair = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"])) as CryptoKeyPair;
  const pub = (await crypto.subtle.exportKey("jwk", pair.publicKey)) as JsonWebKey;
  return { pair, jwk: { ...pub, kid: KID, alg: "ES256", use: "sig" } };
}

export async function signToken(key: CryptoKey, claims: Record<string, unknown>, header: Record<string, unknown> = { alg: "ES256", kid: KID, typ: "JWT" }) {
  const h = b64url(utf8(JSON.stringify(header)));
  const p = b64url(utf8(JSON.stringify(claims)));
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(`${h}.${p}`)));
  return `${h}.${p}.${b64url(sig)}`;
}

export const NOW = Date.parse("2026-12-22T03:00:00Z"); // 한국 시간 12/22(화) 정오
export const USER_ID = "11111111-1111-4111-8111-111111111111";
export const goodClaims = (over: Record<string, unknown> = {}) => ({
  sub: USER_ID,
  role: "authenticated",
  aud: "authenticated",
  iss: `${SUPABASE_URL}/auth/v1`,
  exp: Math.floor(NOW / 1000) + 3600,
  ...over,
});

export type Call = { method: string; url: string; body: unknown; headers: Record<string, string> };

/** PostgREST 흉내 — 프로필 한 줄과 RPC 결과를 갖고, 들어온 요청을 모두 기록한다 */
export function fakeSupabase(jwk: JsonWebKey, profile: Record<string, unknown>, opts: { rpc?: (fn: string, body: any) => Response } = {}) {
  const calls: Call[] = [];
  let jwksHits = 0;
  const fetcher = (async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = String(input);
    const method = init.method ?? "GET";
    const headers = Object.fromEntries(Object.entries((init.headers ?? {}) as Record<string, string>));
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    if (url.endsWith("/auth/v1/.well-known/jwks.json")) {
      jwksHits++;
      return Response.json({ keys: [jwk] });
    }
    calls.push({ method, url, body, headers });
    if (method === "GET" && url.includes("/rest/v1/profiles")) return Response.json([profile]);
    if (method === "PATCH") {
      Object.assign(profile, body);
      return new Response(null, { status: 204, headers: { "Content-Range": "0-0/1" } });
    }
    if (method === "POST" && url.includes("/rest/v1/rpc/")) {
      const fn = url.split("/rpc/")[1];
      return opts.rpc ? opts.rpc(fn, body) : Response.json({ next: "today" });
    }
    if (method === "POST") return new Response(null, { status: 201 });
    return new Response("not found", { status: 404 });
  }) as typeof fetch;
  return { fetcher, calls, jwksHits: () => jwksHits, profile };
}

export const baseProfile = () => ({
  id: USER_ID,
  nickname: "차곡이",
  week_start: "mon",
  week_start_prev: null,
  week_start_from: null,
  terms_agreed_at: null,
  onboarded_at: null,
  first_date: null,
});
