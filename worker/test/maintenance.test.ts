// 점검 중 — notices 에 진행 중인 점검이 있으면 로그인한 요청에 503 maintenance (QA C-18)
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { handleApi, resetMaintenanceCache } from "../src/api.ts";
import { errorResponse } from "../src/http.ts";
import { resetJwksCache } from "../src/auth.ts";
import { NOW, SUPABASE_URL, baseProfile, fakeSupabase, goodClaims, makeKeys, signToken } from "./helpers.ts";

const env = { ASSETS: {} as Fetcher, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: "sb_publishable_test", KAKAO_REST_KEY: "kakao-rest-key" };

async function setup(notices: () => Response) {
  const { pair, jwk } = await makeKeys();
  const sb = fakeSupabase(jwk, baseProfile());
  const token = await signToken(pair.privateKey, goodClaims());
  let asked = 0;
  const fetcher = (async (input: RequestInfo | URL, init?: RequestInit) => {
    if (String(input).includes("/rest/v1/notices")) {
      asked++;
      return notices();
    }
    return sb.fetcher(input, init);
  }) as typeof fetch;
  const call = async (path: string, now = NOW) => {
    const req = new Request(`https://chagok.test${path}`, { headers: { Authorization: `Bearer ${token}` } });
    const res = await handleApi(req, env, { fetcher, samples: { samples: [], similar: null }, now }).catch(errorResponse);
    return { status: res.status, body: (await res.json()) as any };
  };
  return { call, asked: () => asked };
}

beforeEach(() => {
  resetJwksCache();
  resetMaintenanceCache();
});

test("점검 중이면 503 maintenance · 안내는 끝나는 시각을 알린다", async () => {
  const { call } = await setup(() => Response.json([{ ends_at: "2026-12-22T05:00:00Z" }]));
  assert.deepEqual(await call("/api/me"), { status: 503, body: { error: "maintenance" } });
  assert.deepEqual((await call("/api/notice")).body, { kind: "maintenance", endTime: "14:00" });
});

test("점검이 없거나 확인에 실패하면 막지 않는다 · 30초 동안 한 번만 묻는다", async () => {
  const none = await setup(() => Response.json([]));
  assert.equal((await none.call("/api/me")).status, 200);
  assert.equal((await none.call("/api/me", NOW + 10_000)).status, 200);
  assert.equal(none.asked(), 1);
  await none.call("/api/me", NOW + 31_000);
  assert.equal(none.asked(), 2);
  resetMaintenanceCache();
  resetJwksCache();
  const broken = await setup(() => new Response("x", { status: 500 }));
  assert.equal((await broken.call("/api/me")).status, 200);
});
