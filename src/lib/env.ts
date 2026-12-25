// 서버 연결 방식 — mock(기본 · 가짜 서버 msw · 캡처/검수용) | live(msw 끄고 같은 주소 /api/* 를 Worker 로)
export const API_LIVE = import.meta.env.VITE_API_MODE === "live";
export const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? "";
export const SUPABASE_PUBLISHABLE_KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ?? "";
