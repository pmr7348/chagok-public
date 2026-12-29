import { useCallback, useEffect, useState } from "react";
import { API_LIVE, SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "./env.ts";
import { clearSession, getSession, saveSession } from "./session.ts";

export class ApiError extends Error {
  status: number;
  /** live 서버가 돌려주는 오류 본문 { error: code } */
  code?: string;
  constructor(status: number, code?: string) {
    super(`API ${status}`);
    this.status = status;
    this.code = code;
  }
}

const EXPIRED_CODES = new Set(["no-session", "session-expired", "bad-token"]);

/** 세션을 지우고 「로그인이 끝났어요」 안내로 보낸다 (처음부터 다시 그려 상태를 비운다 · QA C-17) */
function expire(reason: string): never {
  clearSession();
  location.replace(`/notice?reason=${encodeURIComponent(reason)}`);
  throw new ApiError(401, reason);
}

let refreshing: Promise<boolean> | null = null;
/** Supabase 에서 세션 갱신 — 성공하면 새 토큰을 저장한다 */
function refreshSession(): Promise<boolean> {
  refreshing ??= (async () => {
    const cur = getSession();
    if (!cur) return false;
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_PUBLISHABLE_KEY },
        body: JSON.stringify({ refresh_token: cur.refresh }),
      });
      if (!res.ok) return false;
      const j = (await res.json()) as { access_token?: string; refresh_token?: string; expires_at?: number; expires_in?: number };
      if (!j.access_token || !j.refresh_token) return false;
      saveSession({ access: j.access_token, refresh: j.refresh_token, expiresAt: j.expires_at ?? Math.floor(Date.now() / 1000) + (j.expires_in ?? 3600) });
      return true;
    } catch {
      return false;
    }
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** 점검 중(503 maintenance)이면 점검 안내로 — 안내의 [새로고침]이 보던 화면으로 돌아올 수 있게 주소를 함께 둔다 (QA C-18) */
async function orMaintenance(res: Response): Promise<Response> {
  if (res.status !== 503) return res;
  const code = ((await res.clone().json().catch(() => null)) as { error?: string } | null)?.error;
  if (code !== "maintenance") return res;
  if (location.pathname !== "/notice") location.replace(`/notice?reason=maintenance&from=${encodeURIComponent(location.pathname + location.search)}`);
  // 화면을 옮기는 중이므로 이 요청은 끝내지 않는다 (오류 화면이 잠깐 비치지 않게)
  return new Promise<Response>(() => {});
}

/** 모든 /api 요청의 입구 — 점검을 가리고, live 에서는 Authorization 을 붙이고 만료 · 401 을 처리한다 */
async function apiFetch(url: string, init: RequestInit = {}, retried = false): Promise<Response> {
  if (!API_LIVE) return orMaintenance(await fetch(url, init));
  let s = getSession();
  // 만료 1분 전이면 미리 갱신
  if (s && s.expiresAt * 1000 - Date.now() < 60_000) {
    if (!(await refreshSession())) expire("session-expired");
    s = getSession();
  }
  const headers = new Headers(init.headers);
  if (s) headers.set("Authorization", `Bearer ${s.access}`);
  const res = await orMaintenance(await fetch(url, { ...init, headers }));
  if (res.status === 401) {
    const code = ((await res.clone().json().catch(() => null)) as { error?: string } | null)?.error;
    if (code && EXPIRED_CODES.has(code)) {
      if (!retried && code !== "no-session" && (await refreshSession())) return apiFetch(url, init, true);
      expire(code);
    }
  }
  return res;
}

async function failOf(res: Response): Promise<ApiError> {
  const code = API_LIVE ? ((await res.json().catch(() => null)) as { error?: string } | null)?.error : undefined;
  return new ApiError(res.status, code);
}

export async function getJson<T>(url: string): Promise<T> {
  const res = await apiFetch(url);
  if (!res.ok) throw await failOf(res);
  return (await res.json()) as T;
}

export async function send(method: "POST" | "PUT" | "PATCH" | "DELETE", url: string, body?: unknown): Promise<unknown> {
  const res = await apiFetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw await failOf(res);
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}

// 이동 직전에 미리 받아 둔 응답 — 이동한 화면이 뼈대 없이 바로 그리고, 뒤에서 다시 불러와 맞춘다 (잠깐만 유효)
const primed = new Map<string, { at: number; data: unknown }>();
const PRIME_TTL = 4000;
export async function prime(urls: string[]): Promise<void> {
  await Promise.all(
    urls.map((u) =>
      getJson<unknown>(u)
        .then((data) => void primed.set(u, { at: Date.now(), data }))
        .catch(() => undefined),
    ),
  );
}
function primedData<T>(url: string | null): T | null {
  const hit = url ? primed.get(url) : undefined;
  return hit && Date.now() - hit.at < PRIME_TTL ? (hit.data as T) : null;
}

export type Fetched<T> = {
  data: T | null;
  error: boolean;
  /** 실패한 응답의 상태 코드 (연결 실패면 null) — 404 는 「없는 것」으로 따로 안내한다 */
  status: number | null;
  loading: boolean;
  reload: () => void;
  set: (next: T | ((prev: T) => T)) => void;
};

/** GET 한 번 + 다시 불러오기. 응답(지연 · 오류 코드)만 보고 화면이 상태를 그린다 */
export function useFetch<T>(url: string | null): Fetched<T> {
  const [data, setData] = useState<T | null>(() => primedData<T>(url));
  const [error, setError] = useState(false);
  const [status, setStatus] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (url === null) {
      setData(null);
      setLoading(false);
      return;
    }
    let alive = true;
    setLoading(true);
    setError(false);
    getJson<T>(url)
      .then((d) => {
        if (alive) {
          setData(d);
          setLoading(false);
        }
      })
      .catch((e) => {
        if (alive) {
          setStatus(e instanceof ApiError ? e.status : null);
          setError(true);
          setLoading(false);
        }
      });
    return () => {
      alive = false;
    };
  }, [url, tick]);

  const reload = useCallback(() => setTick((n) => n + 1), []);
  const set = useCallback((next: T | ((prev: T) => T)) => {
    setData((prev) => (typeof next === "function" ? (next as (p: T) => T)(prev as T) : next));
  }, []);
  return { data, error, status, loading, reload, set };
}
