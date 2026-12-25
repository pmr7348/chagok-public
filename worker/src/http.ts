// 응답 · 오류 공통

/** 화면에 돌려줄 오류 — code 는 화면이 분기에 쓰는 짧은 이름 (예: session-expired) */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;
  constructor(status: number, code: string) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

export const json = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export const errorResponse = (e: unknown): Response => {
  if (e instanceof HttpError) return json({ error: e.code }, e.status);
  console.error(e);
  return json({ error: "server-error" }, 500);
};

/** 요청 본문(JSON) — 형식이 틀리면 400 */
export async function body<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new HttpError(400, "bad-request");
  }
}
