import content from "../../design/03-rules/content.json";

type Params = Record<string, string | number>;

function walk(node: unknown, parts: string[]): unknown {
  if (parts.length === 0) return node;
  if (!node || typeof node !== "object") return undefined;
  const obj = node as Record<string, unknown>;
  // content.json 은 "nav.label" 처럼 점이 든 키를 쓰기도 한다 — 긴 키부터 맞춰 본다
  for (let n = parts.length; n >= 1; n--) {
    const key = parts.slice(0, n).join(".");
    if (key in obj) {
      const found = walk(obj[key], parts.slice(n));
      if (found !== undefined) return found;
    }
  }
  return undefined;
}

function lookup(path: string): unknown {
  return walk(content, path.split("."));
}

/** design/03-rules/content.json 을 경로 키로 읽는다. 없는 키면 콘솔 오류 + 키 문자열 그대로 */
export function t(key: string, params?: Params): string {
  const raw = lookup(key);
  if (typeof raw !== "string") {
    console.error(`[content] 없는 키: ${key}`);
    return key;
  }
  if (!params) return raw;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => (name in params ? String(params[name]) : `{${name}}`));
}

/** 키가 있는지만 확인 (선택 문구용) */
export function has(key: string): boolean {
  return typeof lookup(key) === "string";
}
