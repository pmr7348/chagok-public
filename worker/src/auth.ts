// 로그인 토큰(Supabase JWT) 확인 — Supabase 가 공개한 ES256 공개키(JWKS)로 서명을 검증한다. 외부 라이브러리 없이 WebCrypto 만 쓴다
import { HttpError } from "./http.ts";

export type Jwk = JsonWebKey & { kid?: string; alg?: string };
export type User = { id: string; token: string };

type Cache = { keys: Jwk[]; at: number };
let cache: Cache | null = null;
const TTL_MS = 10 * 60_000;

/** 공개키 목록 — 10분 동안 기억한다. 모르는 kid 가 오면(키 교체) 한 번 새로 받는다 */
async function jwks(supabaseUrl: string, fetcher: typeof fetch, force = false): Promise<Jwk[]> {
  if (!force && cache && Date.now() - cache.at < TTL_MS) return cache.keys;
  const res = await fetcher(`${supabaseUrl}/auth/v1/.well-known/jwks.json`);
  if (!res.ok) throw new HttpError(503, "auth-keys-unavailable");
  const body = (await res.json()) as { keys: Jwk[] };
  cache = { keys: body.keys ?? [], at: Date.now() };
  return cache.keys;
}
/** 테스트용 — 기억한 공개키를 비운다 */
export const resetJwksCache = () => {
  cache = null;
};

const b64urlBytes = (s: string): Uint8Array => {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
};
const b64urlJson = (s: string): Record<string, unknown> => JSON.parse(new TextDecoder().decode(b64urlBytes(s)));

/**
 * Authorization: Bearer <토큰> 을 확인하고 로그인한 사용자를 돌려준다. 없거나 틀리면 401.
 * 확인하는 것: 서명(ES256) · 만료 · 발급처(iss) · 대상(aud = authenticated)
 */
export async function requireUser(req: Request, supabaseUrl: string, fetcher: typeof fetch = fetch, now = Date.now()): Promise<User> {
  const header = req.headers.get("Authorization") ?? "";
  const m = /^Bearer\s+([\w-]+)\.([\w-]+)\.([\w-]+)$/.exec(header);
  if (!m) throw new HttpError(401, "no-session");
  const [, h, p, sig] = m;

  let head: Record<string, unknown>;
  let claims: Record<string, unknown>;
  try {
    head = b64urlJson(h);
    claims = b64urlJson(p);
  } catch {
    throw new HttpError(401, "bad-token");
  }
  if (head.alg !== "ES256") throw new HttpError(401, "bad-token");

  let keys = await jwks(supabaseUrl, fetcher);
  let jwk = keys.find((k) => k.kid === head.kid);
  if (!jwk) {
    keys = await jwks(supabaseUrl, fetcher, true);
    jwk = keys.find((k) => k.kid === head.kid);
  }
  if (!jwk) throw new HttpError(401, "bad-token");

  const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y }, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  const valid = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, b64urlBytes(sig), new TextEncoder().encode(`${h}.${p}`));
  if (!valid) throw new HttpError(401, "bad-token");

  const exp = typeof claims.exp === "number" ? claims.exp : 0;
  if (exp * 1000 <= now) throw new HttpError(401, "session-expired");
  if (claims.iss !== `${supabaseUrl}/auth/v1`) throw new HttpError(401, "bad-token");
  const aud = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!aud.includes("authenticated") || claims.role !== "authenticated") throw new HttpError(401, "bad-token");
  if (typeof claims.sub !== "string" || !claims.sub) throw new HttpError(401, "bad-token");

  return { id: claims.sub, token: `${h}.${p}.${sig}` };
}
