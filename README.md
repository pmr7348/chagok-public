# 차곡

큰 목표를 세부목표와 체크리스트로 쪼개고, 이번 주 시간표에 차곡차곡 놓는 주간 계획 웹 앱입니다.

- 서비스: https://chagok.pmr7348.workers.dev
- 소개: https://chagok.pmr7348.workers.dev/intro

기획서(PRD) 한 장에서 시작해, 단계마다 자동 검사와 승인을 거쳐 실제 서비스까지 만들었습니다. 작업 틀은 [my-design-harness](https://github.com/pmr7348/my-design-harness)입니다.

## 구조

```
브라우저(React) ── /api/* ──▶ Cloudflare Worker ──▶ Supabase(인증 · Postgres · RLS)
```

| 폴더 | 내용 |
|---|---|
| `PRD.md` | 기획서 |
| `design/` | 화면 구조 · 디자인 규칙 · 문구 · 구현 기록 · 검수 결과 |
| `src/` | 앱 화면 (React · Vite · TypeScript · [SEED](https://github.com/daangn/seed-design)) |
| `src/mocks/` | 가짜 서버(msw) — 키 없이 모든 화면을 볼 수 있음 |
| `worker/` | API 서버 (Cloudflare Worker) |
| `supabase/` | 표 · 접근 권한(RLS) · 데이터베이스 함수와 시험 |
| `landing/site/` | 소개 페이지 원본 |

화면별 캡처는 `design/04-build/captures-by-screen/`에 있습니다.

## 실행

```bash
npm install
npm run dev      # http://localhost:5797 — 가짜 데이터, 키 필요 없음
```

화면 상태는 주소로 엽니다. 예: `http://localhost:5797/today?state=missed`

실제 서버에 연결하려면 자기 Supabase 프로젝트와 카카오 앱이 필요합니다.

1. `supabase/migrations/`를 번호 순서대로 적용합니다.
2. `.env.example`을 `.env.local`로, `worker/.dev.vars.example`을 `worker/.dev.vars`로 복사해 값을 채웁니다.
3. `worker/wrangler.jsonc`의 `YOUR_…` 값을 바꿉니다.

Worker 시험: `cd worker && npm install && npm test`

## 보안

- 비밀 키는 저장소에 없습니다. 운영 비밀값은 Cloudflare Secrets에만 둡니다.
- 운영 서버의 연결값은 예시값으로 바꿨습니다.
- 사용자 데이터 표에는 모두 RLS를 적용해 본인 데이터만 읽고 쓸 수 있습니다.
- 카카오에서는 닉네임만 요청합니다.

취약점 제보 방법은 [SECURITY.md](SECURITY.md)를 봐 주세요.

## 공개본에서 뺀 것

- 다른 서비스의 화면 캡처와 참고 이미지 (저작권). 분석 문서는 남아 있어 본문 속 일부 이미지 경로는 열리지 않습니다.
- 운영 작업 메모, 시안 코드, 측정 캡처, 지난 검수 이력, 홍보 영상 작업 파일
- 비공개 저장소의 커밋 이력

## 권리

코드는 열람용으로 공개하며 별도의 오픈소스 라이선스를 부여하지 않습니다. Pretendard · Jua · Fredoka · Nunito 폰트는 SIL Open Font License를, 그 밖의 외부 패키지는 각자의 라이선스를 따릅니다.
