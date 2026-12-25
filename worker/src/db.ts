// Supabase 데이터 접근 — 로그인한 사용자의 토큰으로 PostgREST 를 부른다. RLS 가 「내 데이터만」을 지킨다
import { HttpError } from "./http.ts";

export type Env = {
  ASSETS: Fetcher;
  SUPABASE_URL: string;
  SUPABASE_PUBLISHABLE_KEY: string;
  KAKAO_REST_KEY: string;
  /** 비밀 — 로컬은 .dev.vars, 운영은 wrangler secret */
  KAKAO_CLIENT_SECRET?: string;
  /** 비밀 — 탈퇴할 때 카카오 연결 끊기(앱 어드민 키). 없으면 연결 끊기를 건너뛰고 계정만 지운다 */
  KAKAO_ADMIN_KEY?: string;
  /** 비밀 — Supabase 비밀 키(service_role). 카카오 연결 끊기 알림으로 계정을 지울 때만 쓴다 */
  SUPABASE_SECRET_KEY?: string;
  /** 카카오 앱 id (공개 값) — 연결 끊기 알림이 이 앱 것인지 확인 */
  KAKAO_APP_ID?: string;
  /** "1" 이면 개발용 확인 페이지(/api/auth/debug)를 연다 — 로컬 .dev.vars 에서만 */
  DEV_TOOLS?: string;
};

export type Db = {
  /** GET /rest/v1/{path} — 목록 */
  select<T>(path: string): Promise<T[]>;
  /** PATCH /rest/v1/{path} — 바뀐 줄 수 */
  update(path: string, values: Record<string, unknown>): Promise<number>;
  /** POST /rest/v1/{table} — 넣기 (결과는 돌려받지 않는다) */
  insert(table: string, rows: Record<string, unknown> | Record<string, unknown>[]): Promise<void>;
  /** POST /rest/v1/rpc/{fn} — 데이터베이스 함수 */
  rpc<T>(fn: string, args: Record<string, unknown>): Promise<T>;
};

/** PostgREST 오류를 화면 오류로 — 입력 오류(22023 · 23xxx)는 400, 권한은 401/403, 그 밖은 502 */
async function fail(res: Response): Promise<never> {
  let code = "";
  try {
    code = ((await res.json()) as { code?: string }).code ?? "";
  } catch {
    // 본문 없음
  }
  if (res.status === 401 || code === "PGRST301" || code === "28000") throw new HttpError(401, "session-expired");
  if (res.status === 403 || code === "42501") throw new HttpError(403, "forbidden");
  if (code === "P0002") throw new HttpError(404, "not-found");
  if (code === "22023" || code.startsWith("23") || code === "22P02" || code === "22007" || code === "22008") throw new HttpError(400, "bad-request");
  console.error("supabase", res.status, code);
  throw new HttpError(502, "upstream-error");
}

export function makeDb(env: Env, token: string, fetcher: typeof fetch = fetch): Db {
  const base = `${env.SUPABASE_URL}/rest/v1`;
  const headers = (extra: Record<string, string> = {}) => ({
    apikey: env.SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
    ...extra,
  });
  return {
    async select<T>(path: string) {
      const res = await fetcher(`${base}/${path}`, { headers: headers() });
      if (!res.ok) await fail(res);
      return (await res.json()) as T[];
    },
    async update(path, values) {
      const res = await fetcher(`${base}/${path}`, { method: "PATCH", headers: headers({ Prefer: "return=minimal,count=exact" }), body: JSON.stringify(values) });
      if (!res.ok) await fail(res);
      const range = res.headers.get("Content-Range") ?? "";
      return Number(range.split("/")[1] ?? 0) || 0;
    },
    async insert(table, rows) {
      const res = await fetcher(`${base}/${table}`, { method: "POST", headers: headers({ Prefer: "return=minimal" }), body: JSON.stringify(rows) });
      if (!res.ok) await fail(res);
    },
    async rpc<T>(fn: string, args: Record<string, unknown>) {
      const res = await fetcher(`${base}/rpc/${fn}`, { method: "POST", headers: headers(), body: JSON.stringify(args) });
      if (!res.ok) await fail(res);
      return (await res.json()) as T;
    },
  };
}
