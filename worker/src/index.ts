// 차곡 Worker — /api/* 는 진짜 서버로 답하고, 그 밖의 주소는 화면 파일(정적 자산)을 보낸다
import { handleApi } from "./api.ts";
import type { Env } from "./db.ts";
import { errorResponse } from "./http.ts";
import { SAMPLE_GOALS, SIMILAR } from "../../src/mocks/data/onboarding.ts";

const samples = { samples: SAMPLE_GOALS, similar: SIMILAR };

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(req, env, { samples });
      } catch (e) {
        return errorResponse(e);
      }
    }
    return env.ASSETS.fetch(req);
  },
} satisfies ExportedHandler<Env>;
