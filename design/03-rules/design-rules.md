---
status: confirmed
seedVersion: 2.6.1
---
# 디자인 규칙 (SSOT)

- **수정 라운드 57 (사용자 요청 QA 개선 묶음 2026-12-27 · 26절 신설)**: 주간 격자 겹쳐 쌓기(rv-49) 폐지 · today 빈 날 카드 · phone 새싹 자리 · 편집 시트 세 모양 · 놓기 FlipFly · 폼 시트 내용 높이 · 설정 세 묶음 등. 어긋나는 옛 문장은 그 자리에서 고치고 26절을 가리킨다 — **값이 다르면 26절이 이긴다**. 새 Custom 없음. 승인(G3)은 묶음 끝에 사용자가 한다. status 줄은 이 에이전트가 바꾸지 않았다.
- **승인 뒤 다듬기 · 생동감 묶음 (사용자 요청 2026-12-24 · 25절 신설 · 모션 · 인터랙션 15개 확장)**: 10절 모션 문장 · 7절 100% 줄 · 9절 그림자 줄 · 17절 11 · 18.4 · 24.3 ② · 24.5 · 23.1 의 「애니메이션 없음 · 시차 없음 · 3D 움직임 없음」 문장을 25절에 맞춰 고침. 새 Custom 4개(`MotionPage` · `SproutGrowth` · `FlipFly` · `RowCollapse`) · 새 그래픽 소스 `motion-sprout-stage1~3.svg`. 이 묶음 동안 status 는 사용자가 정한 대로 두고 이 에이전트는 바꾸지 않는다(확정은 사용자만).
- **수정 라운드 37 (G2 재승인 · week-picker.gap-year 필수 상태 추가 · 24.4 한정)**: seed-map 에 gap-year 칸 추가(default 와 같은 매핑) · 연도 탭 규칙을 flows 1g 의 「카드가 하나라도 생기는 해」 기준으로 맞춤 · gap-year 한 줄 추가. 새 컴포넌트 · 토큰 없음. 이 라운드 동안 status 는 draft 이며 확정은 사용자만 한다.
- **수정 라운드 35 (최종 검수 라운드 25 · Minor rv-133 · 24.3 week-picker 한정)**: 월 카드 머리 값 없음 조건을 「계산할 주 0개(끝난 주가 없거나 끝난 주에 모두 예정이 없을 때)」로 고치고 값 자리 문구는 두 경우에 맞는 한 가지(`month-rate-none` · 키 그대로) · 모든 주가 점선인 달은 월 카드를 그리지 않는다는 줄 추가. 새 상태 없음. 이 라운드 동안 status 는 draft 이며 확정은 사용자만 한다.
- **수정 라운드 34 (최종 검수 라운드 24 · 남은 Minor rv-130 · rv-131 · rv-132 · 24.4 week-picker 한정)**: ① 비활성 이유 줄 조건을 상태 이름이 아니라 「이미 그 주를 보고 있어서 비활성」으로(year-loading · error 포함) ② 월 평균 없음 머리 = 라벨 「평균 달성률」 유지 + 값 자리 한 가지 문구(`month-rate-none`) · `month-rate-none-label` 은 낭독 전용 ③ long-history = 긴 기록으로 복귀 · 「기본 주만 있는 해」는 `default?week={gap-week}` 칸이 맡음. 새 상태 없음. 이 라운드 동안 status 는 draft 이며 확정은 사용자만 한다.
- **수정 라운드 33 (최종 검수 라운드 23 · rules-builder 지적 rv-127 · rv-124 · rv-128 · 24.4 week-picker 한정)**: ① 점선 칸(기록 없는 주) 글자 yellow-700(4.12 : 1) → `--seed-color-fg-neutral-muted`(흰 6.41 : 1) · 대비 예외 철회 ② 지금 보는 주 선과 칸 면 사이 흰 틈 2 → 4(`outline-offset: var(--seed-dimension-x1)` · 새 글자 없음) ③ [이번 주로] 비활성 이유 한 줄을 화면에 보이게(기존 키 `week-picker.*.current-reason-same` 그대로). 새 문구 키 없음. 이 라운드 동안 status 는 draft 이며 확정은 사용자만 한다.

- 기준 방향: **A 「종이 상자」 + B 「쌓이는 칸」의 칸 쌓기 모티프 (혼합안)** — 사용자 선택 2026-12-15 (`direction.md`). 미선택 안(B · C · D) 값은 이 문서에 없다.
- 글꼴은 **Pretendard Variable**(자체 포함 웹폰트 · `--seed-font-family` 첫 순위로 재지정, 4절).
- 값은 모두 SEED 토큰 이름이다. 직접값(#RRGGBB · px)을 적지 않는다. 4px 배수 외의 치수는 `calc(var(--seed-dimension-x1) * N)` 으로 쓴다 (예: 열 폭 72 = x1 × 18). 근거 태그 · 출처는 각 줄 끝.
- config.json 에 `layout`(고정 치수)이 없어 `--layout-…` 변수는 쓰지 않는다. 아래 치수는 A 시안 기준값(레일 64 · 트레이 176 · 행 56)과 SEED 토큰이다 — flows.md 의 옛 값(56 · 184 · 40)과 다르며 A 값이 우선이다 (17절 10).
- 이 문서의 서비스명 '차곡'은 사용자 확인으로 **가칭 그대로 진행**한다 (바뀌면 문구 · 로고만 교체).
- **수정 라운드 32 (G2 재승인 2026-12-21 · 사용자 승인: 주 고르기 풀 페이지 월 카드 격자 + 목표 분야별 아이콘)**: 새 글리프 health · study · life · goal(깃발) = 탭 전용 · target(과녁) = 기타(13.3 · 24.1 · 24.2) · 분야 고르기 칩 줄 · 한 줄 요약 · 선택 창 · 필수 안내 · 분야 이름(24.3) · 돌아볼 주 고르기 week-picker 월 카드(24.4~24.7, 23.2 시트 폐지) · rv-110 21절 옛 값 정리. 이 라운드 동안 status 는 draft 이며 확정은 사용자만 한다.
- **수정 라운드 2 · 시각 품질 정리 (사용자 결정 2026-12-15, `ref:focustown` 원리만 참고)**: 굵은 선 · 바닥 그림자는 화면당 주인공 2개에만(1.1) · 글자색 3단 위계(5절) · 목록은 행마다 둥근 칸(3절 · 9절) · 숫자 표시 글꼴(4절) · 새 로고(1.2) · 작은 아이콘 2D 글리프(13.3). 바뀐 절은 17절 끝 목록. Focustown 의 캐릭터 · 장면 · 아이콘 모양은 베끼지 않는다.

## 1. 브랜드 모티프 — 종이 상자 + 쌓이는 칸 (`ref:focustown` · `pyramid-5` · `law:심미적 사용성 효과`)
- **종이 상자(주인공만)**: 크림 바탕 위에 **화면당 주인공 카드 한 장**만 흰 면 + 갈색 2px 테두리 + 바닥 가장자리(블러 없는 단색 그림자)로 상자처럼 놓인다. 나머지 카드 · 행 · 칸은 상자가 아니라 **명도 층 + 연한 베이지 1px 선**으로 구역을 나눈다(1.1). 화면의 감정 자리에는 3D 클레이 소재 한 점.
- **쌓이는 칸**: 칸 = 할 일 한 번. 칸이 아래에서 위로 쌓인다 → **로고 마크 · 요일 띠**가 이 모양을 쓴다. 정사각 칸 · 모서리 `--seed-radius-r1` · 선 `--seed-dimension-x0_5` · 칸 사이 `--seed-dimension-x1`(소형은 `--seed-dimension-x0_5`). 막대그래프처럼 늘이지 않는다 — 칸 영역 높이는 칸 5개 분으로 고정하고 칸은 아래에서부터 채운다.
- **로고 마크**(Custom `BrandMark`): 진갈색 둥근 판 위 칸 3개(2+1 쌓기) + 새싹 — 규격은 **1.2절**. 칸이 줄어드는 막대로 읽히던 3·2·1 계단은 쓰지 않는다. 로고타입 '차곡'은 1.2절의 표시 글꼴 후보(확정 전에는 `--seed-font-size-t7` bold Pretendard).
- **링은 달성률에만**: 오늘 달성률 · 목표별 달성률은 링(Custom `AchievementMeter`), 요일 띠는 칸 쌓기(Custom `WeekStrip`). 한 화면에서 링과 칸이 서로의 역할을 대신하지 않는다.
- 칸 · 링은 숫자를 항상 병기한다 (칸 색만으로 의미를 전하지 않음, `usability:정확성`).

### 1.1 굵기 · 명도 층 위계 — 주인공 2개만 굵게 (수정 라운드 2 · `ref:focustown` · `ui-detail:F` · `ui-detail:H` · `pyramid-5` · `law:폰 레스토르프 효과` · source `ui-detail:F`/`llm-inferred`)
원리: 두께감(굵은 선 + 바닥 그림자)은 **눈이 먼저 가야 할 것에만** 준다. 모든 상자가 굵으면 아무것도 주인공이 아니다.
1. **굵은 선 = `--seed-dimension-x0_5`(2px) `--seed-color-palette-yellow-800` + 바닥 가장자리(`--seed-dimension-x1` 단색 그림자) 한 벌**. 화면당 **그 화면의 주 카드 1개 + 주 버튼 1개**에만 쓴다.
2. 그 밖의 모든 것 — 나머지 카드 · 목록 행 · 화살표(이전 · 다음) 버튼 · 아바타 원 · 탭 선택 표시 · 보조 버튼 · 칩 · 입력칸 바깥 — 은 **굵은 진갈색 선을 쓰지 않는다**. 구역은 아래 둘 중 하나로 나눈다.
   - **명도 층**(선 없음 · 주로 쓴다): 층 0 바탕 `--seed-color-palette-yellow-100` → 층 1 면(카드 · 행 칸) `--seed-color-palette-gray-00` → 층 2 안쪽 칸(칸 쌓기 영역 · 시간 칸 · 입력 안 · 목록 안의 목록) `--seed-color-palette-yellow-100`. 층 사이를 눈으로 구분할 만큼 벌리려고 층 1 은 흰색(바탕과 흰색 사이에는 토큰 한 단계가 없어 색 섞기를 쓰지 않았다)을 쓴다.
   - **연한 베이지 1px 선**(면이 바탕과 구분이 약할 때): `calc(var(--seed-dimension-x0_5) / 2)` `--seed-color-palette-yellow-300`(흰 면 위 1.35 : 1 · 장식이라 대비 요건 없음). **누르는 칸**(행 전체 누름 · 보조 버튼)은 선 대신 면 `--seed-color-palette-yellow-200` 이나 눌림 표시로 눌러진다는 것을 보이고, 조작 칸이 입력칸이면 11.4(1px `--seed-color-palette-yellow-700` 4.1 : 1).
3. **주인공 표(화면별 — 굵은 선 · 바닥 그림자를 받는 것)**:
| 화면 | 주 카드(1) | 주 버튼(1) |
|---|---|---|
| today | 오늘 달성률 링 카드 | (주 행동이 항목 체크라 버튼 없음 — 카드만) |
| week-plan | 주간 격자 | 그 상태의 화면 주 버튼 1개(예: [이번 주 계획 확인]). 트레이 카드 안 [놓기]는 보조 무게(neutralWeak small)라 주 버튼이 아니다 |
| goal-list | (없음 — 행 전부 층 1 칸) | 하단 [저장] 이 있을 때만 |
| goal-detail | 목표 머리 요약 카드 | 하단 [저장] 이 있을 때만 |
| review | 지난 주 달성률 링 카드 | [다음 주 계획 시작] |
| month-view | 월 격자 | [그날 보기] |
| start · notice | 가운데 카드(`SurfacePanel` hero) | 주 행동 버튼 |
| settings · withdraw · terms · past-goals | (없음) | 그 화면 주 행동 하나 |
| week-picker (수정 라운드 32 · 24.4) | 「지금 보는 주 칸」 하나(2px `--seed-color-palette-carrot-1000` 선 · **바닥 그림자 없음**) · 월 카드 · 연도 탭 · 범례는 층 1 · 1px 베이지 | 없음(칸 탭이 바로 적용 · [이번 주로]는 보조 `neutralWeak`) |
4. **오늘 열 · 오늘 날짜 표시**는 굵은 선이 아니라 면 `--seed-color-palette-yellow-200` + 날짜 칸 `--seed-color-palette-carrot-1000` 채움(11.1 의 꽉 찬 갈색 예외)으로 한다. 탭 바 · 레일의 **현재 탭**은 선 없이 **밝은 면 알약**(`--seed-color-palette-gray-00`, 탭 바 면 yellow-200 위) + 라벨 bold carrot-1000 + 아이콘 on 상태(13.3)로 한다 (기존 갈색 2px 알약 테두리 폐지).
5. 예외(작은 점 · 일시적 표시만, 굵은 선이 아님): 키보드 **포커스 링** 2px `--seed-color-palette-carrot-1000` · 색 견본 선택 링(5절) · 선택지 체크 표시(11.1). 이 목록 밖 2px 진갈색 선은 위반이다.
6. 주 버튼은 한 화면 한 개 규칙(12절)과 같다. 주 카드와 주 버튼이 한 화면에서 가까이 붙으면 둘 중 버튼이 먼저 눈에 들어와야 한다(`ui-detail:F`).

### 1.2 로고 마크 규격 (수정 라운드 2 · 사용자 확정 · `ref:focustown` · `pyramid-5` · source `custom-spec`)
- **자산**: `src/assets/brand/logo-mark.svg`(컬러) · `logo-mark-mono.svg`(한 가지 색). 앱 아이콘형: **선 없음**. (이전 버전 파일은 쓰지 않는다 — 폴더에 없음)
- **구성(viewBox 48)**: 진갈색 `--seed-color-palette-carrot-1000` 둥근 판(모서리 13/48) 위에 칸 3개(2+1 쌓기: 왼쪽 위 크림 `--seed-color-palette-yellow-100` · 왼쪽 아래 노랑 `--seed-color-palette-yellow-300` · 오른쪽 아래 크림 yellow-100, 칸 14/48 · 칸 사이 2/48 · 칸 모서리 3.5/48) + 오른쪽 위 빈 자리에서 자라는 연두 새싹(줄기 + 잎 2장 · 연두 `#b5d65a` · `#91b63f` 는 SVG 안 값이라 SEED 토큰 밖 · 코드 hex 아님 · `needsUserConfirm`). 크림 바탕 위에서 판 ↔ 바탕 14 : 1.
- **크기**: 24 · 32 · 40 · 48 · 96 만 쓴다 — mobile 화면 머리 **32**(위 이름 줄 높이에 맞춤) · tablet 레일 맨 위 **40** · 시작 · 안내 화면 **48** · 시작 화면 hero 로고 **96**. 칸 사이가 24px 에서 1px 이라 **24 가 최소**다. 24 미만 자리(파비콘 · 알림 아이콘)에는 마크를 줄여 쓰지 않고 `logo-mark-mono.svg` 를 판만 크게 쓴다. 24 에서 칸 사이 · 새싹이 뭉치지 않는지는 캡처로 확인한다.
- **여백(안전 영역)**: 마크 한 변의 1/4 이상을 사방에 비운다(머리 32 → 8, 레일 40 → 10). 로고타입과의 간격은 마크 한 변의 1/4 에 가장 가까운 4 배수(머리 `--seed-dimension-x2`).
- **색 규칙**: 컬러판은 크림 · 흰 바탕에서만. 한 가지 색판(`mono`)은 진갈색 바탕 · 인쇄 · 토스트 면 등 컬러가 번지는 자리. 마크 위에 글자 · 선 · 그림자를 얹지 않는다. 마크를 늘이거나 칸 색을 바꾸지 않는다.
- **로고타입 '차곡'**: **둥근 한글 표시 글꼴 후보 — Jua**(주아, SIL OFL 1.1 · npm `@fontsource/jua` · 본문 글꼴 아님, 로고타입 · 시작 화면 한 줄 약속 제목 한 곳만). 대체 후보: Gaegu 는 손글씨라 제외, 필요하면 Dongle(OFL). **확정은 표시만 — 사용자 확인 전까지 Pretendard bold 로 둔다** (`needsUserConfirm`, 로고타입 이미지(SVG 윤곽선)로 바꿀지는 설치 전에 정한다). 변수 이름 `--op-font-brand`. 크기 `--seed-font-size-t7`(머리) · `--seed-font-size-t10`(시작).

## 2. 레이아웃 (`prd` · flows 「tablet 레이아웃 원칙」 · `config`)
| 항목 | 규칙 |
|---|---|
| 전환 지점 | 창 너비 **640** 하나만 쓴다 (mobile < 640 ≤ tablet). 크기별 진입 파일 · 분기 금지 — 한 화면이 너비에 따라 배치를 바꾼다 |
| mobile 360 | 한 열 · 좌우 여백 `--seed-dimension-x5` · 하단 탭 바(4탭, 위 모서리 `--seed-dimension-x5` 둥글게, 현재 탭은 선 없는 밝은 면 알약 — 1.1 · 아이콘은 13.3 2D 글리프 탭 아이콘 on/off) · 탭 화면 머리는 두 줄(윗줄 = 로고 마크 32 + 로고타입 또는 화면 이름 + 아바타(2D 글리프 계정 아이콘 40, 선 없음), 아랫줄 = 조작 묶음) |
| mobile 머리 · 탭 바 높이 (사용자 결정 2026-12-16 · 세로가 크다는 지적 · `usability:미니멀리즘` · `law:피츠의 법칙`) | **머리 윗줄 총 56** = 위 여백 `--seed-dimension-x3`(12) + 내용 줄 `calc(var(--seed-dimension-x1) * 11)`(44, 아바타 40 수용 · 이전 `--seed-dimension-x14` 56 에서 줄임). **탭 바 총 60**(+ 안전 영역 `env(safe-area-inset-bottom)` 그대로 더함) = 위아래 여백 각 `--seed-dimension-x1`(4) + 탭 높이 `calc(var(--seed-dimension-x1) * 13)`(52, 터치 44 이상 유지 · 이전 56). 탭 안: 아이콘 `--seed-dimension-x6`(24) + 간격 `--seed-dimension-x0_5` + 라벨 `--seed-font-size-t2`(위아래 안쪽 여백 `--seed-dimension-x1`). 탭 사이 간격 `--seed-dimension-x1` · 알약 `--seed-radius-full` 그대로. 탭 바 높이는 계속 `--appnav-height` 로 내보내 토스트 위치(11.3)가 따라가게 한다. 본문 아래 여백(`calc(var(--seed-dimension-x1) * 22 …)`)은 탭 바 60 + 안전 영역 + `--seed-dimension-x6` 로 맞춘다. tablet 레일(64 · 아이콘 28)은 이 결정 대상이 아니라 그대로 |
| tablet 820 | 왼쪽 레일 `--seed-dimension-x16`(64) + 콘텐츠. 콘텐츠 좌우 여백 `--seed-dimension-x8` · 위 `--seed-dimension-x10`. 레일 라벨 `--seed-font-size-t1` · letter-spacing -0.02em · 한 줄. 레일 맨 위 로고 마크 40 · 맨 아래 아바타 |
| 데스크톱 | tablet 배치를 가운데 정렬 (`prd` 가정). 콘텐츠 최대 폭은 tablet 폭(820)을 넘기지 않는다 |
| today (mobile) | 순서: 머리(제목 + 3D 한 점) > 오늘 달성률 링 카드 > 오늘 할 일 > 이번 주(칸 쌓기 요일 띠는 할 일 아래) > 목표별 달성률. 첫 화면(탭 바 제외)에 체크 행 4개 이상. **today.missed (사용자 결정 2026-12-16)**: 놓친 일 묶음 전체는 오늘 할 일 아래(구현 위치)에 두고, 달성률 카드 바로 아래 · 「오늘 할 일」 위에 **놓친 일 한 줄 요약 행**(Custom `MissedSummaryRow`)을 둔다. 누르면 아래 놓친 일 묶음으로 스크롤한다(새 겹침 화면 없음 · 계약 변경 없음). 모양: 얇은 한 줄 · 면 `--seed-color-palette-yellow-200`(약한 배경) · 굵은 선 · 그림자 없음(1.1) · 놓침 점 · 오른쪽 chevron `--seed-color-palette-yellow-700`(놓침 색 계열) · 글자 `--seed-color-palette-yellow-900`(대비) · 모서리 `--seed-radius-r3` · 높이 최소 `--seed-dimension-x12`(48 ≥ 터치 44). 요약 행이 있어도 첫 화면 체크 행 4개 이상을 유지한다. 문구 키 `today.missed.missed-summary`(보이는 글) · `today.missed.missed-summary-aria`(낭독). 주 버튼이 아니라 보조 무게. **수정 라운드 57**: 빈 날은 「오늘 할 일」 자리의 카드 · 모두 완료 메달 카드는 할 일 목록 아래(26.2 가 정본) |
| today (tablet) | 머리 한 줄(3D 한 점 + 제목 · 오늘 달성률 카드) 아래 2단. 단 사이 `--seed-dimension-x6`, 위 머리 ↔ 단 `--seed-dimension-x12`. 왼쪽 = 오늘 할 일 · 오른쪽 = 이번 주(칸 쌓기) → 목표별 달성률. **왼쪽 열 순서는 phone 과 같다 (사용자 결정 2026-12-27 · 수정 라운드 59)**: 「오늘 할 일」 제목 → 체크 행 → 놓친 일 묶음(위 간격 `x6` · 아래 0). 놓친 일이 많아도 오늘 할 일이 첫 화면에 보이게 한다. 오늘 할 일이 0개인 빈 날만 놓친 일이 먼저다(A-14 · 26.2). **목표별 달성률은 tablet 에서 가로 3칸**(링 `--seed-dimension-x18` → 이름 → 이번 주 n/m, 칸 사이 `--seed-dimension-x0_5` 구분선)으로 접어 오른쪽 열 끝이 왼쪽 목록 끝 근처(≈ 화면 높이 62~67%)에 오게 한다. 아래 3분의 1은 비어도 두 열이 함께 끝나 자연스럽다 (`ui-detail:M`). **머리 제목은 한 줄 · 왼쪽 기준선 (rv-13 · `ui-detail:G`)**: 「12월 16일 수요일」처럼 날짜 + 요일을 `white-space: nowrap` 한 줄로 두고 모든 상태(default · missed · past-week-day · all-done)에서 콘텐츠 왼쪽 선에서 시작한다 (all-done 에서 오른쪽으로 뜨지 않음). 3D 한 점은 제목 오른쪽 고정 폭 칸(`calc(var(--seed-dimension-x1) * 40)`)에 두어 3D 유무 · 크기가 제목을 밀지 않는다. 한 줄에 안 들어가면 3D 칸을 `calc(var(--seed-dimension-x1) * 32)` 로 먼저 줄이고 제목은 줄바꿈하지 않는다. **목표별 3칸의 링은 칸 맨 위 같은 높이**(칸 안 `align-items: start` · 이름 자리는 t5 두 줄 높이 `calc(var(--seed-line-height-t5) * 2)` 를 예약)에 놓아 이름이 한 줄이어도 링이 내려가지 않는다 (rv-13 · `ui-detail:D`) |
| week-plan (tablet) | (머리에 큰 원 배지 · 보조 줄 없음 — mobile 과 같음) 레일 64 + 안쪽 여백 12 + 트레이 칸 `--seed-dimension-x1 × 44`(176) + 사이 12 + 격자 544 + 바깥 12 = 820. 격자 = 시간 라벨 열 40 + 요일 열 7 × 약 72. **행 높이 tablet `calc(var(--seed-dimension-x1) * 15)`(60) · mobile `--seed-dimension-x14`(56)** · 시간 07~22 · 맨 위 「시간 미정」 줄(굵은 선 없음 — 아래 1px 연한 구분선 `--seed-color-palette-yellow-300` 만으로 07:00 와 구분, 1.1). 요일 열 머리 = 요일 · 날짜 · n/m + **소형 칸 쌓기**. 트레이 칸 아래 「이번 주 요약」 카드(링 + 배치 · 완료 · 놓침 + 목표별). 시트가 열려도 격자 폭은 그대로(트레이 칸에서 교체). **수정 라운드 57**: 위 행 높이는 **최소 높이**다 — 같은 칸에 둘 이상이면 줄이 늘어나 위아래로 쌓인다(26.1) |
| week-plan (mobile) | 머리 = **윗줄만**(로고 마크 + 「주간 계획」 + 아바타). 이전의 큰 원 배지(week 글리프 64)와 「이번 주 · 배치한 칸 기준」 보조 줄은 **없앤다**(의미가 약함 — 기간은 [<] 기간 [>] 줄이 말하고, 「완료/배치」 뜻은 격자 머리 캡션이 말한다) → [주][월] + [오늘] → [<] 기간 [>](이전 · 다음 버튼은 선 없는 면 `--seed-color-palette-yellow-200` 원, 1.1) → 요일 띠 → 트레이(**가로 스크롤, 카드 폭 `calc(var(--seed-dimension-x1) * 62)` 이고 오른쪽 끝 카드 한 장을 반쯤 보여 스크롤을 알린다 — 잘림이 아니라 의도다. 카드 오른쪽 바깥 여백은 화면 가장자리까지 이어지게(`scroll-padding`)하고 **카드 단위로 멈춘다(`scroll-snap-type: x mandatory` · 카드 `scroll-snap-align: start` — 20절 rv-88)** 카드 본체의 바닥 가장자리 · 테두리는 잘리지 않게 위 · 아래 padding `--seed-dimension-x1` 을 둔다**. 트레이 카드는 층 1 칸 + 1px 선(주인공 아님, 1.1). **트레이 카드 안 [놓기]는 주 버튼이 아니라 SEED `ActionButton` `neutralWeak` `small`(보조 무게 — 굵은 선 · 갈색 채움 없음, 1.1 · 사용자 지시)**. 화면 주 버튼은 별도 1개 규칙을 유지한다(12절)) → 하루 1열 격자(빈 시간 접힘 · 줄 높이 늘림 · 현재 시각선 26.1) → 범례. 끌어 놓기는 쓰지 않음 (탭 → 시트가 기본) |
| **8일 전환 주 (pc-55)** | 열 폭 72 를 줄이지 않는다. 8열이 되면 격자 영역만 **가로 스크롤**하고 시간 라벨 열은 sticky(왼쪽 고정), 트레이 칸 · 머리는 고정. 스크롤이 있다는 것은 오른쪽 끝 열이 잘려 보이게 해 암시한다 (`usability:행동유도성` · `law:피츠의 법칙`) |
| goal-list · goal-detail · past-goals (tablet) | 목록-상세 2단: 왼쪽 x1 × 96(384) 목록 · 오른쪽 상세 (flows 「goal 2단 규칙」) |
| settings · withdraw · terms (tablet) | 레일 없이 가운데 한 열, 폭 x1 × 150(600) 이하 (줄 길이 상한, `law:청킹`) |
| start (tablet) | 가운데 카드 한 장(Custom `SurfacePanel`), 폭 x1 × 120(480). 바탕 `--seed-color-palette-yellow-100`. 카드 높이 · 바닥 고정 버튼 · 세로 배분은 **18절** |
| notice | 한 열 가운데 정렬, 폭 480. 로고 > 3D 한 점 > 한 줄 > 버튼 하나 |
| 겹침 화면 | SEED `ResponsiveDialog` — mobile = 아래 시트 · tablet = 가운데 다이얼로그. 단 week-plan 의 place-sheet · item-edit-sheet 는 tablet 에서 트레이 칸 교체(Custom `PlaceSheetPanel`), mobile 은 SEED `BottomSheet` |

### 2.1 하위 화면 머리 — 뒤로 + 제목 한 줄 (rv-15 · `ui-detail:D` · `ui-detail:G` · `usability:일관성` · `law:제이콥의 법칙`)
탭 화면 머리의 윗줄(로고 마크 + 화면 이름 + 아바타)에서 **로고 마크 자리를 뒤로 버튼으로 바꾼 것**이 하위 화면 머리다. 한 가지 모양만 쓴다.
- 구성: 윗줄 **[뒤로(SEED `ActionButton` ghost small · `GlyphIcon` prev 20 · 글자 표시는 22.1a 로 대체 — 아이콘만 · `back` 키는 aria-label) + 화면 제목]** 이 한 줄(`white-space: nowrap`, 줄 사이 `--seed-dimension-x2`) · 제목 `--seed-font-size-t7` bold(탭 화면 위 이름과 같은 단) · 오른쪽 끝 아바타는 탭 화면과 같은 자리(settings 는 계정 화면이라 없음). 제목은 뒤로 버튼 바로 오른쪽, **다음 줄로 내리지 않는다**.
- 뒤로 버튼의 눈에 보이는 왼쪽 끝(아이콘)은 본문 왼쪽 선(mobile x5 · tablet x8)에 맞춘다: 버튼 안쪽 여백만큼 `margin-left: calc(var(--seed-dimension-x2) * -1)` 로 당긴다. 터치 영역 높이는 `--seed-dimension-x12`. 본문보다 안쪽으로 들어가면 위반.
- 뒤로는 이동일 뿐이라 주 행동보다 약하게(ghost, 12절).
- **하위 화면 목록 (이 머리를 쓰는 화면)**: settings(default · loading · error) · terms(default · privacy · loading · error) · withdraw(default · loading · error · confirm · submitting · withdraw-error) · goal-detail(mobile 만 — tablet 은 왼쪽 목록이 항상 보여 뒤로 없음) · past-goals.detail(mobile 만, 같은 이유). 그 외 탭 화면(today · week-plan · goal-list · month-view · review)과 notice · start.default 는 뒤로가 없다.
- **[수정 라운드 28 로 대체 — 22.1 · 22.1a]** 뒤로 버튼은 앱 전체에서 **아이콘만**(글자 「이전」 등은 화면에서 빼고 기존 `back` 키를 `aria-label` 로만) — start 머리뿐 아니라 이 절의 하위 화면 머리도 같다. 위 「구성」 줄의 「글자는 content.json」 · 「앞에 `GlyphIcon` prev 20」은 옛 값이고 아이콘 24 · `layout=iconOnly` · 누르는 영역 44×44 이상(22.1a)으로 대체된다. 진행 표시 배치도 22.1. 아래 줄의 「글자만 `이전`」 · 「제목 자리에 진행 표시」도 옛 값이다.
- **start 단계 머리와의 관계**: start 의 goal-select ~ summary · save-error 는 같은 뒤로 버튼(같은 컴포넌트 · 같은 왼쪽 선 · 글자만 `이전`)을 윗줄 왼쪽에 쓰고 제목 자리에 진행 표시 n/6(`StepProgress`)를 둔다. 단계 질문 제목은 본문 첫 요소(`--seed-font-size-t9`)이고 머리 줄이 아니다. flows.md 가 「[이전]은 온보딩 화면에 항상 있다」로 정해 첫 단계(goal-select)에서도 숨기지 않는다. withdraw 는 하위 화면 머리 아래 본문 맨 위에 진행 표시 n/3 을 둔다.
- 위치 · 모양이 같다는 것이 규칙이다: 화면마다 뒤로가 다른 줄 · 다른 안쪽 여백 · 다른 글자 크기이면 위반.

## 3. 간격 (`ui-detail:B` · `ui-detail:C` · `ui-detail:D`)
- 섹션 ↔ 섹션 `--seed-dimension-x6`(mobile) · `--seed-dimension-x12`(tablet 단 안 세로) · 섹션 머리 ↔ 콘텐츠 `--seed-dimension-x3` · 화면 좌우 여백은 최상위 컨테이너에 한 번만 (mobile x5 · tablet x8). 모든 섹션 왼쪽 시작점은 하나.
- 카드·행 안: 아이콘 배지 ↔ 글 `--seed-dimension-x3` · 제목 ↔ 보조 `--seed-dimension-x1`(t5 ↔ t3 줄 사이) · today 행 최소 높이 mobile `calc(var(--seed-dimension-x1) * 18)` · tablet `calc(var(--seed-dimension-x1) * 20)`.
- **목록 = 행마다 둥근 칸 + 간격 (수정 라운드 2 · `ref:focustown` · `law:근접의 법칙` · `ui-detail:B` · source `ui-detail:B`)**: 큰 카드 하나 안을 구분선으로 나누던 방식을 쓰지 않는다. **행 하나 = 층 1 둥근 칸**(`--seed-color-palette-gray-00` 면 · `--seed-radius-r3` · 선 없음 또는 1px `--seed-color-palette-yellow-300`), **행 사이 간격 `--seed-dimension-x2`**, 칸 안쪽 여백 위 · 아래 `--seed-dimension-x3` 좌 · 우 `--seed-dimension-x4`. 적용: today 할 일 · goal-list 목표 행 · goal-detail 세부목표 · 체크리스트 · goal-list 지난 목표 · month-view 날의 목록 · review 목표별 행 · settings 행. 완료한 행은 면을 `--seed-color-palette-yellow-100`(층 0)으로 내려 한 단계 물러나게 하고 글자는 보조색 + 취소선. 칸 안 안쪽 칸(체크리스트 행)은 층 2 `--seed-color-palette-yellow-100` · `--seed-radius-r2_5`, 왼쪽 세로 색 줄은 쓰지 않는다(13절 AI 티 금지).
- 패널 안쪽 여백 `--seed-dimension-x4`(mobile) · `--seed-dimension-x5`(tablet). 패널 ↔ 다음 요소는 바닥 가장자리(`--seed-dimension-x1`)만큼 더 띄운다.
- **페이지 아래 여백 (pv-46 · P4 반영 · 시안은 회차 6 상태 유지)**: 모든 화면에서 마지막 콘텐츠(범례 등 마지막 줄 포함)와 하단 탭 바(tablet 은 화면 아래) 사이 여백은 같은 토큰 `--seed-dimension-x6` 한 값으로 통일한다 (기준 = today 의 마지막 섹션 ↔ 탭 바 간격 = 섹션 ↔ 섹션 mobile 값). 화면마다 다른 값을 쓰지 않고, 최상위 스크롤 컨테이너 아래 padding 한 곳에만 둔다. 마지막 줄이 탭 바에 붙지 않아야 한다.
- 아이콘 · 배지는 24 의 배수(24 · 28 · 32 · 40) 또는 4 의 배수로 쓰고 글 줄 높이 안에서 세로 중앙에 둔다 (`ui-detail:D`).
- 터치 영역은 `--seed-dimension-x12`(48) 이상: 체크(시각 원 x8 + 터치 x12) · 탭 · 아이콘 버튼 x11~12. 주 행동은 표준보다 키운다 (`ui-detail:F` · `law:피츠의 법칙`).

## 4. 타이포 (`ui-detail:A` · `pyramid-3`)
- **제목 3단** (`vis-11`): 화면 제목 `--seed-font-size-t9` bold (탭 화면 위 로고타입은 t7) · 섹션 제목 `--seed-font-size-t7` bold + 바로 아래 보조 한 줄 `--seed-font-size-t3` · 카드 제목 `--seed-font-size-t5` bold.
- 숫자: 오늘 달성률(링 가운데) `--seed-font-size-t9` bold + % `--seed-font-size-t4` · 목표별 링 숫자 `--seed-font-size-t5` · 목표별 % (mobile) `--seed-font-size-t6` bold · 시간 `--seed-font-size-t4` bold, 모두 tabular 숫자. 숫자 바로 옆에 라벨 + 기간을 붙인다 ("오늘 달성률", "이번 주 3/7", `ui-detail:I`). 숫자와 % 는 붙여 한 덩어리로 읽힌다 (pv-19).
- **숫자 · 날짜 표시 글꼴 (수정 라운드 2 · `ref:focustown` · `ui-detail:I` · source `ds-spec`/`llm-inferred` · `needsUserConfirm`)**: 달성률 % · n/m · 날짜 숫자 · 시간에만 **둥근 표시용 숫자 글꼴 Fredoka(가변)**(SIL OFL 1.1 · npm `@fontsource-variable/fredoka`, 설치는 2차 구현에서 prototype-builder)를 쓴다. 변수 `.num` = `"Fredoka Variable", "Pretendard Variable", Pretendard, …`(`--seed-font-family` 와 같은 뒤쪽 스택 · 한글은 Fredoka 에 없어 Pretendard 로 떨어지므로 「12월 16일 수요일」 같은 섞인 글도 숫자만 둥글게 보임) · `font-variant-numeric: tabular-nums`. **후보 비교**: Fredoka(두껍고 귀여움 · 큰 숫자에 어울림) vs Nunito(`@fontsource-variable/nunito`, 더 차분 · tabular 숫자 지원 확실) — 기본 **Fredoka**, 설치 뒤 숫자 자릿폭이 같은지 `measure` 로 확인해 어긋나면 Nunito 로 바꾼다. **쓰는 자리 (전부)**: ① 오늘 달성률 링 가운데 숫자 · % (`--seed-font-size-t9` bold · today · 돌아보기 · goal-detail 머리) ② 목표별 링 숫자 · 목표 행 % (`--seed-font-size-t5` / `t6` bold) ③ n/m(요일 띠 · 격자 열 머리 · 이번 주 n/m · 트레이 「주 3회 중 1회」의 숫자) ④ 날짜 숫자(week-plan 요일 열 · 요일 띠 · 월간 칸 · 머리 「12월 16일」) ⑤ 시간(today 행 오른쪽 시간 · 격자 시간 라벨 · 블록 시간). **쓰지 않는 자리**: 본문 · 항목 이름 안의 숫자(「영어 쉐도잉 20분」) · 버튼 글 · 약관 · 입력칸 — 문장 속 숫자는 Pretendard 그대로.
- 본문 `--seed-font-size-t5` · 보조 `--seed-font-size-t3` · 캡션 `--seed-font-size-t2`. **글자색은 3단(5절)**: 제목 · 핵심 숫자 = 진갈색, 본문 = 한 단계 낮은 갈색, 보조 = 회갈색 — 한 화면에서 진갈색 글자는 화면 제목 · 주 버튼 · 핵심 숫자에만 쓴다. 3순위(보조색) 글자는 단독으로 의미를 전하지 않는다.
- **글꼴 = Pretendard Variable** (SIL OFL 1.1, 사용자 확정). 파일은 `src/preview/_shared/fonts/PretendardVariable.woff2` 를 `@font-face` 로 불러오고 `--seed-font-family` 를 `"Pretendard Variable", Pretendard, -apple-system, …` 로 다시 지정해 SEED 부품도 따라가게 한다. P4 는 같은 파일을 `public/fonts/` 로 복사. 한글 줄바꿈은 `word-break: keep-all` + `overflow-wrap: break-word`. 숫자는 `font-variant-numeric: tabular-nums`.
- 짧은 라벨 · 칩 · 태그는 한 줄 유지 (`white-space: nowrap`), 제목은 마지막 한두 글자만 넘기지 않는다 (`ui-detail:G`).

## 5. 색 (`vis-09` · `vis-15` · `ds-spec`)
테마는 SEED 시맨틱 변수를 팔레트로 다시 연결해 SEED 부품(ActionButton · Text · SegmentedControl)이 그대로 따르게 한다 (시안 `.pv-a` 범위 theme.css 와 같은 방식).

| 역할 | 연결할 SEED 변수 → 값(토큰) | 대비(글자 ↔ 바탕) |
|---|---|---|
| 페이지 바탕 | `--seed-color-bg-layer-basement` → `--seed-color-palette-yellow-100` | — |
| 패널 면 | `--seed-color-bg-layer-default` → `--seed-color-palette-gray-00` | — |
| 면(트랙 · 태그 · 탭 바 · 오늘 열) | `--seed-color-bg-neutral-weak` → `--seed-color-palette-yellow-200` | 글자 ↔ yellow-200 12 : 1 이상 |
| **글자 1순위 · 진갈색** (화면 제목 · 주 버튼 글 · 핵심 숫자(달성률 · n/m 큰 값) · 알약 활성 라벨) | `--seed-color-palette-carrot-1000` (`#471601`) | 크림 14.18 : 1 · 흰 15.18 : 1 |
| **글자 2순위 · 본문 갈색** (본문 · 항목 이름 · 카드 제목 · 섹션 제목 · 입력 값 — `--seed-color-fg-neutral` 를 이 값으로 다시 연결) | `--seed-color-palette-yellow-900` (`#4f3e1f`) | 크림 9.61 : 1 · 흰 10.29 : 1 · yellow-200 면 8.93 : 1 (본문 4.5 : 1 이상 ✓) |
| **글자 3순위 · 보조 회갈색** (보조 줄 · 기간 · 캡션 · 비활성 탭 라벨 · 완료 행 이름 — `--seed-color-fg-neutral-muted` · `-subtle`) | `--seed-color-palette-yellow-800` (`#755b22`) | 크림 5.99 : 1 · 흰 6.41 : 1 · yellow-200 면 5.56 : 1 (본문 4.5 : 1 ✓). 3순위보다 더 옅은 yellow-700(`#9b7821`, 흰 4.12 · 크림 3.84)은 **큰 글자(`--seed-font-size-t7` 이상) · 아이콘 · 선**에만(3 : 1 이상) |
| 주인공 카드 · 주 버튼 테두리 · 바닥 가장자리 (1.1 — 화면당 2개만) | `--seed-color-stroke-neutral-muted` → `--seed-color-palette-yellow-800` (2px = `--seed-dimension-x0_5`) | — |
| **층 0 · 바탕** | `--seed-color-palette-yellow-100` | — |
| **층 1 · 면(카드 · 행 칸)** · 연한 선 | `--seed-color-palette-gray-00` · 선 1px(`calc(var(--seed-dimension-x0_5) / 2)`) `--seed-color-palette-yellow-300` | 선은 장식(정보 아님) |
| **층 2 · 안쪽 칸** | `--seed-color-palette-yellow-100` (흰 면 안) | — |
| 안쪽 구분선 (칸이 따로 없는 좁은 자리에서만 — 목록 행은 칸으로 나눈다, 3절) | `--seed-color-palette-yellow-200` 1px | — |
| **주 행동** | `--seed-color-bg-brand-solid` → `--seed-color-palette-carrot-1000` · 눌림 `--seed-color-bg-brand-solid-pressed` → `--seed-color-palette-yellow-800` · 글자 SEED 기본 흰색 | 흰 글자 14 : 1 |
| 강조 글자 | `--seed-color-fg-brand` → `--seed-color-palette-carrot-1000` | 크림 14.2 : 1 |
| 경고(오류) | `--seed-color-fg-critical` → `--seed-color-palette-red-800` · 바탕 `--seed-color-bg-critical-weak` | 흰 5.7 : 1 |
| **놓침(덜 경고적 — 수정 라운드 2)** | 빨강이 아니라 중립 따뜻한 색: 점선 · 빗금 `--seed-color-palette-yellow-700` · 면 `--seed-color-palette-yellow-200`. 빨강은 **오류 · 위험 · 입력 오류**에만 쓴다 | 점선 · 빗금 ↔ 흰 4.12 : 1 · 크림 3.84 : 1 (비텍스트 3 : 1 ✓) · 글자 「놓침」 yellow-800 ↔ yellow-200 5.56 : 1 |
| 위험 행동(삭제 · 탈퇴 · 다시 탈퇴 시도) | SEED `ActionButton` variant `criticalSolid` — 모양 · 글자(흰색 `--seed-color-palette-static-white`) · 크기는 SEED 기본, **면만 변수 재연결**(rv-62): 기본 · hover · loading = `--seed-color-bg-critical-solid` → `--seed-color-palette-red-800`(`#ca1d13`) · 눌림(active) = `--seed-color-bg-critical-solid-pressed` → `--seed-color-palette-red-900`(`#921708`) · disabled 는 SEED 기본(`--seed-color-bg-disabled` · `--seed-color-fg-disabled`, 비활성은 대비 기준 밖). 재연결은 `.seed-action-button--variant_criticalSolid` 범위에만 둔다(다른 부품의 critical 면은 바꾸지 않음) | 흰 글자 ↔ red-800 **5.68 : 1**(기본 SEED red-700 3.76 : 1 은 4.5 미달이라 교체) · ↔ red-900 8.94 : 1 · 근거 `ds-spec` · `usability:접근성` · rv-62 |

- **주 행동 · 링 · 오늘 표시 · 핵심 숫자는 짙은 갈색(`--seed-color-palette-carrot-1000`) 한 가지** — 단 글자로서는 위 표의 1순위(화면 제목 · 주 버튼 · 핵심 숫자)에만 쓰고, 본문 글자는 한 단계 낮은 갈색 `--seed-color-palette-yellow-900` 이다(수정 라운드 2). 포인트 색을 따로 두지 않는다 — 팔레트 밖 색이 없어 따뜻한 한 가족으로 읽힌다 (`vis-15`, pv-15). 오늘 열 · 오늘 날짜 칸은 `--seed-color-palette-yellow-200` 면 + 날짜 칸 carrot-1000 채움 + 크림 글자.
- **목표 색 = 8색 중에서 고른다 (rv-11 · rv-33 · `ref:todayroutine` · `law:유사의 법칙` · `usability:정확성` · P5 라운드 2 사용자 결정: 목표 색 8색까지)**: SEED 팔레트 5색(green · carrot · purple · blue · yellow 의 -700)에 **SEED 밖 3색(청록 teal · 분홍 pink · 연두 lime)**을 더한 8색(견본 · 링 · 테두리 · 점). **기본 배정 순서 = green → carrot → purple → teal → pink → lime → yellow → blue** — 앞 순서일수록 앞 색들과 가장 잘 구별되는 색을 먼저 쓴다(정상 시각 색차 ΔE76 · 색각 이상 모의 포함 최대-최소 기준 순서 선택: 앞 6색 어느 두 색도 ΔE 35 이상, 8색 전체 최소 24 = purple/blue 라 둘은 3번째와 8번째로 떼어 둔다). 기존 목표 3개의 배정(영어 회화 green · 러닝 습관 carrot · 독서 챌린지 purple)은 그대로. **red 는 목표 색에서 뺀다** — 놓침 · 오류 경고색(`--seed-color-palette-red-800`)과 겹치면 「이 목표를 놓침」으로 읽힌다. 새 3색은 빨강 · 갈색 · 회색과 겹치지 않게 고른다(아래 표 · 근거). 목표마다 단계 세 개: **-800**(체크 · 완료 블록 채움 · 흰 글자) · **-700**(테두리 · 링 · 점) · **-200**(배지 · 블록 면). 대비는 8색 모두 아래 표(light 모드 · 실제 계산값): -800 위 흰 글자 5.7 ~ 6.4 : 1(4.5 이상) · -700 이 흰 면 위에서 3.95 ~ 4.12 : 1(3 이상 · 크림 `--seed-color-palette-yellow-100` 위 3.7 이상) · -800 글자 ↔ -200 면 4.9 ~ 5.6 : 1. **yellow 주의(다시 판단 · 결정)**: yellow-800 은 패널 테두리 · 보조 글자 색(`--seed-color-palette-yellow-800`)과 같은 값이라 노랑 목표의 완료 채움이 브랜드 갈색처럼 보일 수 있다 → ① **배정 순서를 7번째로 미룬다**(목표 6개째까지는 쓰이지 않는다) ② 갈색은 선 · 글자 · 작은 면에만 쓰고 **큰 채움 블록 + 흰 글자 + 목표 아이콘 + 제목**이라는 역할이 달라 구별된다 ③ 모든 목표는 색만으로 구별하지 않고 **목표 아이콘(직접 그린 SVG) + 이름**을 함께 둔다. yellow -800 → 다른 단계로 바꾸는 조정은 하지 않는다(-700 위 흰 글자는 4.12 : 1 로 미달). -200 배지 면은 크림 면과 닮아 배지 경계는 -700 테두리(`--seed-dimension-x0_5`)로 잡는다. OS 이모지는 쓰지 않는다.
- **목표 색 고르기(`ColorSwatchPicker`)**: 견본 8개(원 지름 `--seed-dimension-x10` · 터치 영역 가로 · 세로 모두 `--seed-dimension-x12`(48) 이상 · 터치 영역끼리 간격 `--seed-dimension-x2`(8) 이상). **배치(수치 확정)**: 8개를 위 배정 순서대로 왼쪽 위부터 읽는 순서로 놓는다. **mobile(360 · 시트 안쪽 폭 = 360 − 좌우 여백 `--seed-dimension-x5` × 2 = 320)** = **4칸 × 2줄** 격자(`grid-template-columns: repeat(4, 1fr)` · 칸 폭 약 80 × 높이 `--seed-dimension-x12`(48) · 줄 사이 `--seed-dimension-x2`) — 한 줄 8개는 터치 48 × 8 + 간격 8 × 7 = 440 이라 320 에 안 들어간다. 원은 칸 가운데, 원끼리 가로 간격 약 40, 터치 영역은 칸 전체라 서로 겹치지 않는다. **tablet(820 · 가운데 다이얼로그)** = 견본 상자 안쪽 폭이 `calc(var(--seed-dimension-x12) * 8 + var(--seed-dimension-x2) * 7)`(440) 이상이면 **한 줄 8개**(칸 사이 `--seed-dimension-x2`), 그보다 좁으면 mobile 과 같은 4 × 2(컨테이너 쿼리로 전환 — 창 너비가 아니라 상자 폭 기준). 한 줄 · 두 줄 모두 순서 · 모양 · 선택 표시는 같다. **새 목표의 기본 선택 = 다른 목표가 아직 쓰지 않는 색 중 위 순서상 첫 색**(모두 쓰면 순서상 첫 색부터 다시). 이미 다른 목표가 쓰는 색도 **고를 수 있다**(막지 않음 — 목표가 8개를 넘으면 겹칠 수 있고 아이콘 + 이름으로도 구별). 쓰는 중인 색 견본에는 오른쪽 아래에 **「사용 중」 작은 점**(지름 `--seed-dimension-x2_5` · 면 `--seed-color-palette-gray-00` · 테두리 `--seed-dimension-x0_5` `--seed-color-palette-carrot-1000`)을 붙이고, 견본의 접근성 이름에 색 이름 + 그 목표 이름을 알린다(예: 「초록 · 영어 회화에서 사용 중」 — 문구는 content.json 키). 선택 상태는 11.1 과 같은 언어: 선택된 견본 = 흰 체크 + 바깥 링 `--seed-color-palette-carrot-1000`(`--seed-dimension-x0_5`) · 선택 안 된 견본은 링 없음. 선택은 색 + 체크 + 링이라 색만으로 전하지 않는다.
- 이 8색 규칙이 flows.md 「목표 색 체계」(시스템 팔레트 6~8색)와 이전 이 문서의 「3~6색 · 5색」을 대신한다 (flows.md 는 구조 담당이 맞춰 갱신).
- **새 3색 선정 근거 (카탈로그 밖 · 사용자 확인 `needsUserConfirm`)**: SEED 팔레트에 blue · carrot · gray · green · purple · red · yellow 외 색 계열이 없다. 색 후보를 CIELAB 색차(ΔE76)로 기존 5색 · 경고 red · 브랜드 갈색(carrot-1000 · yellow-800) · 회색(gray-700 · 800)과 비교해, 작은 크기(12px 칸 · 월간 점)에서도 구별되는 빈 색상 영역을 골랐다. **청록 teal**(-700 `#0089b6`) = 초록(ΔE 48)과 파랑(51)이 모두 멀다. **분홍 pink**(`#d34d93`) = 보라(53) · red(57) 모두 멀고 채도가 낮지 않아 회색과 안 섞인다. **연두 lime**(`#638b34`) = 초록(35) · 노랑 갈색(35)에서 멀고 채도가 낮은 갈색 · 회색과 다르다. **탈락**: 남색(indigo)은 파랑 · 보라와 ΔE 11~18 로 가장 가깝다 · 자홍(magenta)은 분홍과 15 · 보라와 38 · 올리브(더 노란 연두)는 yellow-700/800 갈색과 26 이하. 채도 · 명도는 SEED -700/-800 단계와 맞춤(채도 C 40 ~ 60 · 명도 L 53/43/94 · 형광 · 네온 없음) — 크림 바탕 · 종이 상자 톤과 같은 중채도 계열. 색각 이상 모의(적록 · 청황)에서는 일부 쌍(green/pink · yellow/lime 등)이 가까워지므로 색은 보조 신호이고 아이콘 + 이름 + 체크가 1차 신호다(`usability:접근성`).
- **8색 대비표 (light 모드 · 실제 계산 · 근거 `ds-spec` + `llm-inferred`(새 3색 값))** — 새 3색 값은 SEED 밖이라 코드에서는 프로젝트 색 변수 `--op-goal-{색}-{200|700|800}`(구현 방법 아래)로만 쓴다:

| 순서 · 색 | -200 (배지 · 블록 면) | -700 (테두리 · 링 · 점) | -800 (채움 · 체크) | -800 위 흰 글자 | -700 ↔ 흰 면 | -700 ↔ 크림 | -800 글자 ↔ -200 면 |
|---|---|---|---|---|---|---|---|
| 1 초록 green | `--seed-color-palette-green-200` #d9f6e9 | `--seed-color-palette-green-700` #079171 | `--seed-color-palette-green-800` #00745f | 5.73 | 3.96 | 3.70 | 5.00 |
| 2 주황 carrot | `--seed-color-palette-carrot-200` #ffe8db | `--seed-color-palette-carrot-700` #e14d00 | `--seed-color-palette-carrot-800` #b93901 | 5.76 | 3.99 | 3.73 | 4.88 |
| 3 보라 purple | `--seed-color-palette-purple-200` #efeafe | `--seed-color-palette-purple-700` #8969ea | `--seed-color-palette-purple-800` #6d50cb | 5.74 | 3.98 | 3.72 | 4.88 |
| 4 청록 teal (새) | `--op-goal-teal-200` #d8f2fb | `--op-goal-teal-700` #0089b6 | `--op-goal-teal-800` #006d92 | 5.83 | 4.00 | 3.73 | 5.00 |
| 5 분홍 pink (새) | `--op-goal-pink-200` #ffe8f3 | `--op-goal-pink-700` #d34d93 | `--op-goal-pink-800` #b03577 | 5.80 | 4.00 | 3.73 | 4.99 |
| 6 연두 lime (새) | `--op-goal-lime-200` #e8f1db | `--op-goal-lime-700` #638b34 | `--op-goal-lime-800` #506e2c | 5.82 | 3.98 | 3.72 | 5.00 |
| 7 노랑 yellow | `--seed-color-palette-yellow-200` #fdefb9 | `--seed-color-palette-yellow-700` #9b7821 | `--seed-color-palette-yellow-800` #755b22 | 6.41 | 4.12 | 3.84 | 5.56 |
| 8 파랑 blue | `--seed-color-palette-blue-200` #e2edfc | `--seed-color-palette-blue-700` #217cf9 | `--seed-color-palette-blue-800` #135fcd | 5.92 | 3.95 | 3.69 | 5.01 |

  기준: -800 위 흰 글자 4.5 이상 · -700 흰 면 위 3 이상 · -800 글자 ↔ -200 면 4.5 이상 — 8색 전부 통과. 구별 거리(-700 끼리 ΔE76): 앞 6색 최소 35(green/lime) · 8색 최소 24(purple/blue) · 새 3색 ↔ 경고 red-700 은 teal 121 · pink 64 · lime 101, ↔ 갈색 yellow-800 은 teal 68 · pink 73 · lime 36, ↔ gray-800 은 teal 29 · pink 60 · lime 61(-800 채움 기준 teal ↔ gray-800 은 21 로 가장 가깝지만 회색 채움은 쓰지 않아 구별됨).
- **새 3색 구현 방법 (lint-tokens 허용 방식)**: lint-tokens 는 코드 속 hex 직접값을 막지만 `design/stack.json` 의 `brandFile` + `projectVars` 가 있으면 그 파일 한 곳에서만 `--op-…: #RRGGBB;` 정의를 허용한다(근거 `ds-spec` 하네스 규칙). prototype-builder 는 `src/styles/brand.css` 한 파일에 위 표의 9개 변수(`--op-goal-teal-200` · `-700` · `-800` · pink · lime)를 `:root` 에 정의하고 `design/stack.json` 에 `projectVars`(9개 이름 → `src/styles/brand.css`) · `brandFile: "src/styles/brand.css"` 를 적는다(stack.json 은 프로젝트 설정이라 코디네이터가 확인한다). `goals.css` 의 `.g-4`(teal) · `.g-5`(pink) · `.g-6`(lime) 는 SEED 색 대신 `var(--op-goal-…)` 로 연결하고, 다른 파일에는 hex 를 쓰지 않는다.
- 보조색은 의미 하나에 색 하나: 완료 = 목표 색 채움 · 놓침 = 경고색 · 위험 = critical · 정보 = informative(SEED 기본). 화면마다 바꾸지 않는다 (`vis-15`).
- SEED 가 정한 카카오 로그인 예외: 카카오 노란 버튼은 카카오 브랜드 가이드 색 고정 (Custom `KakaoLoginButton`, 근거 `ds-spec` 외부 규정).

## 6. 신호 분리 — 색 · 상태 · 개수 (pc-15 · `law:폰 레스토르프 효과`)
- **색 = 목표** · **채움 = 완료** · **목표 색 테두리 = 배치함** · **중립 따뜻한색(yellow-700) 점선 테두리(색 + 모양) + "놓침" 한 줄 = 놓침**(수정 라운드 2: 빨강 아님, 5절). 놓침은 색만으로 구분하지 않는다 — 배치함(실선 목표 색 테두리)과 모양이 다르다. 이 세 가지를 요일 띠 칸 · 격자 블록 · 범례 · 월간 점에 똑같이 쓴다. 점선 굵기 `--seed-dimension-x0_5`(소형 칸도 줄이지 않음). 12px 소형 칸은 점선 마디가 2개뿐이라 부스러기로 보이므로 **실선 경고 테두리 + 연한 경고 면 + 사선 빗금 여러 줄**로 같은 의미를 낸다 (아래 「작은 칸 놓침」).
- **놓침 표기 통일 (pv-45 · P4 반영 · 시안은 회차 6 상태 유지)**: 놓침은 크기와 관계없이 하나의 표기다 — 큰 칸 · 블록 = `--seed-color-palette-yellow-700` 점선 테두리 · 작은 칸(점선 마디가 2개 이하로 줄어드는 크기, 예 12px) = yellow-700 실선 테두리 + 칸 안쪽 사선 빗금. 빗금은 테두리 안쪽에서 끝나도록 칸 모양으로 잘라(클립, `overflow: hidden` + 칸과 같은 radius) 모서리에 조각이 남지 않게 한다. 같은 화면에서 크기마다 다른 놓침 표기를 섞지 않는다.
- **작은 칸 놓침 (rv-38 · `law:폰 레스토르프 효과` · `usability:이해가능성`)**: 빨간 원 + 사선 하나는(그리고 빨간 빗금은) 「금지」 표지로 읽히므로 쓰지 않는다. 작은 칸 놓침은 항상 **사각 칸**(`--seed-radius-r1`, 원 금지) · 테두리 `--seed-color-palette-yellow-700` 실선 `--seed-dimension-x0_5` · 면 `--seed-color-palette-yellow-200` · 안쪽 **사선 빗금 3줄 이상**(135°, `repeating-linear-gradient` 선 `--seed-color-palette-yellow-700` `--seed-dimension-x0_5` · 주기 `--seed-dimension-x1`, 칸 안쪽 클립). 한 줄짜리 사선 · 원 안의 선은 금지. 월간 점(원)의 놓침은 사선 없이 yellow-700 점선 테두리 + yellow-200 면만 쓴다(원 모양에는 빗금을 긋지 않는다). 점선/빗금이 놓침이라는 뜻은 그대로이고, **빨강은 더 이상 놓침에 쓰지 않는다**(수정 라운드 2 · 7번 결정: 지난 날 빨간 빗금이 오류처럼 읽힘 · `usability:오류감지성` · `law:폰 레스토르프 효과`).
- 범례는 **낱말만**(「완료 · 배치 · 놓침」) 쓰고 견본 그림이 뜻을 말한다(수정 라운드 57 · B-23). 견본은 **그 화면의 요소와 같은 모양**이다(월간 = 작은 네모 칸: 채움 · 테두리 · 빗금 / 주간 격자 = 블록 모양). 「놓침 = 점선 테두리 …」 같은 풀이 문장 · 「색 = 목표」 · 「+n」 풀이는 쓰지 않는다. 범례가 있는 화면에 놓침 요소가 없어도 견본 모양으로 뜻이 전해진다.
- 범례 한 줄을 격자 아래(mobile 은 하루 1열 아래)에 둔다: "완료 · 배치 · 놓침"(각 낱말 앞에 그 화면 모양의 견본 · 26.6). 세 항목이 한 줄에 들어간다 (`ui-detail:G`).
- 정보와 조작을 구분한다 (`ui-detail:H`): 태그 · 메타(`놓친 일 n` · `지난주에서 넘어옴`)는 면 + 보조 글자만, 테두리 · 그림자 없음. 눌러야 하는 것은 채움 알약 버튼 · 테두리 있는 칸 · 높이 44 이상. 정보인 「다음 할 일」 표시에는 체크 칸을 두지 않는다 (pv-42).
- 요일 열 머리(tablet 격자): 시트가 닫혀 있을 때는 정보(개수 · 완료 · 소형 칸 쌓기)이고 누를 수 없다. 시트가 열린 동안만 고를 수 있는 머리가 carrot-1000 테두리 + 체크 표시 + 높이 `--seed-dimension-x12` 로 바뀌고, 지난 날 · 지금 있는 날은 흐림 + 이유 한 줄 (pc-40).

## 7. 달성률 가족 (pc-14 · `ref:focustown`)
한 가족 = **링 + 큰 숫자** (Custom `AchievementMeter`) · 요일 띠 = **칸 쌓기** (Custom `WeekStrip`).
| 자리 | 모양 |
|---|---|
| 오늘 달성률 (today · 목표 상세 요약 · 돌아보기) | 큰(large): 링 지름 `calc(var(--seed-dimension-x1) * 24)`(96) · 굵기 4.5/36 · 가운데 숫자 `--seed-font-size-t9` + % + 옆에 "오늘 달성률" · "완료 n / 예정 n" |
| 목표 목록 · 목표별 달성률 | 작은(compact): 링 48(tablet 72) · 굵기 6/36 + 이름 + 이번 주 n/m. mobile 은 오른쪽에 % `--seed-font-size-t6` bold, tablet 은 링 가운데 숫자 `--seed-font-size-t5` |
| 요일 띠 (today · week-plan) | 칸 쌓기: 7열 · 요일 + 개수 n/m + 칸(today 18 · 소형 12). 오늘 열 `--seed-color-palette-yellow-200` 면 |
- 링 채움 규칙: 0% = 빈 트랙(`--seed-color-palette-yellow-200`) · 중간 = 진행(요약 carrot-1000, 목표별은 목표 -700) · 100% = 전부 채움 + 숫자 옆 한 줄 응원은 content.json (정지 그림 · 폭죽 · 반짝임 · 전체 화면 축하 없음 — `prd`. 새싹으로 한 번 보이는 보상 모션 3곳(today all-done · week-plan 완성 · review 열림)은 25절 #8 · #11 · #13 이 정한다).
- **같은 시각 언어는 어디서나 같은 뜻 (rv-41 · `usability:일관성` · `law:유사의 법칙`)**: 칸 모양 = 할 일 한 번 · 채움 = 완료 · 목표 색 테두리 = 배치 · 놓침 표기 = 놓침. 요일 띠(`WeekStrip`) · 돌아보기 요일별 칸(`WeekBars`) · 월간 · 격자 · 범례 모두 이 뜻만 쓴다. **칸을 달성률 단계(예: 칸 1개 = 20%)로 쓰지 않는다.** 항목이 1개인 날은 칸이 1개다. 돌아보기 `WeekBars` 는 요일마다 그날 항목 수만큼 칸을 아래에서 위로 쌓고(완료 → 배치 → 놓침, 영역 높이는 칸 5개 분 고정 · 5개 넘으면 +n), 칸 위에 완료/예정 n/m 숫자와 아래 요일을 둔다. 달성률(%)은 숫자 · 링(`review-meter`)으로만 말한다.
- 칸 쌓는 순서 = 완료(아래) → 배치 → 놓침(위). 하루 칸이 5개를 넘으면 영역 높이를 키우지 않고 칸 크기를 줄이는 대신 +n 표시(P4 에서 구체화 — 17절 12).

### 7-1. 달성률 기간 · 계산 기준 (wk-32 · rv-34 · `usability:정확성` · `usability:일관성` · `writing:원칙6`)
**정의 하나**: 달성률 % = round(완료 수 ÷ 예정(배치) 수 × 100). 예정 수 0이면 % 를 만들지 않고 값 없음 표시. 기간만 화면마다 다르고, 숫자 옆에 **기간 라벨을 반드시** 붙인다 (라벨 없는 % 금지, `ui-detail:I`).
| 화면 · 자리 | 기간 | 분모 · 분자 | 라벨 의미 (키 제안) |
|---|---|---|---|
| today · 오늘 달성률 링 | 오늘 | 오늘 예정 · 오늘 완료 | 오늘 (`rate-period-today`) |
| today · 목표별 달성률 (링 + n/m + %) | 이번 주 | 그 목표의 이번 주 예정 · 완료 | 이번 주 (`rate-period-week`) |
| goal-list · 목표 카드 | **이번 주** (today 목표별과 같은 값) | 이번 주 예정 · 완료 | 이번 주 (`rate-period-week`) |
| goal-detail · 요약 링 · 세부목표 | 목표 전체 기간 누적(시작일 ~ 오늘) | 지금까지 예정 · 완료 (미래 배치는 제외) | 전체 기간 (`rate-period-total`). 보조로 이번 주 n/m 한 줄(`rate-period-week`)을 따로 둘 수 있다 |
| review · 주간 링 · 요일별 · 목표별 | 보고 있는 그 주 | 그 주 예정 · 완료 | 그 주 날짜 범위 또는 지난 주 (`rate-period-review`, `{range}`) |
| past-goals · 지난 목표 | 목표 전체 기간 최종 | 전 기간 예정 · 완료 | 최종 (`rate-period-final`) |
- **같은 기간 = 같은 숫자**: today 목표별(이번 주) = goal-list(이번 주) = goal-detail 의 이번 주 보조 줄 = review 에서 같은 주를 볼 때의 그 목표 값. 하나라도 다르면 결함이다.
- 기간이 다르면 숫자 크기로 구분하지 않고 **라벨로 구분**한다. goal-detail 의 큰 링은 전체 기간이라 today 의 이번 주 값과 달라도 된다 — 단 라벨이 「전체 기간」으로 보여야 한다.
- 라벨 형태: 숫자 바로 옆 · 한 덩어리로 읽히게 「{기간} {n}%」(예: 이번 주 29% · 전체 기간 12%). 문구는 ux-writer 가 content.json 키로 정한다 — 키 제안: `rate-period-today` · `rate-period-week` · `rate-period-total` · `rate-period-review` · `rate-period-final`, 낭독용 `*-aria` 는 「{name} {기간} 달성률 {n}%」. 기존 「달성률 {n}%」 단독 문구(goal-rate · goal-meter · sub-goal-rate)는 기간 포함 문구로 바꾼다.
- **구현 지시 (prototype-builder · msw)**: 달성률은 모의 데이터에 숫자로 따로 적지 않는다. 한 곳의 계산 함수(예: `src/lib/rate.ts`, 입력 = 같은 체크 기록 · 배치 목록 · 기간)가 today · goal-list · goal-detail · review · past-goals 모두의 숫자를 계산한다. 체크 · 배치 기록이 모의 데이터의 유일한 출처이고, 화면이 보여 주는 n/m 과 % 는 같은 함수 결과여야 한다(n/m 과 % 가 서로 맞아야 함: 2/7 → 29%). 상태 시나리오(`?state=`)가 달라도 같은 기록에서 파생해 today ↔ 목표 ↔ 세부목표 값이 어긋나지 않게 한다. 세부목표 % 도 같은 함수(기간 = 전체 기간)로 계산하며 하드코딩 0% 를 두지 않는다.

## 8. today 브랜드 자리 (pc-17) · 시그니처 자리 (flows 「브랜드 자리」)
- today 의 브랜드 자리 = 머리의 **3D(B 새틴) 새싹 화분 한 점** + **이번 주 칸 쌓기 요일 띠**. week-plan 의 격자 · 요일 열 머리 · mobile 요일 띠와 같은 칸 · 같은 색 규칙이라 두 화면이 한 시각 언어로 이어진다.
- week-plan = 시그니처 화면: 블록 모서리 `--seed-radius-r2_5` · 선 1px(`calc(var(--seed-dimension-x0_5) / 2)`)·격자 바깥 상자만 1.1 의 굵은 선 · 오늘 열 `--seed-color-palette-yellow-200` 면 · 시간 구분선 yellow-200 · 맨 위 「시간 미정」 아래 선 yellow-300 1px. 머리는 3D 도 큰 원 배지도 없이 윗줄만(2절) — 작업 화면에는 큰 3D 를 두지 않는다 (pv-16, 수정 라운드 2).
- 월간 · 돌아보기도 같은 칸 모양 (월간 칸 = 격자의 달 버전, 돌아보기 막대 = 칸 쌓기 가족).

## 9. 모서리 · 깊이 (`vis-10`)
- **굵은 상자(주인공)** = 흰 면 + 테두리 `--seed-dimension-x0_5`(`--seed-color-palette-yellow-800`) + 바닥 가장자리(`box-shadow: 0 var(--seed-dimension-x1) 0` 같은 색, 블러 없음). **화면당 주 카드 1개 + 주 버튼 1개에만** 쓴다(1.1). 나머지 카드 · 행은 **층 1 흰 면 + 선 없음/1px 베이지 + 둥근 모서리**이고 그림자가 없다. 안쪽 구분은 칸 사이 간격(`--seed-dimension-x2`)이다 (`vis-10`, `ref:focustown`).
- 모서리 `--seed-radius-r4`(주인공 카드) · `--seed-radius-r3`(행 칸 — 3절) · `--seed-radius-r3`(오늘 열 · 요일 칸) · `--seed-radius-r2_5`(블록) · `--seed-radius-r1`(칸) · `--seed-radius-full`(주 행동 알약 · 체크 원 · 배지 · 링 끝) · 시트 `--seed-radius-r5`.
- 겹침 화면만 SEED 기본 그림자 `--seed-shadow-s2` (Menu · 다이얼로그는 SEED 부품 기본 그대로). **끄는 동안의 블록 한 개만 일시적으로 `--seed-shadow-s2`**(25절 #9 · 놓으면 곧바로 없앰 · 정지 화면엔 그림자 없음 유지).
- **작은 이전 · 다음 · 아바타 원**은 선 없이 면 `--seed-color-palette-yellow-200`(눌림 `--seed-color-palette-yellow-300`) 지름 `--seed-dimension-x11`~`x12`, 아이콘 `--seed-color-palette-carrot-1000`(화살표 · 아이콘은 비텍스트 3 : 1 이상). 아바타는 13.3 의 2D 글리프 계정 아이콘을 이 원 안에 둔다.

## 10. 모션 규칙 (`ds-spec` · `law:도허티 문턱` · `usability:피드백` · 시안 코드에 구현됨 — `src/preview/_shared/motion.css` · `kit.tsx`)
원칙: **누른 곳에서 400ms 안에 결과가 보인다.** 모션은 「상태가 바뀌었다 · 어디로 이어졌다」를 알리는 데 쓴다 — 반복 · 장식 · 계속 움직이는 것 없음. 폭죽 · 반짝임 · 글로우 · 전체 화면 축하는 두지 않는다 (`prd` 5절 제외 항목). **단 브랜드 그림(새싹 · 차곡 쌓기)으로 한 번만 짧게 보여 주는 보상 모션은 범위다**(오늘 할 일 모두 완료 · 주간 계획 완성 · 돌아보기 — 사용자 결정 2026-12-24 · `prd`) — **전환 · 보상 · 확장 모션 15개의 값은 25절이 정한다**(아래 표는 기본 반응 모션 · 시트 · 토스트). 모든 값은 SEED duration · timing-function 토큰.

| 자리 | 무엇이 어떻게 | 지속 | 이징 | 토큰 |
|---|---|---|---|---|
| 체크 원 채움 | 원 배경이 목표 -800 으로 채워짐 + 눌림 때 1 → 1.12 → 1 (pop) | 150ms | easing | `--seed-duration-d3` · `--seed-timing-function-easing` |
| 체크 표시 | 체크 선이 그려짐 (stroke-dashoffset 1 → 0, 채움 뒤 40ms 지연) | 200ms | enter | `--seed-duration-d4` · `--seed-timing-function-enter` |
| 행 완료 | 제목 글자색이 보조색으로 · 취소선이 왼쪽에서 오른쪽으로 그어짐 (background-size 0 → 100%) | 200ms | easing / enter | `--seed-duration-d4` |
| 달성률 숫자 · 링 | 숫자가 현재 값에서 새 값으로 따라 올라감(rAF, ease-out cubic). 같은 순간 링(stroke-dashoffset)도 같은 시간 | 300ms | easing | `--seed-duration-d6` · `--seed-timing-function-easing` |
| 요일 띠 칸 | 체크하면 오늘 열의 칸 하나가 테두리에서 채움으로 바뀜(배경 전환) | 150ms | easing | `--seed-duration-d3` |
| 블록 자리 잡기 | 놓기 확인 → 새 블록이 아래 8px · scale .94 · 투명에서 제자리로(settle) | 250ms | enter-expressive | `--seed-duration-d5` · `--seed-timing-function-enter-expressive` |
| 요일 · 탭 전환 | mobile 요일 바꿈 = 격자가 4px 아래에서 페이드 인 · 선택 칸 배경 전환 · 탭 알약 배경 · 테두리 전환 | 200ms | enter / easing | `--seed-duration-d4` |
| 시트 열림 — mobile `BottomSheet` | 아래에서 올라옴(translateY 100% → 0 · 이동 거리 = 시트 높이) + 뒷막 페이드 인(같은 300ms) | 300ms | enter-expressive(시트) · enter(뒷막) | `--seed-duration-d6` · `--seed-timing-function-enter-expressive` · `--seed-timing-function-enter` |
| 시트 열림 — tablet 다이얼로그(`ContentDialog`) | 제자리에서 scale 1.3 → 1 + 투명 → 불투명(**이동 없음**) · 뒷막 페이드 인은 더 짧게 | 열림 200ms · 뒷막 100ms | enter-expressive(내용) · enter(뒷막) | `--seed-duration-d4` · `--seed-duration-d2` · `--seed-timing-function-enter-expressive` · `--seed-timing-function-enter` |
| 시트 닫힘 — mobile | 아래로 내려감(translateY 0 → 100%) + 뒷막 페이드 아웃 | 200ms | exit | `--seed-duration-d4` · `--seed-timing-function-exit` |
| 시트 닫힘 — tablet 다이얼로그 | 제자리에서 투명으로(내용 · 뒷막 같이 · scale 변화 없음 · 이동 없음) | 100ms | exit | `--seed-duration-d2` · `--seed-timing-function-exit` |
| 토스트 | 제자리에서 scale .8 → 1 + 투명 → 불투명(**이동 없음**) · 4초 뒤(또는 [되돌리기]) 제자리에서 scale 1 → .8 + 투명으로 사라짐. 면 · 글자 · 행동 색 · 위치는 11.3 | 등장 150ms · 퇴장 100ms | enter / exit | `--seed-duration-d3` · `--seed-duration-d2` · `--seed-timing-function-enter` · `--seed-timing-function-exit` |
| 눌림 | 버튼 · 칸을 누르는 동안 scale .96 · 주 버튼은 바닥 가장자리 2px 눌림(translateY 2px, 그림자 1px) | 100ms | pressed-scale | `--seed-duration-d2` · `--seed-timing-function-pressed-scale` |

- **시트 · 토스트는 SEED 기본 모션 그대로다**(라운드 51 · 사용자 결정 2026-12-24 · 14절 「SEED 부품 내부 덮어쓰기 금지」). 위 시트 · 다이얼로그 · 토스트 줄의 값은 설치된 SEED 2.6.1(`@seed-design/css/recipes/bottom-sheet.css` · `content-dialog.css` · `snackbar.css`)의 값이고 라운드 50 실측(`design/04-build/evidence/motion/sheet-toast-actual--raw.json`)이 같음을 확인했다. 이 부품들에는 프로젝트 키프레임을 덮어 쓰지 않는다. 옛 표의 값(tablet 가운데에서 16px 올라오며 scale .98 → 1 · 닫힘 200ms · 토스트 아래 16px 에서 200ms · 퇴장 150ms)은 폐기한다.
- **허용하는 모션**: 위 표의 반응 모션(체크 · 달성률 · 칸 쌓기 채움 · 배치 · 시트 · 토스트 · 눌림) **+ 25절의 15개**(화면 · 탭 · 단계 · 주 · 월 전환 · 목록 줄 · 필수 칸 흔들림 · 끌기 · 이동 · 저장 성공 · 3D 등장 한 번 · 새싹 보상 3곳). 3D 소재는 **등장 때 한 번 떠오르고 멈춘다**(25절 #15 · 사용자 결정 2026-12-24 · 이전 「3D 소재는 움직이지 않는다」를 이 한 가지만큼 완화). 3D 자체의 회전 · 반복 움직임은 여전히 없다.
- **예외 — start.default 소개 연출 (사용자 허락 2026-12-17 · 브랜드 소개 · `ref:focustown`(첫 화면의 움직임이 서비스 성격을 보여 줌 — 원리만) · `law:도허티 문턱` · source `prd`)**: 범위는 **start.default(로그인) 첫 화면 진입 때 한 번만** 도는 `SplitToWeekArt`(18.2) 연출 하나다(「쪼갠 조각이 요일로 옮겨 간다」를 보이는 것이 목적). 반복 · 무한 · 스크롤 연동 없음 — 끝나면 정지 그림으로 남는다. 전체 약 2.8초(2.6~3.0초 안 — 사용자 요청 2026-12-17 「조금 천천히」, 이전 약 1.6초의 약 1.75배). 지연은 SEED duration 토큰의 배수(`calc(var(--seed-duration-dN) * k)`)로 쓴다.
| 순서 | 무엇이 어떻게 | 시작(ms) | 지속 | 이징 | 토큰 |
|---|---|---|---|---|---|
| 0 | 첫 그림 정지 상태: 목표 막대 + 옅은 자리 4 + 빈 요일 칸 7 이 처음부터 보인다 (빈 화면 없음) | 0 | — | — | — |
| 1 | 막대에서 칸 4개가 위에서 떨어져 빈 자리에 들어간다(translateY -48px · scale .9 · 투명 → 제자리) | 175 × (1+n) = 175 · 350 · 525 · 700 | 500 | enter-expressive | 지연 `calc(var(--seed-duration-d2) * 1.75 * (1+n))` · 지속 `calc(var(--seed-duration-d5) * 2)` · `--seed-timing-function-enter-expressive` |
| 2 | (잠깐 멈춤 — 쪼갠 모양을 읽는 시간) | 1200~1400 | — | — | — |
| 3 | **칸이 요일 칸으로 실제로 옮겨 간다**(FLIP): 칸이 사라지며 원래 자리는 옅은 채움 + 「놓음」 체크(18.2 v3)로 남고, 같은 모양의 블록이 칸 위치 · 크기(scale = min(폭비 · 높이비))에서 제자리(요일 칸)로 이동한다 — 발음 → 월 · 단어 → 수 · 듣기 → 목 · 복습 → 토 | 1400 · 1575 · 1750 · 1925 (`calc(var(--seed-duration-d6) * 4 + var(--seed-duration-d2) * 2 + var(--seed-duration-d2) * 1.75 * n)`) | 500 | enter-expressive | 지속 `calc(var(--seed-duration-d5) * 2)` · `--seed-timing-function-enter-expressive` |
| 4 | 마지막에 놓인 칸(토) 위에 새싹이 돋는다(scaleY 0 → 1 · 아래 끝 기준 · 투명 → 불투명) — 한 번 | 2450 (마지막 블록 2425 에 놓인 뒤 · `calc(var(--seed-duration-d6) * 8 + var(--seed-duration-d2) * 0.5)`) | 375 | enter-expressive | 지속 `calc(var(--seed-duration-d5) * 1.5)` · `--seed-timing-function-enter-expressive` |
| 끝 | 약 2825ms 에 정지. 이후 아무것도 움직이지 않는다 | 2825 | — | — | — |
- 카카오 버튼 · 설명 글자 · 약관 안내는 **연출과 관계없이 처음부터** 보이고 눌린다(`disabled` · `pointer-events: none` 금지, 연출 중 클릭은 그대로 약관 시트를 연다).
- `prefers-reduced-motion: reduce` 면 연출 없이 **최종 그림**(순서 3 끝)을 바로 보인다(`animation: none`).
- 위 연출은 start.default 밖(예: 다른 시작 단계 · notice)에 번지지 않는다. 3D 소재는 이 연출에서도 움직이지 않는다(이 화면엔 3D 가 없다, 18.1). 폭죽 · 반짝임 · 축하 연출 금지는 그대로. (2026-12-24 25절 신설로 **시차(stagger)는 이 연출 외에 25절 #11 · #13 도 쓴다** — 「유일한 예외」 문장은 폐기.)
- 시안 구현: `src/preview/start-intro/start.css`(`StartIntro.tsx` 의 Web Animations API · `start.css`). 단계 프레임 캡처: `design/03-rules/start-intro-captures/v3-motion@mobile-f0..f4`(v2 도 남김) (연출 구현은 위 표 + 18.2 구현 메모로 충분 — 시안 코드가 지워져도 된다).
- **움직임 줄이기(`prefers-reduced-motion: reduce`)**: 위 모든 지속 시간을 0.01ms 로(키프레임 반복 1회 · 전환 즉시), 숫자 따라 올라감은 건너뛰고 바로 새 값. 상태 표현(채움 · 취소선 · 색)은 그대로라 정보는 같다.
- 쓰지 않는 것: 계속 도는 로딩 외 반복 애니메이션 · 스크롤 연동 · 폭죽 · 반짝임 · 글로우 · 전체 화면 축하 · 3D 소재의 회전 · 반복 움직임. (**2026-12-24 25절로 풀린 것**: 시차는 #11 · #13 한정 · 시트 · 토스트 밖의 이동은 #2 · #4 · #10 · #12 한정 · 3D 는 #15 등장 한 번 한정 — 이전 「시차 · 시트 · 토스트 밖의 큰 이동 · 3D 소재 움직임 없음」 문장 대체.) 로딩은 SEED `Skeleton` 의 **정지 모양**(SEED 기본의 반짝이는 흐름(shimmer)을 끄고 단색, 11.2).
- 구현(P4): 시트 = SEED `BottomSheet`(mobile) · `ResponsiveDialog`(tablet), 토스트 = SEED `Snackbar` — 움직임은 SEED 기본값을 그대로 쓰고, 이 표는 Custom(체크 · 달성률 · 칸 쌓기 · 블록)과 시안의 기준이다.

## 11. 상태 표현 (`ui-detail:E` · screens.json 상태 계약)
| 상태 | 표현 |
|---|---|
| loading | SEED `Skeleton`(radius 8 · 16) 으로 채워졌을 때와 **같은 틀** · 높이를 유지 (11.2). 주 행동 없음. 3D 없음 |
| empty | 같은 틀 + 3D 한 점(13절 표) + 굵은 한 줄 + 보조 한 줄 + 행동 하나(Custom `StateArt`, `vis-13`). 행동은 섹션 머리 오른쪽 또는 가운데 한 개 |
| error | 3D 한 점(`hero-plug`) + 원인 한 줄 + [다시 시도] 하나. 사과 과잉 금지 |
| 토스트 | SEED `Snackbar` 를 브랜드 면으로 (11.3). 실패는 [다시 시도], 옮김 · 배치 취소는 [되돌리기]. 탭 바 **위**에 뜸 |
| 비활성 | SEED 비활성 모양 그대로 + 이유 한 줄을 버튼 위에 둔다 (`vis-11` 「이유 없는 비활성」 금지, `usability:오류감지성`) |
| 잠김(앞날 체크) | 체크 원 `--seed-color-palette-gray-400` 테두리 · 목록 머리에 한 줄 안내(항목마다 반복하지 않음) |
| 저장 실패(체크) | 체크 · 달성률이 탭 전 값으로 돌아가고 토스트 [다시 시도] |

### 11.1 선택된 선택지 모양 (rv-33 · `ui-detail:F` · `ui-detail:H` · `usability:행동유도성` · `law:폰 레스토르프 효과`)
**꽉 찬 짙은 갈색(`--seed-color-palette-carrot-1000` 면)은 화면의 주 행동 버튼(`BrandActionButton`)과 탭 바 오늘 날짜 표시에만** 쓴다. 고를 수 있는 것(칩 · 목록 선택 · 시트 안 선택지 · 요일 칸 · 두 갈래 전환)의 선택 상태는 다음 세 가지를 함께 쓴다 (색 하나만으로 전하지 않음).
| 상태 | 면 | 테두리 | 표시 | 글자 |
|---|---|---|---|---|
| 선택 안 됨 | `--seed-color-palette-gray-00` | 1px(`calc(var(--seed-dimension-x0_5) / 2)`) `--seed-color-palette-yellow-700` (흰 면 위 4.12 : 1 — 누를 수 있다는 단서) | 없음 | `--seed-color-palette-yellow-900` |
| **선택됨** | `--seed-color-palette-yellow-200`(크림) | 1px `--seed-color-palette-carrot-1000` (굵은 2px 선이 아니라 얇은 1px — 1.1) | **체크 표시**(SVG 16, `--seed-color-palette-carrot-1000`, 칩은 글자 앞 · 목록 선택은 오른쪽 끝) | bold `--seed-color-palette-carrot-1000` (글자 ↔ 면 13.2 : 1) |
- 모서리 · 크기는 안 바뀐다(선택해도 칸이 움직이지 않음 — 체크 자리를 항상 예약). 모양이 알약 · 칩이어도 면이 옅어 주 버튼(짙은 면 · 흰 글자 · 큰 높이)과 구별된다.
- 적용 대상 (전부): 요일 칩(`start.week-days` · `start.week-days-late` 의 `ControlChip` · `chip-day`) · 시작 시기 선택(`start-timing`, `week-opt`) · 샘플 목표 `RadioSelectBox` · 세부목표 · 체크리스트 `CheckSelectBox` · `week-picker` 의 `week-picker-cell`(24.4 — 지금 보는 주 칸의 굵은 선이 선택 표시) · `goal-list` 분야 칩 `goal-category-field`(24.3) · `settings.week-start-sheet` 의 `week-start-option` · `today` 의 `reschedule-day-option` · 두 갈래 전환(`seg2`, 주/월) · `week-plan` mobile 요일 띠에서 고른 날(오늘 표시는 별개: 날짜 칸 carrot-1000 채움 + 크림 글자 = 「오늘」, 선택 = 위 표) · 색 고르기 `ColorSwatchPicker`(8색, 5절 — 선택된 견본에 흰 체크 + 바깥 링 `--seed-color-palette-carrot-1000` · 쓰는 중인 색은 「사용 중」 점).
- SEED 부품은 **변수 재연결로만** 맞춘다: `ControlChip` 선택은 `--seed-color-bg-neutral-solid-muted` → `--seed-color-palette-yellow-200` · 글자 · 아이콘 흰색(`--seed-color-palette-static-white`)이 연결된 자리 → carrot-1000 · `box-shadow: inset` 선을 carrot-1000 `--seed-dimension-x0_5` 로. `RadioSelectBox` · `CheckSelectBox` · `RadioGroupItem` 도 선택 면 · 테두리를 같은 값으로 (체크 표시는 SEED 기본 checkmark 에 색만 carrot-1000).
- 선택 안 된 목록 칸에도 1px 선(`--seed-color-palette-yellow-700`)이 있어야 눌러야 한다는 것이 보인다 (`ui-detail:H`) — 굵기는 1px 이라 1.1 의 굵은 선이 아니다.

### 11.2 로딩 Skeleton — 따뜻한 정지 모양 + 같은 틀 (rv-31 · `ui-detail:E` · `law:심미적 사용성 효과` · `pyramid-5`)
- **색**: 단색 `--seed-color-palette-yellow-300`(흰 패널 위 1.35 : 1). 크림 면(yellow-100 · 200) 위에 직접 놓이는 줄 · 칸만 `--seed-color-palette-yellow-400`(yellow-100 위 1.55 : 1). `--seed-color-palette-gray-*` · `--seed-color-palette-gray-500` 고정은 쓰지 않는다 (차가운 회색 금지). 그라데이션 · 반짝이는 흐름 없음: SEED Skeleton 의 `::after` 흐름(shimmer 애니메이션 · `--seed-gradient-shimmer-neutral`)은 `animation: none` · `background-image: none` 으로 끈다. 로딩 표시는 정보가 아니라 자리 표시라 대비를 높이지 않는다 (글자 · 조작이 없음).
- 모양: radius 8(줄) · 16(칸) 그대로, 칸 · 줄 크기는 default 가 채워졌을 때의 같은 요소 크기 · 간격(3절)을 쓴다. 패널 테두리 · 바닥 가장자리 · 화면 머리 제목 · 탭 바 · 레일은 로딩에도 **실제로 그린다**(Skeleton 으로 바꾸지 않음) — 안쪽 내용만 Skeleton.
- **default 와 같은 틀 (화면 구성 · 폭 · 단 수 · 높이)**:
| 화면 | loading 틀 |
|---|---|
| today | mobile = 머리 > 링 카드 패널(링 자리 원 `calc(var(--seed-dimension-x1) * 24)` + 줄 2) > 오늘 할 일 패널(행 4 — 행 높이 mobile x1 × 18) > 이번 주 띠(7칸) > 목표별 패널. **tablet = default 와 같은 두 칸**: 머리 한 줄 아래 왼쪽 오늘 할 일 패널(행 4 · 높이 x1 × 20) + 오른쪽 이번 주 + 목표별 3칸(`--seed-dimension-x6` 단 사이). 한 칸으로 합치지 않는다 |
| week-plan | mobile = 머리 + 요일 띠 7칸 + 트레이 칸 3 + 하루 1열 **격자**(시간 라벨 열 + 행 x14 × 6). tablet = 트레이 칸 176 패널 + **격자 544**(시간 라벨 40 + 요일 열 7 × 72 머리 + 행 60 × 8). 목록 모양으로 바꾸지 않는다 |
| start | tablet = 가운데 `SurfacePanel` **폭 x1 × 120(480)** 안에 줄(패널이 좁은 기둥으로 접히지 않는다 · 패널 폭은 default 와 같다). mobile = 한 열 · 하단 CTA 자리는 비움 |
| goal-list · goal-detail · past-goals | tablet = 왼쪽 목록 x1 × 96(384) + 오른쪽 상세 **2단**, mobile = 한 열 목록 행 |
| month-view | 격자(7열 × 5~6행 칸) |
| review | 링 카드 + 요일별 칸 영역(칸 5개 분 높이 고정) + 목표별 행 |
| settings · terms · withdraw | 가운데 한 열 폭 x1 × 150 이하(tablet) · 하위 화면 머리(2.1)는 실제로 그림 |
- 로딩 중에는 주 행동 모양 요소 없음(12절). 움직임 줄이기 설정과 무관하게 정지 모양이라 별도 처리 없음.

### 11.3 토스트 — 브랜드 면 · 행동 색 · 위치 (rv-30 · `usability:오류회복성` · `pyramid-2` · `ui-detail:F`)
SEED `Snackbar` 를 그대로 쓰고 **`.seed-snackbar__root` 범위의 SEED 변수만 다시 연결**한다(토스트에만 걸리고 다른 부품은 그대로).
| 자리 | 값 | 대비 |
|---|---|---|
| 면 (`--seed-color-bg-neutral-inverted`) | `--seed-color-palette-carrot-1000` | — |
| 메시지 글자 (`--seed-color-fg-neutral-inverted`) | `--seed-color-palette-yellow-100` | 면 위 **14.2 : 1** |
| 행동 버튼 글자 [다시 시도] · [되돌리기] (`--seed-color-fg-brand` 를 토스트 안에서만) | `--seed-color-palette-yellow-300` bold | 면 위 **11.2 : 1** (4.5 : 1 이상) |
| 모서리 | `--seed-radius-r4` | — |
| 모션 | 10절 그대로 | — |
- 행동 버튼은 글자만이지만 터치 영역이 높이 `--seed-dimension-x12` 이상이어야 한다(SEED `actionButton` 의 확장 영역을 줄이지 않음). 실패 토스트 · 안내 토스트 모두 같은 모양(오류 구분은 글로 — 빨강 면을 따로 두지 않아 한 가족).
- **위치**: 토스트(`snackbar-region`)는 **탭 바와 겹치지 않고 그 위에** 뜬다. mobile: `--snackbar-region-offset` = 탭 바 높이 + `--seed-dimension-x3` (AppNav 가 자기 높이를 `--appnav-height` 변수로 내보내고 이를 쓴다 — 하드코딩 금지. 탭 바가 없는 화면은 하단 고정 CTA 가 있으면 그 높이(`--seed-dimension-x14`) + 아래 여백 `--seed-dimension-x5` + `--seed-dimension-x3`, 없으면 `--seed-dimension-x6`). tablet: 레일이 있어 토스트가 콘텐츠 영역 가운데에 오도록 region 의 왼쪽을 레일 폭 `--seed-dimension-x16` 만큼 띄우고 아래 offset 은 `--seed-dimension-x6`. 시트 · 다이얼로그가 열려 있을 땐 시트 위(SEED 기본 z-index 유지).

### 11.4 입력칸 · 달력 선택색 — 하나로 (rv-40 · `usability:일관성` · `ui-detail:H`)
- **입력칸 테두리**: 안 눌렀을 때 1px(`calc(var(--seed-dimension-x0_5) / 2)`) `--seed-color-palette-yellow-700`(흰 면 위 4.12 : 1) · 입력 중(포커스) `--seed-dimension-x0_5` `--seed-color-palette-carrot-1000`(포커스 링 예외, 1.1 의 5) · 오류 `--seed-color-palette-red-800`. 면 `--seed-color-palette-gray-00`. 같은 폼 안의 `TextField`(이름) · `FieldButton`(기간 · 요일) · 시트 입력칸이 전부 이 한 모양이다. SEED `TextInput` outline 은 테두리를 `--seed-color-stroke-neutral-weak` · `--seed-color-stroke-neutral-contrast` · `--seed-color-stroke-critical-solid` 로 쓰므로 **입력칸 범위에서만** 각각 yellow-700 · carrot-1000 · red-800 으로 다시 연결하고 안 눌렀을 때 선 굵기를 1px, 포커스일 때 2px 로 한다 (전역 연결 금지 — 구분선까지 갈색이 되기 때문).
- **달력 선택색**: 선택한 날짜(시작 · 끝) = 11.1 의 선택 모양과 같다 — 면 `--seed-color-palette-yellow-200` + 테두리 1px `--seed-color-palette-carrot-1000` + bold carrot-1000 글자. SEED `DatePicker` 는 선택 면에 `--seed-color-bg-neutral-inverted`(슬레이트) · 글자에 `--seed-color-fg-neutral-inverted` 를 쓰므로 `DatePicker` 범위에서 `--seed-color-bg-neutral-inverted` → yellow-200, `--seed-color-fg-neutral-inverted` → carrot-1000 으로 연결하고 선택 칸에 `inset` 테두리 carrot-1000 을 더한다. 기간 사이 날짜는 `--seed-color-palette-yellow-100`. 오늘 표시는 글자 bold + 아래 점 없음(선택과 겹치지 않음).
- 입력칸 · 달력 · 선택지의 갈색 = **yellow-700 1px(기본) → carrot-1000(선택 1px · 입력 중 2px 포커스 링)** 한 가족.
- **테두리가 잘리지 않게 (rv-16)**: 입력칸 · 기간 칸 · 오류 상자 부모에 `overflow: hidden` 을 쓰지 않고, 입력칸 가로 폭은 시트 안쪽 여백(`--seed-dimension-x5`) 안쪽에서 끝난다. 포커스 · 선택 테두리가 이웃 칸 · 상자에 가려지지 않도록 칸 사이 `--seed-dimension-x2` 이상.

### 11.5 오류 안내 상자 — 아이콘 · 글자 한 가지 (rv-16 · `usability:오류감지성` · `ui-detail:H`)
`InlineBannerRoot`(start.save-error-banner · form-save-error · restart-save-error · withdraw-error-banner · ~~missed 놓친 일 안내~~)는 **면 `--seed-color-palette-red-200` + 아이콘(`!`) `--seed-color-palette-red-800` + 글자 `--seed-color-palette-red-800`**(면 위 4.8 : 1)으로 한 가지 색을 쓴다. 노란 아이콘 + 빨간 글자 조합은 쓰지 않는다. **today.missed 의 「놓친 일 n」 안내는 오류가 아니므로 이 빨강 상자를 쓰지 않고(수정 라운드 2)** 안내성 상자로 쓴다. 안내성(경고 아닌) 상자 = 면 `--seed-color-palette-yellow-200` + 아이콘 · 글자 `--seed-color-fg-neutral`. 상자 안 행동은 `BrandActionButton` 이 아니라 글자 링크 · small 보조 버튼(주 행동은 화면 하단 하나).

## 12. 주 행동 우세 (`ui-detail:F` · pc-56)
- single 주 행동은 그 화면에서 **가장 크고 대비가 강한 조작 요소**: `BrandActionButton` large(높이 `--seed-dimension-x14`, 전폭 · 하단 고정, 알약 + 바닥 가장자리). 제목이 주 행동보다 먼저 눈에 들어오면 위반.
- collection 주 행동(today 체크 · week-plan 놓기 · goal-list 열기)은 **항목마다 같은 모양**이 가장 강한 조작이어야 한다: 체크 = 목표 -800 테두리 원(터치 x12) · 놓기 = SEED `ActionButton` `neutralWeak` `small`(보조 무게 — 굵은 선 · 갈색 채움 없음, 사용자 지시 1.1). **보조 버튼**(예: [주요목표 추가] · [체크리스트 추가] · [세부목표 추가])은 선 없는 면 `--seed-color-palette-yellow-200` 알약 또는 ghost 글자 버튼(SEED `ActionButton` ghost · neutralWeak)이고 테두리 버튼을 쓰지 않는다 — 한 화면에 테두리 버튼이 3개 겹치지 않게 한다(1.1).
- **week-plan.auto-only 의 [이번 주 계획 확인]은 그 상태의 주 행동**이다(보조 텍스트 아님) → 트레이 칸이 비었으니 그 자리에 안내 한 줄 + `BrandActionButton` (tablet = 트레이 칸 폭 전폭 · mobile = 하루 1열 위 전폭). 이미 계획함이면 **버튼을 두지 않고** 체크 표시가 붙은 한 줄만 보인다(수정 라운드 57 · B-15 · B-09 · 26.4). (pc-56)
- none 상태(loading · future-day · submitting)에는 주 행동 모양의 요소를 두지 않는다. [오늘] 칩 · [뒤로] 는 이동일 뿐이라 SEED `ActionButton` `neutralWeak` `xsmall`(오늘 칩 — rv-97 로 `ActionChip` 이 아니라 이것으로 확정) · ghost 버튼으로 약하게 (시안의 「오늘」 칩은 carrot-1000 채움이지만 높이 `--seed-dimension-x11` 이하 · 한 줄 라벨이라 주 행동보다 약하다).
- 카카오 로그인 · 온보딩 [다음] · 시트 [저장]은 전폭 하단 고정(엄지 위치, `cmp-17`). **start 전 상태의 구체 위치(화면 · 카드 바닥, 안전 영역, 본문 스크롤)는 18.4**.

## 13. 그래픽 (`design/assets/README.md` · `_references/README.md`)
> **[3D 스타일 확정 — 「B 정제된 새틴 3D」 · 사용자 결정 2026-12-17 · `prd`(타깃 20~30대 + 40대) · `law:심미적 사용성 효과`]** 큰 3D(`hero-*`) 11장의 정본 스타일이다(이전 무광 클레이 · chunky 는 폐기). 시험 이미지 `design/assets/_style-test-2026-12-17/b-eng · b-run · b-plan.png` 와 비교표 `compare-sheet.png` 가 기준이다. **생성 지시 접두사 문구는 `design/assets/_prompts/` 에 둔다(이 문서에 옮기지 않음).** 코디네이터가 `hero-*` 11장을 이 스타일로 다시 만들고 있고 **파일 이름은 그대로**다.
> | 항목 | 규칙 |
> |---|---|
> | 재질 | 새틴 표면 + 은은한 반사(과한 광택 · 유리 · 플라스틱 반짝임 금지) |
> | 모서리 | 반경이 작은 정밀한 베벨(둥글고 통통한 형태 금지) |
> | 비례 | 실제 물체의 비례 |
> | 세부 | 이음선 · 각인 · 작은 부속 — 여러 부품으로 공들여 만든 모습 |
> | 조명 | 왼쪽 위 스튜디오 조명(전 세트 같은 방향) |
> | 그림자 | 물체 바로 밑에만 아주 짧게, **어두운 반투명**(알파 최대 0.55 · 흐림 2px · 바닥 면 · 배경 그림자 없음). **어두운 바탕 합성 검사**(`hero-*` 를 어두운 단색 바탕에 얹어 봄)에서 그림자 자리에 밝은 판 · 흰 띠가 보이면 재생성 · 파일 이름은 그대로 |
> | 팔레트 | 아이보리 `#F7F1E6` · 에스프레소 `#3B1E0E` · 머스터드 `#E8B930`(포인트 1곳). 보조 톤은 **물체마다 하나만**: 세이지 `#8FA889` 또는 슬레이트 `#5B6470` |
> | 배경 · 가장자리 | 투명 PNG · 가장자리 알파 정리 · 글자 · 얼굴 · 글로우 · 반짝이 · 그라데이션 배경 없음 |
> | 쓰는 곳 | **큰 그림 자리에만, 화면당 한 점**. 40px 이하 작은 아이콘에는 3D 를 쓰지 않는다(2D 이중 톤 글리프 — 13.3) |
> 이 문서 속 옛 「클레이」 표현은 모두 이 B 스타일로 읽는다(자리 · 크기 · 화면당 한 점 규칙은 그대로).
- **소재는 실제 쓰는 폴더만 쓴다 (수정 라운드 23 · 사용자 요청: 안 쓰는 소스 정리)**: 3D `hero-*.png` 11종 = `design/assets/2-gpt-codex/3d-graphic/`(정본 B 스타일, 앱이 쓰는 `public/assets/3d/` 와 같은 파일) · 로고 = `src/assets/brand/`(`logo-mark.svg` · `logo-mark-mono.svg`) · 2D 아이콘(목표 글리프 · 상태 배지 `review` · `lock` 등) = `src/assets/icon/`(작은 아이콘은 3D 파일 없이 2D SVG — 13.3). 시안 코드는 거기서 복사해 쓴다(`src/preview/a/assets/` · 3D 는 480px 로 줄임). P4 는 쓰는 파일만 `public/assets/` 로 복사. 선택되지 않은 안(B · C · D)의 소재·시안 코드는 `_archive/unselected-variants/` 로 옮겨 보관했다 — 구현(P4)에서 참조 금지.
- **사용자 제공 3D 아이콘 라이브러리(`_references/3d-icon-library/`)는 레퍼런스 전용** — 화면에 그대로 쓰지 않는다.
- **OS 기본 이모지 금지.** 모든 아이콘은 직접 그린 SVG(2D) 또는 생성 3D 이미지다.
- **큰 3D 는 화면당 한 점**: 큰 3D(`hero-*`, 감정 자리 — 머리 · 빈 상태 · 완료 · 오류 · 탈퇴)는 한 화면에 한 개. 같은 화면에 2D 일러스트 장면을 섞지 않는다. 작업 · 조회 화면(목록 · 격자 · 설정)에는 큰 3D 가 없다. 3D 는 움직이지 않는다. **40px 이하 작은 아이콘(목표 · 탭 · 계정 · 예시 카드)에는 3D 를 쓰지 않는다** — 모두 2D 이중 톤 글리프(13.3, 사용자 결정 2026-12-17: 작은 크기에서 3D 질감이 뭉개져 장난감처럼 읽힘). 이전 2026-12-15 의 「미니 3D 아이콘 세트」 허용은 폐기.
- **AI 티 나는 요소 금지**: 이상한 그라데이션 면 · 카드 가장자리 색 띠(둥근 모서리에 잘려 번지는 모양) · 글로우 · 반짝이 · 의미 없는 광택 · 보라-파랑 그라데이션 · 3D 소스의 가장자리 잡티. 목표 색은 띠가 아니라 **원형 배지 · 칸 채움 · 테두리**로 보인다. 3D 소재는 가장자리 알파를 정리한 것만 쓴다 (흰 테두리 · 잡티 있으면 재생성).
- 상태는 강도로: 강조(진한 채움) / 기본(옅은 틴트) / 비활성(회색). 보조 배지는 + · ✓ · ! · → 로 동작 상태.
- 작은 반복 아이콘 = **2D 이중 톤 글리프**(13.3 · 목표 아이콘은 목표 틴트 원형 배지 안, 탭 · 계정은 배지 없음). 방향 화살표 · 닫기 · 더하기 · 시계 · 경고 · 잠금도 같은 격자 · 선 규칙의 글리프. 로고 = 진갈색 판 + 쌓이는 칸 + 새싹(1.2).

### 13.1 화면 × 상태 3D 배치표 (12개 화면)
소재 이름은 `hero-{이름}.png`. `StateArt` 의 `props.asset` 이 seed-map 에 같은 이름으로 적혀 있다.
| 화면 | 3D 한 점 | 없는 상태 · 이유 |
|---|---|---|
| start | default `stacked-blocks`(이름 '차곡' = 쌓기) · summary `sprout`(시작) · error `plug` | loading · 온보딩 단계(goal-select ~ week-days-late · save-error): 작업 화면, 2D 배지 |
| today | default · missed · past-day · past-week-day · future-day = 머리 `sprout` · not-started `sun-cloud` · empty `empty-box` · all-done `medal`(정지 그림) · error `plug` | loading |
| week-plan | empty `calendar` · error `plug` | default · fresh-week · auto-only · loading: 작업 화면, 머리는 2D 배지 (pv-16) |
| goal-list | empty `flag` · error `plug` | default · loading |
| goal-detail | empty `notebook`(체크리스트 비어 있음) · error `plug` | default · loading |
| month-view | empty `empty-box`(이 달에 담긴 기록이 없음) · error `plug` | default · loading |
| review | empty **3D 없음 — 2D 원형 배지 `review` 글리프**(`StateArt` asset `glyph:review`) · week-planned `sprout`(다음 주를 시작함) · error `plug` | default · loading |
| past-goals | empty `empty-box` · error `plug` | default · detail · loading |
| settings | error `plug` | default · loading |
| withdraw | done `door`(떠남, 과장 없음) · error `plug` | default · confirm · submitting · withdraw-error(경고 배너로 충분) · loading |
| terms | error `plug` | default · privacy · loading |
| notice | default `sun-cloud` · session-expired **3D 없음 — 2D 원형 배지 `lock` 글리프**(`glyph:lock`) · maintenance `traffic-cone` | (loading · empty · error 는 required 아님) |
- 기존 10종(`sprout` · `stacked-blocks` · `empty-box` · `medal` · `calendar` · `flag` · `notebook` · `sun-cloud` · `door` · `traffic-cone`)이 모두 쓰인다.
- **소재 하나 = 뜻 하나 (rv-27 · `usability:일관성` · `law:유사의 법칙`)**: 같은 3D 소재가 뜻이 다른 화면에 반복되면 안 된다. 소재별 뜻과 쓰는 곳 — `sprout` = 시작 · 자람(today 머리 · start.summary · review.week-planned) · `stacked-blocks` = 차곡 쌓기(start.default) · `empty-box` = 아직 담긴 것이 없음(today.empty · month-view.empty · past-goals.empty) · `medal` = 오늘 다 함(today.all-done) · `calendar` = 이번 주 계획(week-plan.empty) · `flag` = 목표(goal-list.empty) · `notebook` = 체크리스트 노트(goal-detail.empty) · `sun-cloud` = 안내(today.not-started · notice.default) · `door` = 떠남(withdraw.done) · `traffic-cone` = 점검(notice.maintenance) · `plug` = 연결 끊김(모든 error). 소재가 없는 뜻(돌아볼 기록 없음 · 다시 로그인)은 **3D 를 새로 만들지 않고 2D 원형 배지**(64 · 목표 틴트 없는 크림 yellow-200 면 + 2톤 글리프)로 둔다.
- `StateArt` 의 `asset` 은 `hero-*` 또는 `glyph:{아이콘 이름}`(2D 배지, `src/assets/icon/` 의 `review` · `lock`). 2D 배지 상태에도 한 줄 + 보조 한 줄 + 행동 하나 구성은 같다.
- 남은 검토(새 3D 가 필요해지는 경우만): 돌아볼 기록 없음 전용 `hero-chart`(막대 새틴 3D) · 다시 로그인 전용 `hero-key`(열쇠 클레이) — **지금은 필요하지 않다**(2D 로 해결). 3D 가 더 필요하면 그래픽 담당에게 반송한다.
- **`hero-plug`(끊긴 플러그 3D) 1종 생성 완료** — 모든 error 상태(12곳) 공통, seed-map 의 `StateArt.asset` = `hero-plug`(임시 소재 fallback 없음). `hero-traffic-cone` 은 notice.maintenance 에만 쓴다. 선택: 목표 달성 같은 큰 완료를 만들게 되면 `hero-trophy` 1종 추가(지금 계약에는 해당 상태 없음).
- 3D 소재의 상업 이용 조건은 사용자 확인 사항(17절 4)으로 남는다.

### 13.3 2D 이중 톤 글리프 세트 (사용자 결정 2026-12-17 · 40px 이하 3D 는 모두 2D 로 · `prd` 타깃 · `law:심미적 사용성 효과` · `usability:일관성` · 19.1 · source `custom-spec`)
**대상**: 목표 아이콘(예시 목표 8 + 그 밖 새 목표) · 탭 4 · 계정. 이전 미니 3D 13종(`3d-mini/`)은 **쓰지 않는다**(파일 제작 중단). SVG 는 P4 에서 prototype-builder 가 직접 그린다 — **기존 `src/assets/icon/` 의 `GlyphIcon` 세트(today · week · goal · review · account · eng · run · read · clock · warn · prev · next · plus · close · lock)를 이 규칙으로 넓히고**, 탭 PNG 는 SVG 로 바꾼다. `GlyphIcon` 은 `name` 으로 고르고 크기 · 상태 · 목표 색은 props/CSS 가 정한다.

**그림 격자 · 선 · 모서리** (24 기준, 표시 크기는 비례 확대)
| 항목 | 규칙 |
|---|---|
| 캔버스 | `viewBox="0 0 24 24"` · 그림 영역 **20 × 20**(바깥 여백 2). 원 지름 20 · 정사각 18 · 가로 사각 20 × 16 · 세로 사각 16 × 20(광학 보정, 시각 중심 정렬). 좌표는 0.5 단위 스냅 |
| 선 | `stroke-width` **1.75** 한 가지 · `stroke-linecap/linejoin: round` · 크기가 커져도 같은 비율로 커진다(`vector-effect` 금지). 한 아이콘 안 다른 굵기 금지 |
| 모서리 반경 | 큰 외곽 사각 `rx 3` · 안쪽 작은 부속 `rx 1.5` · 최소 `rx 1`. 같은 위계는 같은 값(19.1 반경 위계의 글리프 판). 뭉툭한 둥근 덩어리 금지 |
| 이중 톤 | 두 층만: **① 주색 선**(`currentColor`) **② 옅은 면**(`--tint`, 도형 안 한 영역 — 아이콘 면적의 30~45%). 주색 채움 면 · 세 번째 색 · 그라데이션 · 그림자 없음. 점 · 구멍 같은 작은 세부는 주색 선(또는 `r 1`~`1.25` 원) |
| 최소 간격 | 선과 선 사이 ≥ 2(24 기준) — 20 표시에서도 뭉치지 않게. 세부는 24 에서 3개를 넘기지 않는다 |
| 접근성 | `aria-hidden`(이름은 이웃 글 · `aria-label` — content.json). 움직임 없음 |

**상태 · 색** (색은 CSS 변수 · SEED 토큰만)
| 쓰임 | 주색 선 | 옅은 면 |
|---|---|---|
| 탭 **활성(on)** | `--seed-color-palette-carrot-1000` | `--seed-color-palette-yellow-300` |
| 탭 **비활성(off)** | `--seed-color-fg-neutral-muted` | **없음**(선 한 층 — 같은 도형 · 같은 굵기, 색 + 면 유무로 구분 · 굵기로 구분하지 않음) |
| 목표 아이콘(원형 배지 40 안 · 글리프 **24**, 배지의 60%) | 그 목표 색 `-800`(기존 `gu-ink`) | 그 목표 색 `-400`(기존 `gu-tint`), 배지 면은 `-200` |
| 계정(원형 면 `--seed-color-palette-yellow-200` 40 안 · 글리프 24) | `--seed-color-palette-carrot-1000` | `--seed-color-palette-yellow-300` |
| 비활성 대비 | 선 대 바탕 ≥ 3 : 1(비텍스트, `measure` 로 확인) | — |
탭 크기: mobile 탭 바 24(1 : 1) · tablet 레일 28. 탭 on 은 선 없는 밝은 면 알약 `--seed-color-palette-gray-00`(1.1) 위에 얹는다. 목표 색을 쓰는 것은 목표 배지 · 블록뿐이다(19.1).

**글리프 목록 · 모양** (한 모양 = 뜻 하나. `GlyphIcon` name · 이름 괄호는 사용자 지시 이름)
| name | 자리 | 모양 (24 격자) | 옅은 면 영역 |
|---|---|---|---|
| `eng`(english) | 예시 · 영어 회화 | 말풍선 둘이 겹침 — 앞(왼쪽 아래) 가로 사각 14 × 11 `rx 3` + 꼬리, 뒤(오른쪽 위) 윤곽만 일부 보임. 앞 풍선 안 점 3개 | 앞 풍선 안쪽 |
| `run`(running) | 예시 · 러닝 | 러닝화 옆모습 — 밑창 직선 + 앞코 곡선 + 발등 선 + 끈 가로선 2 · 코가 오른쪽 | 윗부분(발등) |
| `read`(reading) | 예시 · 독서 | 펼친 책 — 쪽 두 장이 얕은 V, 가운데 책등 선, 줄 선 2 | 두 쪽 면 |
| `stretch`(stretching) | 예시 · 스트레칭 | 말아 둔 요가 매트 — 옆에서 본 원통 + 풀린 띠 한 장(사람 형태 없음) | 풀린 띠 면 |
| `cert`(certificate) | 예시 · 자격증 | 세로 사각 문서 16 × 20 `rx 3` + 위 줄 2 + 아래 원형 인장(지름 6) 리본 꼬리 2 | 인장 · 문서 위 절반 |
| `write`(writing) | 예시 · 글쓰기 | 만년필 — 대각선 몸통 + 펜촉(삼각 + 가운데 홈 · 숨구멍 점) + 아래 짧은 획 선 | 몸통 면 |
| `morning` | 예시 · 아침 루틴 | 지평선 직선 + 떠오르는 반원 해(지름 10) + 광선 3 짧은 선(위 · 좌 45° · 우 45°) | 해 반원 면 |
| `ledger` | 예시 · 가계부 | 장부 — 세로 사각 + 책등 선 · 앞에 동전 원(지름 8) + 가로 줄 2 | 동전 면 |
| `goal` | **탭 목표 전용**(수정 라운드 32 — 목표 데이터 · 목록 · 오늘 카드 · 배지 · 폼에서 쓰지 않는다) | 깃발(가는 기둥 + 오른쪽 삼각 깃발, 정지) | 깃발 면 |
| `target` | 분야 **기타**(`other`)의 아이콘 · 한 가지 뜻(수정 라운드 32 — 더는 「그 밖의 새 목표」 고정 아이콘이 아님) | 과녁(겹원 3 + 가운데 점) | 과녁 가운데 겹원 |
| `health` | 분야 **건강**(수정 라운드 32 · 24.1) | 하트 외곽(폭 19 × 높이 16.5 · 위 두 능선 반지름 약 5 · 아래 꼭짓점 `rx 1.5`) + 안쪽 맥박선(평선 → 짧은 오름 → 깊은 내림 → 평선, 외곽까지 ≥ 2) | 하트 안쪽 중 맥박선 아래 영역(약 35%) |
| `study` | 분야 **공부**(24.1) | 스프링 노트 — 세로 사각 14 × 18 `rx 3` + 왼쪽 가장자리 짧은 제본 선 3 + 안 줄 선 2 + 대각 연필(몸통 폭 4 · 길이 약 11 · 끝 삼각 심, 노트 오른쪽 아래를 가로질러 앞) | 노트 안쪽 중 줄 선 아래 영역 |
| `life` | 분야 **생활**(24.1) | 새싹 + 해 — 줄기 하나 + 엇갈린 잎 두 장(왼쪽 위 큰 잎 · 오른쪽 아래 작은 잎 · 끝이 뾰족한 눈 모양) + 오른쪽 위 해(온전한 원 지름 6 · 광선 · 지평선 없음). 로고 새싹(1.2)과 색(채움 대 선) · 대칭(V 대칭 대 엇갈림) · 판 유무 · 해 유무로 구분 | 두 잎 면(약 30%) |
| `today`(오늘) | 탭 | 책상 달력 한 장 — 가로 사각 18 × 17 `rx 3` · 위 링 2 · 안 체크 한 개 | 달력 아래 몸통 |
| `week`(주간 계획) | 탭 | 3 × 2 칸 격자(칸 `rx 1.5` · 간격 2) 외곽 사각 | 칸 하나(오른쪽 위) |
| `review`(돌아보기) | 탭 | 막대 3개(낮음 · 높음 · 중간, 각 폭 4 `rx 1.5`) + 바닥선 | 가장 높은 막대 |
| `account` | 계정 | 머리 원(지름 8) + 어깨 반원(폭 16) · 이목구비 없음 | 어깨 반원 |
기존 이름(eng · run · read · goal · today · week · review · account)은 유지하고 새 이름(stretch · cert · write · morning · ledger · target · health · study · life)만 더한다. 같은 모양을 다른 뜻에 쓰지 않는다 — 수정 라운드 32: `goal`(깃발) = 목표 탭 전용 · `target`(과녁) = 분야 기타 · 분야 5개 → 아이콘 매핑과 샘플 고유 아이콘 규칙은 24.2. 기존 세트의 **재그리기 여부**(이 격자에 맞지 않으면 다시 그림)는 P4 가 이 표대로 판단한다.

**검증**: 40 · 28 · 24 · 20 표시 캡처에서 윤곽 · 세부가 읽히고 선 굵기 · 반경이 세트 안 같다(19.3). 목표 색 면 사용 위치(배지 · 블록뿐). 미니 3D PNG 참조 0건.

## 14. Custom 사용 규칙 (`DS 재사용 우선`)
- SEED 조합으로 되는 것은 Custom 으로 만들지 않는다. Custom 은 `custom-registry.json` 의 19개만 쓴다 (표시 이름 = 등록 이름). 수정 라운드 2 에서 새 Custom 을 만들지 않고 기존 것을 넓혔다: `SurfacePanel` 에 tone(hero · surface · cell), `GlyphIcon` 에 mini3d 변형, `AppNav` 에 현재 탭 알약 · on/off 이미지, `BrandMark` 새 로고(custom-registry.json).
- Custom 안에서도 값은 SEED 토큰만 쓴다. 새 직접값이 필요하면 규칙(이 문서)에 먼저 토큰으로 올린다.
- SEED 부품의 내부(글자 · 색 · 안쪽 간격)는 덮어쓰지 않는다. 예외: `BrandActionButton` 의 모서리(알약) · 바닥 가장자리 그림자 (글자색은 SEED 기본 흰색 그대로). **P5 라운드 2 에서 정한 변수 재연결 예외**(그 부품 범위의 SEED 변수 값만 팔레트로 다시 연결하고 구조 · 간격 · 글자 크기는 SEED 기본 그대로): `Snackbar` 면 · 글자 · 행동 색(11.3) · `Skeleton` 색 + 흐름(shimmer) 끄기(11.2) · `ControlChip` · `RadioSelectBox` · `CheckSelectBox` · `RadioGroupItem` 선택 모양(11.1) · `TextInput` 테두리 · `DatePicker` 선택색(11.4) · `InlineBannerRoot` 면 · 아이콘 · 글자색(11.5) · **`ActionButton` `criticalSolid` 면(rv-62, 5절 위험 행동 행)**: `--seed-color-bg-critical-solid` → red-800 · `--seed-color-bg-critical-solid-pressed` → red-900 로 그 버튼 범위에서만 다시 연결(hover · loading 은 기본 면과 같은 red-800 유지 — rv-54, 글자 · 크기 · 간격은 SEED 기본). 이 목록 밖 부품은 덮어쓰지 않는다.
- 미선택 안 전용 Custom(`ObjectTile` · `MascotFace` · `StampMark`)과 `directionA` 변형 칸은 등록부에서 제거했다 (A 가 기본).

## 15. flows.md 「P3 에 넘기는 메모」 반영 표
| 메모 | 반영 |
|---|---|
| pc-14 달성률 한 가족 | 7절 |
| pc-15 신호 분리 | 6절 (범례 한 줄 포함) |
| pc-16 첫 화면 위계 (**라운드 15 에서 18.1 로 대체** — 아래는 옛 위계) | start.default: 로고 마크 + 로고타입 > 한 줄 약속(`--seed-font-size-t10` bold) > 3D `stacked-blocks` 한 점 > 카카오 버튼(전폭, 카카오 색). 바탕 yellow-100 · tablet 은 가운데 SurfacePanel. 카카오 노란 버튼은 이 화면 유일한 외부 색 |
| pc-17 today 브랜드 자리 | 8절 |
| pc-55 8일 전환 주 격자 폭 | 2절 (가로 스크롤 · 열 폭 72 유지) |
| pc-56 auto-only 주 행동 | 12절 |
| 브랜드 목표 | 1절 모티프를 로고 · 요일 띠 · 달성률 · 빈 상태 3D 에 반복 |

## 16. 선택안 값 요약 (A + 칸 쌓기 · 구조 · 간격 · 모션 규칙은 위 절)
| 역할 | 값 |
|---|---|
| 한 줄 정체성 | 크림 바탕 · 주인공 카드 한 장만 갈색 2px 테두리 + 바닥 가장자리 · 나머지는 흰 둥근 칸(명도 층) · 갈색 알약 버튼 한 개 · 3D 새틴 한 점 + 2D 이중 톤 글리프 · 칸이 쌓이는 요일 띠 |
| 레퍼런스 근거 | `ref:focustown` · `ref:todayroutine`(칸 쌓기) · `vis-09`~`vis-15` · `cmp-11` · `cmp-14` · `pyramid-5` |
| 페이지 바탕 | `--seed-color-palette-yellow-100` |
| 면 · 트랙 | `--seed-color-palette-yellow-200` |
| 주인공 카드 | 흰 면 + 2px `--seed-color-palette-yellow-800` + 바닥 가장자리 1칸(블러 없음 · 같은 색) · `--seed-radius-r4` (화면당 1개). 그 밖 카드 · 행 = 흰 면 + 선 없음/1px `--seed-color-palette-yellow-300` + `--seed-radius-r3`, 행 사이 `--seed-dimension-x2` |
| 글자 3단 | 제목 · 핵심 숫자 `--seed-color-palette-carrot-1000`(14.2 : 1) / 본문 `--seed-color-palette-yellow-900`(9.6 : 1) / 보조 `--seed-color-palette-yellow-800`(6.0 : 1) |
| 강조 · 주 행동 | carrot-1000 한 가지 (포인트 색 따로 없음) · 알약 + 바닥 가장자리 yellow-800 · SEED 흰 글자 |
| 목표 표시 | 색 5가지(green · carrot · purple · blue · yellow, red 제외 — 5절) + 원형 배지(-200 면 · -800 글리프) + 이름 |
| 완료 블록 채움 | 목표 -800 + 흰 글자 |
| 달성률 | 링 + 가운데 숫자 (오늘 · 목표별) |
| 요일 띠 | **칸 쌓기**(정사각 · 아래에서 위로 · 채움 / 테두리 / 점선 경고 테두리) + n/m. 오늘 = yellow-200 열 면 |
| 체크 | 원(`--seed-radius-full`) 목표 -800 테두리 → 채움 + 체크 그려짐 |
| 탭 | 현재 = 선 없는 밝은 면 알약 + 2D 글리프 on(주색 선 + 옅은 면) + bold 라벨 · 나머지 = 2D 글리프 off(muted 선 한 층) + 보조 라벨. 탭 바 · 레일 면 yellow-200 |
| 아이콘 | 목표 = 원형 배지 40 + 2D 이중 톤 글리프 24 · 탭 = 2D 글리프 24(mobile) · 28(tablet) · 계정 = 원형 면 40 + 글리프 24 · 모두 같은 격자 규칙(13.3) |
| 그래픽 | 큰 3D(B 새틴) 화면당 한 점(13.1) + 2D 이중 톤 글리프 세트(13.3) |
| 로고 마크 | 진갈색 둥근 판 + 쌓인 칸 3개(2+1) + 연두 새싹, 선 없음(1.2) · 로고타입 후보 Jua(확정 전) |
| 주의 | 굵은 선 · 바닥 그림자 = 화면당 주인공 2개(1.1) · 3D 소재 의존(`hero-plug` 생성 완료 · 2D 글리프 13개 생성 전 — 생성 전에는 2D 글리프 fallback) |

## 17. 사용자 확인 — 결정 완료 (2026-12-15 사용자 선택 · 기본값 채택)
1. ~~`BrandActionButton` 글자색 예외~~ — A 는 carrot-1000 면 위 SEED 기본 흰 글자(14:1)라 글자색 예외 **없음**. 남는 예외는 알약 모서리 · 바닥 가장자리 래퍼.
2. 칸 쌓기 모티프(요일 띠 · 로고) — **혼합안으로 확정** (카탈로그 밖 서비스 고유 규칙, 근거 `direction.md`).
3. 서비스명 '차곡'(가칭) — **그대로 진행**, 바뀌면 문구 · 로고만 교체.
4. 3D 소재(Codex 생성 10종 + `hero-plug` 생성 완료) — **화면당 3D 한 점 규칙으로 제한**(13.1). 상업 이용 조건은 배포 전 확인 항목으로 남음.
5. week-plan 2칸 이상 블록 제목 2줄 말줄임 (flows 는 1줄 — tablet 열 폭 72 때문) — 유지.
6. 8일 전환 주 가로 스크롤 규칙 (pc-55) — 유지, flows 에 적을 위치 필요.
7. 목표 색 **8색**(green → carrot → purple → teal → pink → lime → yellow → blue, red 는 경고색과 겹쳐 제외) — 5절. 선택 방식 · 「사용 중」 표시 포함. P5 라운드 2 사용자 결정으로 5색 → 8색(아래 15).
8. **Pretendard Variable 채택**(SIL OFL 1.1, 자체 포함) — SEED 기본 글꼴 스택 밖 글꼴로 확정.
9. ~~D안 1px 선 · 비대칭 반경~~ — 미선택 안이라 **해당 없음**.
10. 레이아웃 수치 **A 기준 확정**: 레일 64(flows 56) · 트레이 칸 176(flows 184) · 격자 행 높이 56~60(flows 40) · 요일 열 머리의 「링」(flows) → 칸 쌓기 · 블록 「목표 이모지 + 왼쪽 띠」(flows) → 원형 배지 + 제목 2줄 · 채움 / 테두리. flows.md 는 구조 파일이라 이번에 고치지 않았다 — 구조 담당이 맞춰 갱신해야 한다.
11. 모션(10절): 체크 · 달성률 · 칸 채움 · 배치 · 시트 · 토스트 · 탭 같은 **반응 모션** + (2026-12-24 · 25절) 전환 · 보상 모션 15개. PRD 「달성 축하 연출」 제외는 폭죽 · 반짝임 · 전체 화면 축하만 유지하고 새싹 보상 모션 3곳은 범위, 3D 는 등장 한 번만 떠오름.
12. (남은 설계 과제) 하루 칸이 5개를 넘을 때 표현(+n 또는 칸 축소) — 시안은 5칸까지만 그렸다. 구현(P4)에서 7을 `+n` 으로 접는 규칙을 정해 확인받는다.
13. **P5 라운드 2 설계 수정 (사용자 재승인 필요 — G3 재승인 한 번으로 묶음)**: 2.1 하위 화면 머리(rv-15) · 2절 today tablet 제목 한 줄 · 링 기준선(rv-13) · 11.2 Skeleton 따뜻한 정지 모양 + 같은 틀(rv-31) · 11.3 토스트 브랜드 면 · 위치(rv-30) · 11.1 선택 모양(rv-33) · 6절 작은 칸 놓침(rv-38) · 11.4 입력칸 · 달력(rv-40) · 7절 칸 의미(rv-41) · 11.5 오류 상자(rv-16) · 13.1 3D 재사용 정리(rv-27). 카탈로그 밖 결정(사용자 확인): Snackbar · Skeleton · 선택지 · 입력칸 · 달력의 변수 재연결(14절 예외), 선택 모양(크림 면 + 갈색 테두리 + 체크), 2D 원형 배지로 대체한 빈 상태 2곳(review.empty · notice.session-expired).
14. **목표 색 선택 규칙 (사용자 재승인 묶음에 포함)**: 8색(red 제외) · 새 목표 기본 = 안 쓰는 첫 색 · 쓰는 색도 선택 가능 + 「사용 중」 점 · 견본 터치 48(`--seed-dimension-x12`) · mobile 4×2 / tablet 한 줄 또는 4×2(5절). yellow-800 이 브랜드 갈색과 같은 값이라 노랑 목표 채움이 브랜드색처럼 보일 수 있음 — **배정 7번째로 미루고** 아이콘 + 이름으로 구별(확인 요청).
15. **카탈로그 밖 · 목표 색 새 3색 (사용자 확인 필요 · `needsUserConfirm`)**: SEED 팔레트에 없는 **청록 · 분홍 · 연두** 3색(각 -200 · -700 · -800 = hex 9개)을 `src/styles/brand.css` 의 `--op-goal-…` 변수로 도입. 값 근거 · 대비 · 구별 거리는 5절 표. `design/stack.json` 에 `brandFile` · `projectVars` 등록 필요(코디네이터 확인). 로고 새싹 연두 `#91b63f` · `#4f6b17` 는 SVG 자산 안에 있어 이 규칙과 별개(코드 hex 아님).
16. **수정 라운드 2 · 시각 품질 정리 (사용자 결정 2026-12-15 · 확인 요청 묶음)**: ① 굵은 선 · 바닥 그림자 = 화면당 주 카드 1 + 주 버튼 1(1.1) ② 글자 3단 · 본문 yellow-900 · 보조 yellow-800(5절) ③ 목록 행마다 둥근 칸(3절) ④ 숫자 글꼴 Fredoka(4절 · 설치 뒤 tabular 확인) ⑤ 새 로고(1.2) · 로고타입 Jua 후보(확정은 사용자) ⑥ 2D 이중 톤 글리프 13개(13.3 · 40px 이하 3D 허용, 큰 3D 는 화면당 한 점 유지) ⑦ week-plan 머리 정리 · 트레이 · 놓침 빨강 제거(2 · 6절). **층 1 은 흰색, 층 2 는 크림**으로 쓴다 — 바탕(yellow-100)과 흰색 사이에 토큰 한 단계가 없어, 사용자가 말한 「바탕 → 한 단계 밝은 면 → 흰 안쪽 칸」을 「바탕 크림 → 흰 면 → 크림 안쪽 칸」으로 옮겼다. 대안: 바탕을 yellow-200 으로 올리면 원래 순서가 되지만 화면 전체 노랑이 짙어진다(사용자 선택).



### 수정 라운드 2 에서 바뀐 절 (2026-12-15)
- 머리 · 1(종이 상자 · 로고 요약) · **1.1(새)** · **1.2(새 · 로고 규격)** · 2(mobile 탭 바 · week-plan 머리 · 트레이) · 3(목록 행마다 칸) · 4(숫자 글꼴 · 글자 3단) · 5(글자 3단 · 층 0/1/2 · 놓침 색) · 6(놓침 빨강 제거) · 8(week-plan 머리) · 9(굵은 상자 · 작은 원 버튼) · 11.1 · 11.4 · 11.5(놓친 일 안내) · 12(보조 버튼) · 13(3D 규칙 · 소재 위치) · **13.3(새 · 2D 글리프 세트 · 생성 지시)** · 14 · 16 · 17(16번)

## 18. start 첫 화면 재설계 · start 주 버튼 위치 (승인 뒤 다듬기 라운드 15 · 사용자 요청 2026-12-17 · `ref:fridgeraid` · `ref:atflee` · `ref:focustown` · `law:피츠의 법칙` · `usability:예측가능성` · `pyramid-5` · `prd`)
시안(v3): `src/preview/start-intro/index.html` (mobile · tablet 캡처 · 모션 단계 프레임은 `design/03-rules/start-intro-captures/`). 기존 1.1(굵은 선은 주 카드 1 + 주 버튼 1) · 1.2(로고 규격) · 13(3D 화면당 한 점) · 5절 색을 그대로 지킨다. 이 절은 start.default 의 위 규칙 중 **위계 · 그림 · 세로 배분 · 모션**과, start **모든 상태의 주 버튼 위치**를 정한다. 값은 모두 SEED 토큰.

### 18.1 start.default 세로 위계 (사용자 지적 1~4 · `ref:fridgeraid`(큰 한 줄 약속 → 쓰는 모습 미리 보여 주기 → 하단 전폭 버튼의 순서만) · `law:폰 레스토르프 효과`)
위에서 아래로 이 순서다. 한 열 · 왼쪽 정렬(왼쪽 선 `--seed-dimension-x5`, `ui-detail:D`).
| 순서 | 요소 | mobile | tablet(카드 안) | 근거 |
|---|---|---|---|---|
| 1 | 로고 줄: 로고 마크(`BrandMark`) + 로고타입 「차곡」 | 마크 **32** + 이름 `--seed-font-size-t10` (Jua 후보 · `--op-font-brand`), 간격 `--seed-dimension-x2` | 마크 **40**(`--seed-dimension-x10`) + 이름 `--seed-font-size-t12` | 사용자 지적 2 · `pyramid-5` |
| 2 | 한 줄 약속 `h1` (키 `brand-promise`) | `--seed-font-size-t11` bold · carrot-1000 · 최대 2줄 · `text-wrap: balance` | `--seed-font-size-t13` bold | `ui-detail:G` |
| 2-2 | 부제 한 줄 (기존 키 `brand-sub` 복원 — 무엇을 하는 앱인지, v2 · 빈 면 보강) | `--seed-font-size-t5` regular · `--seed-color-fg-neutral-muted` · `text-wrap: balance` · 약속과 간격 `--seed-dimension-x3` | `--seed-font-size-t6` | 사용자 지적 3 · `usability:이해가능성` |
| 3 | 주인공 그림 + 3단계 설명 (`SplitToWeekArt` · 18.2) | 흰 카드 = **이 화면의 주 카드 1**(1.1 굵은 선 + 바닥 가장자리 `--seed-dimension-x1`) | 바깥 `SurfacePanel` hero 가 주 카드 → 그림 틀은 선 없이 면 `--seed-color-palette-yellow-100`(층 2) | `ui-detail:F` |
| 4 | 기대치 한 줄 (키 `eta`, 시계 글리프 + 글자) | `--seed-font-size-t4` bold · `--seed-color-fg-neutral-muted`. 칩 · 테두리 · 면 없음(누르는 것으로 안 보이게, `ui-detail:H`) | `--seed-font-size-t5` | 사용자 지적 4 · prd 핵심 과업 1 |
| 5 | 주 버튼 `KakaoLoginButton` (전폭 · 높이 `--seed-dimension-x14`) + 약관 안내 한 줄 | 약관 안내 `--seed-font-size-t3` · `--seed-color-fg-neutral-muted` · 가운데 · 버튼과 간격 `--seed-dimension-x3` | 같음 | `cmp-17` · `usability:예측가능성`(누르면 약관 확인이 먼저 나온다는 예고) |
- **로고 마크 ≤ 이름**: 마크 한 변(px) × 0.8 ≤ 이름 글자 크기(px). 마크 32 → 이름 ≥ t10(26px) · 마크 40 → t12(32px) — 위 표가 이 한 쌍이다. 마크 96(옛 시작 화면)은 더 쓰지 않는다. 1.2 의 「시작 화면 hero 로고 96」은 이 절이 대신한다.
- **옛 구성에서 빠지는 것**: 3D `hero-stacked-blocks`. 3D 는 이 화면에서 쓰지 않는다 — 「화면당 3D 한 점」(13절)의 **start.default 자리는 2D 주인공 그림이 대신**한다(13.1 표의 start default `stacked-blocks` → `SplitToWeekArt`; 소재 `stacked-blocks` 는 어디에도 안 쓰게 된다. start.summary `sprout` · start.error `plug` 는 그대로). 근거: 「차곡 쌓기」만 전하던 3D 로는 이 서비스의 방식(쪼개서 놓기)을 보일 수 없다(사용자 지적 3).
- **쓰지 않는 것(AI 티 금지)**: 그라데이션 · 글로우 · 반짝이 · 광택 · 그림 위 그림자 추가 · 둥근 모서리에 잘리는 색 띠.

### 18.2 주인공 그림 — Custom `SplitToWeekArt` v3 · 앱 화면 미니어처 (`ref:atflee`(고르는 단위를 카드로) · `law:유사의 법칙` · `law:폰 레스토르프 효과` · `usability:일관성` · source `custom-spec`)
**원칙: 자리 표시 막대(와이어프레임) 없이 실제 예시 내용으로 그린다.** 그림이 곧 로그인 뒤 week-plan 의 미니어처라서 「이 앱에서 이렇게 된다」가 전해진다. 목표 색 · 블록 모양은 기존 규칙(5절 목표 색 · week-plan 블록 · `GlyphIcon` 목표 배지)을 **그대로 재사용**한다 — 예시 목표는 「영어 회화 늘리기」, 목표 색 1번(초록 `--seed-color-palette-green-*`, 배정 순서 첫 색), 아이콘 `eng`.
- **구조**: 순서 있는 목록 `ol` 3칸. 칸마다 [번호 알약 + 설명 한 줄(실제 글자 — 보조기기가 읽음)] 아래 그림 한 줄. 그림만 `aria-hidden`.
  1. **목표 막대 (v4 · rv-68 · 버튼처럼 보이지 않게)** — 높이 mobile `calc(var(--seed-dimension-x1) * 9)`(36) · tablet `calc(var(--seed-dimension-x1) * 10)`(40) (앱 주 버튼 `--seed-dimension-x14`(56)보다 낮다) · **면 `--seed-color-palette-yellow-200`(옅은 면) + 선 1px `--seed-color-palette-carrot-1000`** · 글자 `--seed-color-palette-carrot-1000` `--seed-font-size-t5` bold(tablet t6) · 모서리 `--seed-radius-r2`(알약 · `--seed-radius-full` 아님 · 앱 주 버튼 모양 = 전폭 진갈색 채움 알약과 겹치지 않는다). 왼쪽 안쪽 `--seed-dimension-x3` 에 목표 색 원형 배지 24(`GlyphIcon` `eng` · badge · goal 1 · 배지 면 `--seed-color-palette-green-200` + 바깥 1px `--seed-color-palette-green-700` 고리). 배지와 글자 간격 `--seed-dimension-x2_5`. **목표 색은 배지 · 블록에만.** **그림 안에는 `--seed-color-palette-carrot-1000` 채움 면이 없다**(진갈색은 글자 · 1px 선뿐) — 진갈색 채움 + 밝은 글자는 눌리는 주 버튼의 모양이다(`ui-detail:H`).
     **start.default 대비 위계**: 이 화면에서 가장 큰 채운 면 + 가장 강한 조작 신호는 하단 전폭 카카오 시작 버튼(높이 56 · 글자 대비 19.6 : 1)이다. 그림은 설명이라 면 대비가 약한 옅은 면 · 1px 선으로만 그리며 어떤 그림 요소도 버튼보다 진하거나 커 보이면 위반(측정: 그림 안 최대 면 대비 ≤ 버튼 면 대비 이거나 글자만).
  2. **쪼갠 칸 4개(체크리스트) (v3)** — 4열 · 간격 `--seed-dimension-x2` · 칸 높이 mobile `calc(var(--seed-dimension-x1) * 21)` / tablet `calc(var(--seed-dimension-x1) * 24)`. 칸마다 **두 층**: (가) 바닥 **자리(slot)**: **점선 · 빈 칸 모양을 쓰지 않는다**(정지 화면에서 「빠진 것」으로 읽힘). 면 mobile `--seed-color-palette-yellow-100`(틀이 흰색) · tablet `--seed-color-palette-gray-00`(틀이 크림), 선 없음 · 모서리 `--seed-radius-r2` · 안에 같은 글자를 `--seed-color-fg-neutral-muted` 로, 오른쪽 아래 **「놓음」 표시** = 원 지름 `--seed-dimension-x4` 면 `--seed-color-palette-yellow-300` + 체크 선 `--seed-color-palette-carrot-1000` 2/16 둥근 끝(글자 없는 도형 — 장식 · `aria-hidden`, 문구 키 없음). 「놓음」 표시는 칸이 떠난 뒤(연출 순서 3 의 시작 + `--seed-duration-d4`)에 `--seed-duration-d3` 로 나타나고, reduced-motion · 연출 끝 정지 모습에서는 처음부터 보인다. (나) 위 **칸(chunk)** = week-plan 블록과 같은 생김새: 면 `--seed-color-palette-green-200` · 선 1px `--seed-color-palette-green-700` · 모서리 `--seed-radius-r2` · 제목 `--seed-font-size-t4` bold `--seed-color-palette-carrot-1000` + 아래 보조(분량) `--seed-font-size-t2` `--seed-color-palette-green-800` + 오른쪽 아래 목표 배지 16. 칸은 slot 위에 `position: absolute; inset: 0`.
     예시 칸 4개(**제목은 모두 2글자** — 요일 칸에서 줄이지 않고 그대로 보이게): **발음 20분 · 단어 20개 · 듣기 15분 · 복습 10분**(v2 의 「쉐도잉」은 content.json `start.default.art-chunk-1` 의 실제 값 「발음」으로 바꾼다 — C 표).
  3. **주간 7칸 (v3)** — 월~일 한 글자 라벨(`--seed-font-size-t2` bold `--seed-color-fg-neutral-muted`, 키 `common.weekday.short.*` 재사용) 아래 요일 칸(열 간격 `--seed-dimension-x0_5` · 모서리 `--seed-radius-r1_5` · **높이 mobile `calc(var(--seed-dimension-x1) * 20)` / tablet `calc(var(--seed-dimension-x1) * 22)`**(v2: 27/34 → 줄임) · 면 mobile `--seed-color-palette-yellow-100` · tablet `--seed-color-palette-gray-00`). 놓인 블록은 **요일 칸을 꽉 채운다**(`width: 100%; height: 100%` · 빈 윗면 없음): week-plan 좁은 블록(`plan-block` narrow)과 같은 생김새 — 면 green-200 · 선 1px green-700 · 모서리 `--seed-radius-r1_5` · 안쪽 여백 mobile `--seed-dimension-x1` / tablet `--seed-dimension-x1_5` · **제목 2글자 한 줄 mobile `--seed-font-size-t3` / tablet `--seed-font-size-t4` bold**(하한 t2, `.plan-block[data-narrow] strong` 보다 구체적으로 덮을 것) · 위쪽 제목 / 오른쪽 아래 목표 배지 16(`justify-content: space-between`). 칸 → 요일: 발음 → 월 · 단어 → 수 · 듣기 → 목 · 복습 → 토. 360 폭에서 칸 폭 약 39 · 글자 26 안에 들어간다(측정: 제목 `scrollWidth` ≤ `clientWidth`).
  4. **브랜드 새싹 (v3)** — 마지막에 놓이는 칸(복습 · 토) 열의 **라벨 위**에서 돋는다(블록이 칸을 꽉 채워 칸 안에 올릴 자리가 없으므로): 요일 틀 위에 새싹 머리 칸 mobile `--seed-dimension-x6` / tablet `calc(var(--seed-dimension-x6) + var(--seed-dimension-x1))`(`.sw-week` 의 `padding-top`), 새싹 크기 mobile `--seed-dimension-x5` / tablet `--seed-dimension-x6` · 열 가운데 · 라벨과 간격 `--seed-dimension-x1`. 줄기 `--seed-color-palette-green-800` 2.4/24 둥근 끝 + 잎 둘(진한 잎 `--seed-color-palette-green-900` · 밝은 잎 `--seed-color-palette-green-700` — 라운드 51 에서 25.3 새싹과 같은 가족으로 맞춤, 흰 · 크림 바탕 3 : 1 이상 · 25.3 대비표). 로고 새싹(1.2)과 같은 모양을 SEED 초록 토큰으로 옮긴 것이다(로고 쪽 `needsUserConfirm` 그대로).
- **구현 보충 (시안 코드에서 옮김 — v3)**: ① 번호 라벨: 한 변 `--seed-dimension-x5` 정사각 · 면 `--seed-color-palette-yellow-300` · 숫자 `--seed-color-palette-carrot-1000` `--seed-font-size-t2` · tabular-nums · 모서리 `--seed-radius-r1_5`, 설명 글자 `--seed-font-size-t4` bold `--seed-color-fg-neutral`, 라벨과 설명 간격 `--seed-dimension-x2`, 한 칸 안 위(설명) · 아래(그림) 간격 `--seed-dimension-x2`. ② 칸 · 자리 안쪽 여백: 위아래 `--seed-dimension-x2` · 좌우 `--seed-dimension-x2_5`, 글자 두 줄(제목 / 분량) 사이 `--seed-dimension-x0_5`, 자리 안 글자 제목 `--seed-font-size-t4` bold · 분량 `--seed-font-size-t2`(tabular-nums). ③ 칸(chunk)은 자리 위에 `inset: calc(var(--seed-dimension-x0_5) / -2)` 로 얹어 자리 가장자리를 덮는다. ④ 요일 틀: 7열 · 열 간격 `--seed-dimension-x0_5` · 라벨과 칸 간격 `--seed-dimension-x1` · 새싹 머리 칸은 틀의 위 여백. ⑤ 놓음 체크: 칸 오른쪽 · 아래에서 `--seed-dimension-x2`. ⑥ 이동 시작 변환: `translate(칸 중심 − 블록 중심) scale(min(칸 폭 / 블록 폭, 칸 높이 / 블록 높이))` → `none`, 칸은 지연 시점에 즉시(1ms) 투명, 블록은 시작 변환 상태로 즉시 나타난 뒤 d6 동안 이동. 칸 drop 은 `translateY(-48px) scale(.9)` + 투명 → `none`, 지연 `--seed-duration-d2` × (1 + n), 지속 `--seed-duration-d6`, 이징 `--seed-timing-function-enter-expressive`, `fill: both`. ⑦ 막대 글자 줄바꿈 없음 · 막대 안 가운데 세로 정렬.
- 칸 사이 세로 간격 mobile `--seed-dimension-x5` · tablet `--seed-dimension-x6`, 그림 틀 안쪽 여백 mobile `--seed-dimension-x4` · tablet `--seed-dimension-x5`. 굵은 선 없음(주 카드 틀 하나만 — mobile 그림 카드 · tablet 바깥 카드).
- **기존 모티프 재사용**: 칸 = 할 일 한 번(1절) · 요일 칸 = week-plan 격자 축소판 · 새싹 = 로고. 3D 없이도 브랜드 온기는 크림 · 둥근 모서리 · 바닥 가장자리 카드 · 새싹에서 나온다. 반짝임 · 글로우 · 반복 금지.
- **정지 그림 규칙**: 연출이 없어도(reduced-motion · 연출 끝) 위 최종 상태가 뜻을 완성한다 — 목표 막대 / 「놓음」 체크가 있는 옅은 자리 4 / 요일 칸을 꽉 채운 블록 4 + 새싹.
- 구현 메모(시안 코드 삭제 뒤에도 구현 가능하도록): 각 블록의 **시작 위치 = 같은 번호 칸(chunk)의 중심**, 크기 비율 = 칸 폭 / 블록 폭. 마운트 직후(레이아웃 계산 뒤 · 첫 페인트 전) 두 요소의 `getBoundingClientRect` 로 `translate(dx, dy) scale(s)` 를 구해 Web Animations API 로 `translate(dx,dy) scale(s) → none` 을 돌린다(FLIP). 지연 · 지속은 `getComputedStyle` 로 읽은 SEED duration 변수의 배수 — 값을 코드에 적지 않는다.

### 18.3 세로 배분 — 빈 면 없애기 (사용자 지적 1 · `usability:미니멀리즘` · `ui-detail:M`)
원칙: **내용을 위에 몰고 버튼만 바닥에 붙이지 않는다.** 그림이 남는 높이를 흡수한다. 위 · 아래 묶음 사이 빈 줄은 `--seed-dimension-x10`(40) 이하.
| 크기 | 세로 배분 |
|---|---|
| mobile 360×800 | 위 여백 `--seed-dimension-x8`(32) → 로고 줄 34 → `--seed-dimension-x4` → 약속 38~76 → `--seed-dimension-x3` → 부제 22~44 → [남는 높이 절반] → 그림 카드(≈ 395) → `--seed-dimension-x5` → 기대치 24 → [남는 높이 절반] → 버튼 56 → `--seed-dimension-x3` → 약관 18 → 아래 `calc(var(--seed-dimension-x6) + env(safe-area-inset-bottom))`. 남는 높이는 두 곳에 **같게** 나눈다(`justify-content: space-between` + 가운데 묶음 `flex: 1`). 800 에서 두 곳 각각 약 40(v2 캡처 기준). 더 큰 화면(844 이상)에서 남는 곳이 `--seed-dimension-x10` 을 넘기면 **그림의 세 줄 높이**(막대 · 칸 · 요일 칸)를 각각 최대 `--seed-dimension-x4` 씩 키운다 |
| tablet 820×1180 | 가운데 카드 폭 `calc(var(--seed-dimension-x1) * 120)`(480) · 안쪽 여백 위 `--seed-dimension-x10` · 좌우 `--seed-dimension-x8` · 아래 `--seed-dimension-x8` · 묶음 사이 `--seed-dimension-x8`. **카드 높이와 자리는 18.4 가 정한다(발의 y 고정이 우선)**: default 카드 높이 = `min(calc(var(--seed-dimension-x1) * 240), calc(100dvh - var(--seed-dimension-x1) * 38))`(1180 에서 960). 그림 비중(칸 · 요일 칸 높이)은 18.2 tablet 값. 카드 안 빈 줄은 `--seed-dimension-x10`(40) 이하 |
- 1.1 굵은 선 · 바닥 가장자리는 mobile = 그림 카드 · tablet = 바깥 카드. 한 화면 한 곳.
- 주 버튼(카카오)은 연출과 관계없이 처음부터 눌린다. 연출 중 `pointer-events` · `disabled` 를 쓰지 않는다.

### 18.4 start 모든 상태의 주 버튼 · 이전 · 진행 표시 위치 (사용자 지적 2026-12-17 · 12절 「전폭 하단 고정」의 구체값 · `cmp-17` · `ref:fridgeraid`(다음 버튼 바닥 전폭) · `ref:atflee`(목록이 길어도 버튼 바닥 고정) · `law:피츠의 법칙` · `usability:예측가능성`)
**원칙: 주 버튼은 내용 바로 뒤가 아니라 화면(tablet 은 카드)의 바닥에 있다. 내용이 길면 본문만 스크롤한다.** 단계가 바뀌어도 버튼 자리가 같아 손가락이 같은 곳을 누른다.
| 영역 | mobile < 640 | tablet ≥ 640 (가운데 카드 폭 480) |
|---|---|---|
| 틀 | 화면 높이 가득(`min-height: 100dvh`)의 세로 3층: **머리(고정) / 본문(`flex: 1 1 auto` · `min-height: 0` · 세로 스크롤) / 발(고정)** | 같은 3층이 카드 안에 있다. **카드는 아래 기준으로 붙는다(rv-64)**: 카드 바닥이 화면 바닥에서 늘 `calc(var(--seed-dimension-x1) * 28)`(112) 위(`margin-top: auto`, 세로 가운데 아님). 높이는 **모든 start 상태에서 같다(rv-70)**: `min(calc(var(--seed-dimension-x1) * 240), calc(100dvh - var(--seed-dimension-x1) * 38))`(1180 에서 960) — default · loading · error · 시작 흐름 단계(goal-select 부터 summary · save-error) 모두. 그래서 카드 위 끝(1180 에서 108) · 바닥 · 주 버튼 y 가 어느 상태로 넘어가도 같다. 내용이 더 길어도 늘리지 않고 **본문만 카드 안에서 스크롤**(옛 단계 카드 640 · 위 428 빈 면은 폐기). 화면 위 최소 여백 `--seed-dimension-x10`(40) |
| 머리(윗줄) | 위 `calc(var(--seed-dimension-x3) + env(safe-area-inset-top))` · 높이 `calc(var(--seed-dimension-x1) * 11)`(44) · [이전] 왼쪽(`--seed-dimension-x5`) + 진행 표시 n/6 `StepProgress` 한 줄(2.1 그대로). 스크롤해도 머리는 안 움직인다 | 카드 안 윗줄, 같은 높이 · 카드 안쪽 여백 `--seed-dimension-x8` |
| 본문 | 질문 제목(`--seed-font-size-t9`) 부터. 위 간격 `--seed-dimension-x4` · 좌우 `--seed-dimension-x5` · **아래 여백 `--seed-dimension-x4`**(마지막 항목이 발 선에 붙지 않게) | 좌우 카드 안쪽 여백 · 같은 규칙 |
| 발(주 버튼 영역) | 화면 바닥에 `position: sticky; bottom: 0` · 면 `--seed-color-palette-yellow-100`(본문과 같은 바탕이라 목록이 아래로 비쳐 보이지 않는다) · 위 `--seed-dimension-x3` · 좌우 `--seed-dimension-x5` · **아래 `calc(var(--seed-dimension-x4) + env(safe-area-inset-bottom))`** · 안에 [이유 한 줄(있을 때)] → 버튼(전폭 · 높이 `--seed-dimension-x14`) 세로 간격 `--seed-dimension-x3`. 본문이 넘쳐 가려질 때만 발 위에 1px `--seed-color-palette-yellow-300` 선(그라데이션 · 그림자 금지) | 카드 **바닥에** 붙는다(`margin-top: auto`) · 아래가 늘 화면 바닥에서 112 위라 **[다음] · 주 버튼의 y 는 모든 단계 · 직접 입력 전환에서 같다**(발 안 줄 수가 달라도 버튼은 맨 아래 → 위쪽 줄만 늘고 준다) · 면 `--seed-color-palette-gray-00` · 아래 카드 안쪽 여백 `--seed-dimension-x8` · 위 `--seed-dimension-x4` · 버튼은 카드 폭 전폭 |
- **상태별 적용** (모든 상태에서 같은 3층 틀):
| 상태 | 발의 버튼 | 본문 |
|---|---|---|
| default(로그인) | [카카오로 시작하기] + 약관 안내 | 18.1 · 18.3 |
| loading | 없음(주 행동 none) — 발 자리를 비우되 본문이 틀을 채운다 | Skeleton 정지 모양을 본문 가운데에 |
| error | [다시 로그인] | `StateArt`(plug) · 제목 · 설명을 본문 가운데 |
| save-error | [다시 저장] | 오류 안내 상자 맨 위 + 고른 내용 요약 |
| goal-select · period · sub-goals(-custom) · checklists(-custom) · week-days(-late) | [다음 · 확인] 계열 확인 버튼(그 단계 `confirm-…`) + 비활성일 때 이유 한 줄 | 단계 질문 + 선택 영역 |
| summary | [오늘 시작하기] | 요약 카드 |
- **goal-select 는 「분야 칩 줄 + 예시 목표 카드 6~8개」로 길어질 수 있다고 전제**한다(`ref:atflee` · `ux-01`): 칩 줄과 카드 목록은 **모두 본문 안**에서 스크롤하고 버튼은 발에 고정. 칩 줄 · 격자 · 발 구성은 **18.6 이 정한다**(보류 해제).
- **tablet 우선순위 = 하나: 화면 안 요소가 조작 · 단계 전환으로 움직이지 않는다(라운드 11 · 사용자 결정 2026-12-17 「위 고정 + 칩 화면만 예외」 · `usability:예측가능성` · `law:피츠의 법칙`)**. ① 주 버튼 y 고정 → ② **질문 제목 y 고정** → ③ 빈 면은 그 안에서 줄인다(rv-64 · 「카드 높이를 내용으로 낮춘다」 폐기). **세로 가운데 정렬(`margin-block: auto`)은 쓰지 않는다**(단계를 넘길 때마다 제목이 위아래로 뛰어 손 · 눈이 자리를 다시 찾는다 — 라운드 10 의 가운데 묶음은 폐기). `ref:atflee`(질문 · 선택이 한 덩어리) · `usability:미니멀리즘` · `law:근접성의 법칙` · `ui-detail:M` · rv-78 · rv-79 · rv-80. **(2026-12-24 25절 #4 로 한 가지 좁힘: 단계 전환 때 질문 제목 · 선택 영역이 가로로만 32px 밀려 들어오는 것은 허용 — 제목 · 주 버튼 · 머리 · 발의 세로 위치(y)는 여전히 절대 안 움직인다.)**
  - ⓐ **본문 묶음 위 고정(`stage-group`)** — 본문 안 [질문 제목 + 선택 영역 + (period 만) 한 줄 설명]을 한 묶음으로 묶고 **본문 맨 위에서 시작**한다(머리 · 진행 표시 아래 고정 간격 `--seed-dimension-x4` — 18.4 본문 행 그대로). 그래서 **모든 단계에서 질문 제목 y 가 같다**(1180 에서 오차 0). 묶음 안 간격: 질문 제목 ~ 선택 영역 `--seed-dimension-x4` · 기간 칸 ~ 한 줄 설명 `--seed-dimension-x3`. `margin-block: auto` 없음 · 묶음이 본문보다 길면 본문만 스크롤(아래 여백 `--seed-dimension-x4`). goal-select(-filtered) 의 분야 칩 줄은 묶음 안 첫 요소 다음에 놓이며 스크롤 때 `sticky: top 0` 규칙(18.6)은 그대로다.
  - ⓐ-2 **요약 블록은 본문 바닥에 붙는다(`picked-summary`)** — 묶음 밖 본문 마지막 요소로 `margin-top: auto`(발 바로 위, 본문 아래 여백 `--seed-dimension-x4` 위). 선택 영역 끝과 요약 사이에 **남는 빈 면이 생기는 것이 정상**이다(요약이 위로 뜨지 않는다 — 요약 위치도 단계마다 같아진다). 요약이 없는 단계는 빈 면이 선택 영역 끝 ~ 발 위로 이어진다.
  - ⓑ **빈 줄 정의 · 상한** — **빈 줄 = 선택 영역(보조 한 줄 설명 포함) 끝 ~ 요약 블록 위(요약이 없으면 발 선 위)**. **`calc(var(--seed-dimension-x1) * 50)`(200)를 넘지 않는다. 예외는 goal-select · goal-select-filtered · period · checklists-custom 넷뿐**(사용자 확인 2026-12-17: 「움직이지 않음 우선, 내용이 짧은 단계의 빈 면은 선택 영역과 요약 사이에 남는 것을 허용」 — goal-select 류는 고른 분야의 예시 수가 적은 경우 · 예시 카드를 늘리거나 키우지 않는다). 그 외 단계는 예외 없이 상한을 지킨다. 위 빈 줄은 없다(묶음이 위에서 시작).
  - ⓒ **선택 영역 키우기를 끝까지 쓴다(tablet)** — 질문 제목 `--seed-font-size-t10`(26 · tablet 모든 start 단계 같은 값 · mobile 은 t9 그대로) · period 기간 칸 높이 `calc(var(--seed-dimension-x1) * 14)`(56) · sub-goals(-custom) · checklists(-custom) 행 사이 `--seed-dimension-x5`(20, 18.4 이전 8) · checklists-custom 입력 줄 높이 `calc(var(--seed-dimension-x1) * 14)`(56) · **직접 추가 [+] 버튼은 tablet 에서 입력 줄과 같은 높이 `calc(var(--seed-dimension-x1) * 14)`(56)** (크기 공통 규칙은 바로 아래 줄). goal-select-filtered 의 예시 카드는 키우지 않는다(18.6 — 선택 유지 신호). **예외 넷을 뺀 단계에서 상한을 넘을 때 채우는 순서**(가운데 정렬 금지 · 예외 단계에는 적용하지 않는다 — 채우지 않고 빈 면을 둔다): ① 위 ⓒ 값 적용 ② 요약 줄 간격 `--seed-dimension-x2` → `--seed-dimension-x3`(요약 높이 늘림 · 바닥에 붙어 위로 자란다) ③ 선택 영역 행 사이 `--seed-dimension-x5` → `--seed-dimension-x6`(목록 단계 한정) ④ 그래도 넘으면 구현하지 않고 보고(새 내용을 지어 채우지 않는다).
  - **직접 추가 [+] 버튼 — 모든 크기(mobile · tablet) 공통 (rv-81 · `law:피츠의 법칙` · `usability:접근성`)** — 직접 추가 [+] 버튼(DirectRow — sub-goals(-custom) · checklists(-custom))은 크기 구분 없이 입력 줄과 같은 높이 · 폭 높이 모두 최소 `calc(var(--seed-dimension-x1) * 11)`(44) · 위 끝 맞춤. tablet 은 입력 56 → [+] 56, mobile 은 입력 줄 높이(현재 52)를 따른다(이전 40 은 44 미만이라 폐기).
  - ⓓ **period 한 줄 설명(`period-facts`)** — 기간 칸 바로 아래 한 줄(18.4b). 타일 2개(기간 한눈에)는 폐기.
  - **단계별 예상 빈 줄**(tablet 820×1180 · 본문 S · 빈 줄 = S − 위 간격 x4(16) − 묶음(제목+선택+설명) − 요약 · 근거: rv-74/rv-74c 측정값 + ⓒ · 구현 뒤 측정으로 확인):
| 단계 | 본문 S | 제목+선택(+설명) | 요약 | 빈 줄(선택 끝 ~ 요약/발) | ≤ 200 |
|---|---|---|---|---|---|
| goal-select | 680 | 72 + 432 = 504 | 없음 | 160 | 예 · **예외 단계** |
| goal-select-filtered | 680 | 72 + 303 = 375 | 없음 | 289 | **예외 단계(사용자 확인 2026-12-17)** |
| period | 776 | 96 + 83 + 40(설명) = 219 | 62 | **479** | 예외 단계(사용자 확인 2026-12-17) |
| sub-goals | 776 | 96 + 404 = 500 | 89 | 171 | 예 |
| sub-goals-custom | 776 | 96 + 487 = 583 | 89 | 88 | 예 |
| checklists · week-days · week-days-late | 776 | 선택 영역 ≥ sub-goals 이상 → ≥ 500 | 116~143 | ≤ 144 | 예(구현 뒤 측정) |
| checklists-custom | 750 | 96 + 181 = 277 | 116 | **341** | 예외 단계(사용자 확인 2026-12-17) |
| save-error | 776 | 72 + 481 = 553 | 없음 | 207 → 고른 내용 요약 카드(오류 안내 상자 아래) 줄 간격 x2→x3 · 카드 안쪽 위아래 x1 씩 추가 ≈ 187 | 예(적용 후 · 구현 뒤 측정, 못 맞추면 보고) |
| summary | 776 | 72 + 577 = 649 | 없음 | 111 | 예 |
  - **측정**: 모든 start 상태 × tablet 에서 카드 위 끝 · 카드 바닥 · [주 버튼] 아래 끝 y 가 같다(오차 0 · default · loading · error 포함) · **질문 제목 y 가 모든 단계 · 상태 전환(직접 입력 · 칩 변경 · 요약 유무)에서 같다(오차 0)** · 빈 줄 ≤ 200(goal-select · goal-select-filtered · period · checklists-custom 제외). mobile 은 빈 줄이 발 위에 남아도 된다(엄지 위치 고정, `cmp-17`) · 위 고정 · 요약 바닥 붙임은 mobile 에도 같다(mobile 은 요약 `display: none`).

### 18.4a 「지금까지 고른 것」 요약 블록 `picked-summary` (rv-70 · 사용자 결정 2026-12-17 「단계 카드도 960」 · `usability:변화제시성` · `usability:인식보다 회상`(앞서 고른 것을 다시 외우게 하지 않는다) · `ui-detail:H` · `ui-detail:M` · source `custom-spec`)
카드를 960 으로 맞추면 짧은 단계의 카드 안 빈 면이 커진다. 그 빈 면을 **앞 단계에서 이미 고른 것의 목록**으로 채운다. 새 컴포넌트 없이 SEED `Text` + 순서 없는 정의 목록(`dl`)으로 만든다(seed-map `picked-summary`).
- **자리 · 보임**: tablet(≥ 640) 전용. **본문 바닥에 붙는다**(`stage-group` 밖 본문 마지막 요소 · `margin-top: auto` · 발 바로 위, 라운드 11 — 18.4 ⓐ-2). 선택 영역과 요약 사이에 빈 면이 남는다(요약이 위로 떠 제목 · 선택 영역 위치를 움직이지 않게 하려는 것 · `usability:예측가능성`). 빈 줄 상한은 18.4 ⓑ(goal-select · goal-select-filtered · period · checklists-custom 만 예외). 본문이 길어 스크롤하면 선택 영역 뒤를 따라 이어진다(고정하지 않는다). 요약 블록 끝 ~ 발 선은 본문 아래 여백 `--seed-dimension-x4`.
- **모양 (선택 영역보다 약하게 · 누르는 것으로 안 보이게)**: 면 없음 · 테두리 없음 · 위 구분선 1px `--seed-color-palette-yellow-300` + 위 안쪽 `--seed-dimension-x4`. 화살표 · 칩 · hover · 포커스 없음(조작이 아님 — `ui-detail:H`). 제목 `common.start-stage.picked.title`: `--seed-font-size-t3` bold `--seed-color-fg-neutral-muted`(질문 제목 t9 · 선택 영역 글자 t4 이상보다 작다). 제목과 목록 간격 `--seed-dimension-x2`.
- **줄(라벨/값)**: 줄 간격 `--seed-dimension-x2`. 2열 격자: 라벨 열 폭 `calc(var(--seed-dimension-x1) * 20)`(80) · 열 간격 `--seed-dimension-x3`. 라벨 `--seed-font-size-t3` regular `--seed-color-fg-neutral-muted` · 값 `--seed-font-size-t4` regular `--seed-color-fg-neutral`(bold · carrot-1000 · 채움 면 없음 — 선택 영역의 강조 위계를 넘지 않는다). 값은 한 줄 · 넘으면 말줄임(`text-overflow: ellipsis`), 숫자는 `.num` 가 아닌 문장 속 숫자라 Pretendard. 줄바꿈은 라벨 안 금지(`white-space: nowrap`).
- **어느 단계에 어떤 줄이 나오나**(그 단계 이전에 이미 정해진 것만 · 키는 ux-writer 의 `common.start-stage.picked.*`):
| 단계 | 줄 |
|---|---|
| goal-select · goal-select-filtered | 없음 → 블록 자체를 그리지 않는다(빈 제목만 남기지 않는다) |
| period | 목표 |
| sub-goals · sub-goals-custom | 목표 · 기간 |
| checklists · checklists-custom | 목표 · 기간 · 세부목표 {n}개 |
| week-days · week-days-late | 목표 · 기간 · 세부목표 {n}개 · 체크리스트 {n}개 |
| summary · save-error | 없음(이미 요약 화면 — 같은 정보를 두 번 보이지 않는다) |
- **mobile 에서는 보이지 않는다(`display: none` — 보조기기에도 읽히지 않음)**. 검토 결과 맞는 판단이다: ① mobile 은 카드가 아니라 화면 전체(100dvh)가 틀이고 본문은 원래 스크롤 — 채울 빈 면이 없다 ② 목록은 발 위 엄지 영역 근처에 줄을 더해 마지막 항목과 주 버튼 사이를 늘린다(`cmp-17`) ③ 같은 정보가 머리의 진행 표시 · 질문 제목 맥락에 있다. 빈 면이 있는 큰 화면에서만 의미가 있다. 값이 정해지지 않은 줄은 그리지 않는다(자리 표시 `—` 금지).
- 위계 확인(측정 · 18.2 와 같은 방식): 블록 안 글자 크기 ≤ t4 · 채움 면 0 · 블록 높이 ≤ 선택 영역 높이.
- 시트(약관 동의 등)의 [저장] 류 주 버튼은 기존 `sheet-footer`(시트 바닥) 규칙 그대로다 — 이 표는 시트 밖 화면 틀이다.

### 18.4b period 한 줄 설명 `period-facts` (라운드 11 · rv-80 · 옛 「기간 한눈에」 타일 2개는 폐기 · `usability:변화제시성`(고른 기간이 얼마나 긴지 바로 보인다) · `usability:가시성`(조작처럼 보이는 상자는 만들지 않는다) · `ui-detail:H` · `ui-detail:M` · source `custom-spec`)
- **자리 · 보임**: tablet(≥ 640) 전용 · **start.period 에만**. `stage-group` 안 기간 칸 바로 아래 `--seed-dimension-x3`. mobile 은 `display: none`(보조기기에도 안 읽힘 — 같은 값이 기간 칸에 날짜로 있다). 기간 칸이 비면 그리지 않는다.
- **모양(조작처럼 보이지 않는 보조 글자)**: **한 줄 문장 하나** · 면 · 선 · 그림자 · 모서리 · 아이콘 없음 · `--seed-font-size-t4` regular `--seed-color-fg-neutral-muted`(기간 칸 글자보다 약하게) · 왼쪽 정렬 · 한 줄 · 넘으면 말줄임 · 화살표 · hover · 포커스 없음. 숫자는 문장 속 숫자라 Pretendard.
- **내용**: 「{weeks}주 동안 이어가요」 한 문장. 주 수 = `ceil(일수 ÷ 7)`(시작일 · 목표일을 모두 센 일수 기준, 기간 칸에서 이미 계산되는 값 — 새 정보를 만들지 않는다).
- **키**: `screens.start.period.facts.summary`(자리 표시 `{weeks}`) 하나(ux-writer 가 content.json 에 만들었다). **쓰지 않음 표시**: `screens.start.period.facts.weeks-label` · `weeks-value` · `days-label` · `days-value` 4개는 코드가 더는 읽지 않는다 — 삭제는 ux-writer · 코디네이터 결정(참조가 없으면 지워도 `lint-code-copy` 에 영향 없음). testid: `period-facts`(이 한 줄에 그대로 · 옛 `period-facts-weeks` · `period-facts-days` 는 쓰지 않는다).
- seed-map: `period-facts` = SEED `Text` 한 줄(kind `seed`). 새 Custom 없음.

### 18.5 라운드 15 에서 바뀐 곳 (이 절 외)
- 2절 start(tablet) 행 · 12절 마지막 줄 · 13.1 표 start default 3D → 18절이 구체값을 가진다. 15절 pc-16 첫 화면 위계는 18.1 로 대체. 10절에 **start.default 소개 연출 예외** 한 줄(모션 표 포함).

### 18.6 v3 — 시작 흐름 나머지: goal-select · goal-select-filtered · 진행 표시 3구간 (라운드 15 · 구조 승인 반영 · `ref:atflee`(분야로 거르고 카드 고르기) · `ref:fridgeraid`(버튼 바닥 고정) · `ux-01` · `cmp-18` · `cmp-24` · `cmp-30` · `law:힉스의 법칙` · `law:피츠의 법칙` · `usability:변화제시성`)
18.4 의 3층 틀(머리 / 본문 / 발)을 그대로 쓴다. **18.4 의 「칩 줄 · 한 줄/가로 스크롤은 보류」 문장을 이 절이 대체한다.** 값은 SEED 토큰.

**본문(스크롤 영역)** 위에서 아래: 질문 제목(`--seed-font-size-t9`) → 간격 `--seed-dimension-x4` → **분야 칩 줄**(`goal-category-chips`) → 간격 `--seed-dimension-x3` → 예시 카드 격자. 좌우 `--seed-dimension-x5`.
| 요소 | mobile < 640 | tablet ≥ 640 (카드 폭 480 · 안쪽 좌우 `--seed-dimension-x8`) |
|---|---|---|
| 분야 칩 줄 | SEED `ControlChip`(size `medium`) 5개 한 줄 · 줄바꿈 없음 · 칩 사이 `--seed-dimension-x2` · 가로 스크롤(스크롤바 숨김 · 스냅 없음). **끝 처리**: 줄이 좌우 `--seed-dimension-x5` 여백 밖 화면 가장자리까지 이어져(`margin-inline: calc(var(--seed-dimension-x5) * -1); padding-inline: var(--seed-dimension-x5)`) 오른쪽 칩이 반쯤 잘려 「더 있다」를 알리고, 마지막 칩 뒤 여백 `--seed-dimension-x5`. 그라데이션 · 화살표 버튼 금지(19절). 칩 면 · 글자 = 기존 `day-chip`(11.4) 값 그대로, **선택 칩 = 면 `--seed-color-palette-yellow-200` + 선 `--seed-dimension-x0_5` `--seed-color-palette-yellow-800` 한 가지**(11.1 · 굵은 선은 1.1 의 「주 행동」이 아니므로 1px `--seed-color-palette-yellow-800` 로 낮춤). 칩을 바꾸면 선택된 칩이 줄 가운데로 스크롤. 칩 터치 높이 ≥ `calc(var(--seed-dimension-x1) * 11)`(44, 보이는 높이 `ControlChip` medium + 위아래 투명 여백). **칩 줄은 스크롤 때 본문 위에 붙어 남는다**(`position: sticky; top: 0` · 면 `--seed-color-palette-yellow-100` / tablet `--seed-color-palette-gray-00`, 아래로 스크롤해 가려질 때만 아래 1px `--seed-color-palette-yellow-300` 선) | 같음. 5개가 한 줄에 다 들어가면(폭 ≥ 약 380) 가로 스크롤 없이 정렬(끝 잘림 없음) |
| 예시 카드 격자 | **2열**(`repeat(2, minmax(0, 1fr))`) · 간격 `--seed-dimension-x3` · 카드 폭 약 154 | **3열** · 간격 `--seed-dimension-x3` · 카드 폭 약 130 · 마지막 줄 빈 칸은 왼쪽 정렬로 둠(채우지 않음) |
| 카드 | SEED `RadioSelectBox`(한 번에 하나) · 높이 **내용 맞춤 · 최소 `calc(var(--seed-dimension-x1) * 29)`(116 = 안쪽 12 + 배지 40 + 간격 8 + 이름 2줄 44 + 안쪽 12)**, 격자 행은 같은 높이(`grid-auto-rows: 1fr`) · 안쪽 `--seed-dimension-x3` · 모서리 `--seed-radius-r3` · 선 1px `--seed-color-palette-yellow-300`. 카드 안은 세로 `justify-content: space-between`(rv-66): **아이콘 배지 40**(원 · 면 그 목표 색 `-200` · 안 2D 이중 톤 글리프 **24** — 13.3 · 18.7) 위 · **이름 `--seed-font-size-t5` bold carrot-1000 최대 2줄**(`-webkit-line-clamp: 2` · `text-wrap: balance`)은 카드 **아래**에 붙는다 — 이름이 1줄이어도 위 12 · 아래 12 로 위아래가 균형이고 남는 높이(약 22)는 배지와 이름 사이 | 이름 `--seed-font-size-t4` · 그 밖 같음 |
| 선택 표시 | **테두리 + 체크 한 가지**(vis-08 · 11.1): 선택된 카드는 면 `--seed-color-palette-yellow-100` · 선 `--seed-dimension-x0_5` `--seed-color-palette-yellow-800`(굵은 선은 이 카드 하나뿐) + 오른쪽 위 체크 원(지름 `--seed-dimension-x5` · 면 `--seed-color-palette-carrot-1000` · 체크 `--seed-color-palette-gray-00`). 색만으로 구분하지 않는다(체크 도형 + 테두리) | 같음 |
- **칩은 보기만 바꾼다(선택 유지)**: 다른 분야로 바꿔도 선택 카드 표시만 그 분야에 없을 뿐 선택은 풀리지 않는다 → 아래 `selected-goal-line` 과, 본문 격자 아래의 **`selected-elsewhere-note`**(아래)가 알린다. **goal-select-filtered** 는 러닝 선택 + 칩 `study` 모습: 카드 2개(영어 · 자격증)만 보이고 어느 카드에도 선택 표시가 없고, 격자 바로 아래 안내 블록 + 고정 영역에 「고른 목표: 러닝 습관 만들기」가 있고 [다음]이 켜진 모습이 시안 · 구현 기준이다. 카드가 2개뿐이어도 격자는 같은 열 수(왼쪽 정렬)이고 카드 높이를 키우지 않는다(2개가 커지면 선택 유지 신호가 묻힘). tablet 에서 이 상태의 빈 면(격자 아래 안내 블록 끝 ~ 발 위 약 289)은 **허용 예외**다(사용자 확인 2026-12-17 · 18.4 ⓑ) — 가운데 정렬 · 카드 키우기로 줄이지 않는다.
- **고른 목표가 다른 분야에 있다는 안내 (rv-67 · `usability:변화제시성` · `usability:오류회복성` · `ui-detail:M` · source `custom-spec`)**: 본문 안 **카드 격자 바로 아래**, 간격 `--seed-dimension-x6`(24). 요소 2개: ① `selected-elsewhere-note` — 문구 키 `screens.start.goal-select-filtered.selected-elsewhere`(자리 표시 `{goal}` = 고른 목표 이름 · `{category}` = **고른 목표가 속한 분야**), 글자 `--seed-font-size-t4` · `--seed-color-fg-neutral` · 이름 부분 bold `--seed-color-palette-carrot-1000` · 최대 2줄 · `text-wrap: balance` ② `go-to-category-button` — 키 `screens.start.goal-select-filtered.go-to-category`(자리 표시 `{category}` = **같은 분야, 고른 목표가 속한 분야**), SEED `ActionButton` `ghost` `small` · 글자 `--seed-color-palette-carrot-1000` medium · 오른쪽 `chevron` 12 · 터치 높이 `calc(var(--seed-dimension-x1) * 11)`(44), 위 간격 `--seed-dimension-x2`. 블록 면 `--seed-color-palette-yellow-200` · 선 없음 · 모서리 `--seed-radius-r3` · 안쪽 `--seed-dimension-x4`(카드처럼 보이지 않게 선 · 체크 없음 · 선택 대상 아님) · 폭 = 격자 폭. 높이 약 `x4 + 글자 22~44 + x2 + 44 + x4` = 96~118. **보이는 때**: 고른 목표가 있고(직접 입력 제외) 그 목표의 분야가 **지금 칩 분야와 다르고** 칩이 「전체」가 아닐 때만. 칩이 「전체」이거나 고른 목표가 지금 칩 분야 안에 있으면 보이지 않는다. **누르면**: 칩이 `{category}` 칩으로 바뀌고(선택은 그대로 · 칩 줄이 그 칩을 가운데로 스크롤) 카드 격자에 선택 표시가 나타나며 안내는 사라진다. 효과: mobile 본문 끝 ~ 발 사이 빈 줄 316 → 약 180(24 + 약 112 만큼 채움). **tablet 은 `stage-group`(질문 제목 + 칩 줄 + 격자 + 안내 블록)이 본문 맨 위에서 시작하고(질문 제목 y 고정 · 18.4 ⓐ) 아래 빈 면 약 289 가 남는다 — goal-select · goal-select-filtered 만 허용된 상한 예외(사용자 확인 2026-12-17)**. 칩 줄 · 격자 · 안내 블록은 한 덩어리로 붙어 있어(격자 ~ 안내 `--seed-dimension-x6` 그대로) 고른 목표 안내가 격자에서 떨어지지 않는다. 카드 · 안내 블록은 키우지 않는다(선택 유지 신호 — 위 「카드가 2개뿐이어도」). 새 요소 · 새 문구 없음. 접근성: 블록은 `role="status"` 아니라 일반 문단 · 버튼은 이름에 문구 키 글자 그대로.
- **발(하단 고정 영역)**: 18.4 발 규칙 + 이 순서 — 위에서 아래 ① **「직접 입력할게요」 텍스트 링크**(cmp-30 3순위: 면 · 테두리 없음 · `--seed-font-size-t4` medium · `--seed-color-fg-neutral-muted` · 밑줄 · 왼쪽 정렬 · 터치 높이 `calc(var(--seed-dimension-x1) * 11)`) → ② **`selected-goal-line`**(`--seed-font-size-t4`: 「고른 목표: 」 `--seed-color-fg-neutral-muted` + 이름 bold `--seed-color-palette-carrot-1000` · 한 줄 말줄임 · 없으면 muted 한 가지 「아직 고른 목표가 없어요」 · 높이 `calc(var(--seed-dimension-x1) * 10)`(40) · 이름 탭 = 그 카드의 분야 칩으로 이동 + 그 카드로 스크롤, 직접 입력이면 입력창 포커스 · 이름 영역에 탭 표시로 오른쪽 `--seed-dimension-x1` 간격 `chevron` 12 가는 선) → `--seed-dimension-x3` → ③ **[다음]**(전폭 · 높이 `--seed-dimension-x14`). 발 위 `--seed-dimension-x3` · 아래 `calc(var(--seed-dimension-x4) + env(safe-area-inset-bottom))`(tablet 은 카드 안쪽 여백). 링크는 칩 · 카드 수와 무관하게 늘 같은 자리고 스크롤 없이 닿는다.
- **「직접 입력할게요」를 누르면**: ① 링크 자리가 SEED `TextField`(높이 `calc(var(--seed-dimension-x1) * 12)` · 11.4 값)로 바뀌고 포커스된다(고정 영역이 그만큼 커지고 본문이 줄어든다). ② **키보드 위 붙음**: 문서 `viewport` 에 `interactive-widget=resizes-content` 를 두어 키보드가 올라오면 레이아웃 높이가 줄어 발(`sticky; bottom: 0`)이 키보드 바로 위에 붙게 한다(지원 안 하는 브라우저는 `visualViewport` 의 `resize` 로 발에 `transform: translateY(-키보드 높이)`). 입력창 · [다음]이 키보드에 가리지 않는다. ③ 입력을 지우면 카드 선택 · 줄 · [다음]은 「없음」 상태로(줄 「아직 고른 목표가 없어요」 · [다음] 잠금).
- **[다음] 잠금**: `--seed-color-bg-disabled` · `--seed-color-fg-disabled`. 잠금 이유는 줄이 겸한다(18.4 「이유 한 줄」 자리 = `selected-goal-line`).
- **진행 표시 `StepProgress` 3구간 (flows 공통 · pc-62)**: 머리 한 줄(높이 44) 안 [이전] 오른쪽에 **구간 3개**를 둔다. 구간마다 위 이름(`--seed-font-size-t3`) + 아래 칸 2개(높이 `--seed-dimension-x2` · 칸 사이 `--seed-dimension-x1` · 모서리 `--seed-radius-r0_5`), 구간 사이 `--seed-dimension-x2`. 지나온 칸 · 지금 칸 = `--seed-color-palette-carrot-1000`, 남은 칸 = `--seed-color-palette-yellow-200`. **지금 칸이 든 구간의 이름만 bold `--seed-color-palette-carrot-1000`**, 나머지 이름은 regular `--seed-color-fg-neutral-muted`(굵기 + 명도 두 가지로 한 가지 강조, `ui-detail:F`). **n/6** 은 오른쪽 끝 보조 숫자(`--seed-font-size-t2` · `--seed-color-fg-neutral-muted` · tabular-nums · 숫자 글꼴 `.num`). 구간 이름: 고르기 = 1~2칸(goal-select · goal-select-filtered · period) · 쪼개기 = 3~4칸(sub-goals · sub-goals-custom · checklists · checklists-custom) · 놓기 = 5~6칸(week-days · week-days-late · summary). 보조 기기에는 「쪼개기 3/6」식 한 문장으로 읽힘(구간 이름 + n/6, 키 아래 C 표). 막대 · [이전] 의 `data-testid` 는 그대로.
- 접근성: 카드 격자는 라디오 그룹(`role="radiogroup"`) · 칩 줄은 `role="tablist"` 가 아니라 토글 버튼 묶음(`aria-pressed`). 선택 도형은 색 외에 체크 + 테두리.

### 18.7 예시 목표 아이콘 8개 — 2D 이중 톤 글리프 (사용자 결정 2026-12-17: 40px 이하 3D → 2D · 13.3 가 정본 · `usability:일관성` · source `custom-spec`)
- **자리**: goal-select · goal-select-filtered 의 예시 카드 왼쪽 위 · 이후 goal-list · goal-detail 의 목표 배지(같은 규칙).
- **크기**: 배지 원 지름 **40**(`calc(var(--seed-dimension-x1) * 10)`) · 안 글리프 **24**(viewBox 24 1 : 1, 배지의 60%). 24 이하 자리(블록 · 트레이 · 월간 · 18.2 미니어처)는 같은 글리프의 16 · 20 표시를 쓴다. **3D PNG 는 쓰지 않는다**(`goal-*.png` · `3d-icon/` 제작 중단).
- **색 규칙**: 배지 면 = 그 예시 목표의 목표 색 `-200`, 글리프 주색 선 = 목표 색 `-800`, 옅은 면 = 목표 색 `-400`(13.3 상태 표). 8개 예시는 8색을 **하나씩 서로 다르게** 배정한다(같은 색이 카드 두 장에 겹치지 않게 · `law:폰 레스토르프 효과`). 기존 배정(영어 = 1 초록)은 유지, 새 5개는 남은 번호를 prototype-builder 가 msw 데이터에 정한다. 원에 선 · 그림자 · 그라데이션 없음.
- **글리프 8개**(name ← 목표): `eng` ← 영어 회화 늘리기 · `run` ← 러닝 습관 만들기 · `read` ← 독서 챌린지 · `stretch` ← 매일 스트레칭 · `cert` ← 자격증 공부 · `write` ← 매일 글쓰기 · `morning` ← 아침 루틴 만들기 · `ledger` ← 가계부 쓰기. 모양 · 옅은 면 영역은 13.3 표. SVG 는 P4(prototype-builder)가 `src/assets/icon/` 에 그린다 — **파일이 오기 전까지 시안 · 구현은 `GlyphIcon` 의 기존 `eng` · `run` · `read` 와 새 5개의 임시 `goal` 글리프를 쓴다**(규칙 자체는 그대로).

### 18.8 v3 그래픽 성숙도 반영 (이 절의 상세는 19절)
18.2 의 모서리 · 점 · 둥글림 값은 19절 기준을 따라 v2 → v3 에서 `--seed-radius-r3 → --seed-radius-r2`(막대) · `--seed-radius-r2_5 → --seed-radius-r2`(칸 · 자리) · `--seed-radius-r2 → --seed-radius-r1_5`(요일 칸 · 블록) · 번호 알약 `--seed-radius-full → --seed-radius-r1_5`(정사각 라벨)로 낮췄다. (이 문서의 반경은 모두 전체 토큰 이름으로 적는다.)

## 19. 그래픽 성숙도 기준 (사용자 지적 2026-12-17 · 타깃 20~30대 + 40대 · `prd` 타깃 · `law:심미적 사용성 효과` · `llm-inferred`)
원칙: **성인 생산성 앱 수준의 정교함** — 실제 앱 UI 의 축소판처럼 비례와 위계가 맞고, 장난감 같지 않다. 브랜드의 따뜻함은 크림 · 진갈색 · 노랑의 색과 새싹에서 나오고 **형태의 뭉툭함에서 나오지 않는다**. 2D 와 3D 모두에 적용한다.
### 19.1 2D 기준 (SplitToWeekArt · 배지 · 아이콘 · 칩 · 카드)
| 항목 | 규칙 | 값 |
|---|---|---|
| 비례 | 미니어처는 실제 화면 부품과 같은 비 · 같은 구조(블록 = week-plan 블록, 칸 = 체크리스트 행의 압축). 아이콘 · 배지가 담는 칸 면적의 40% 를 넘지 않는다 | 배지 16 / 24 / 40 세 단계만(그 사이 값 금지) |
| 모서리 반경 위계 | 안쪽 요소일수록 작다. 같은 위계는 같은 값 | 주 카드 `--seed-radius-r5`(1.1 한 곳) > 카드 · 입력 `--seed-radius-r3` > 막대 · 칸 · 자리 `--seed-radius-r2` > 요일 칸 · 블록 · 번호 라벨 `--seed-radius-r1_5` > 체크 막대 칸 `--seed-radius-r0_5`. **`--seed-radius-full` 은 사람 · 알림 점 · 주 버튼 알약 · 원형 배지(목표 · 체크)만** |
| 선 두께 | 구조선은 1px 한 가지, 강조선(굵은 선)은 `--seed-dimension-x0_5`(2px) 가 주인공 1곳(1.1) | 1px `--seed-color-palette-yellow-300`/`-700` · 칸 테두리 목표 색 `-700` |
| 글자 하한 | 의미 있는 글자(예시 내용 포함)는 `--seed-font-size-t2` 이상. `--seed-font-size-t1` 은 쓰지 않는다(장식 포함) | 요일 칸 블록 제목 mobile t3 · tablet t4 |
| 색 절제 | 한 화면의 색 = 브랜드 진갈색 `--seed-color-palette-carrot-1000` · 노랑 `--seed-color-palette-yellow-*` · 중립 + **목표 색은 배지 · 블록에만**. 큰 면(막대 · 카드 틀)에 목표 색을 쓰지 않는다 | 18.2-1 |
| 유아틱 요소 금지 | 지름 `--seed-dimension-x6` 이상의 채워진 장식 점 · 원 · 버튼 모서리 반경이 높이의 1/2 인 큰 알약(주 버튼 제외) · 과한 둥글림(`--seed-radius-r4` 이상, 주 카드 제외) · 한 요소 안 서로 다른 둥글림 · 비누방울 같은 광택 · 스티커 같은 두꺼운 외곽선 · 장난감 같은 비율(몸집 대비 큰 머리 · 눈) | 위 값 |
| 아이콘 선 | 2D 글리프는 한 가지 선 굵기(24 기준 1.75~2) · 모서리 둥근 끝 · 주색 채움 면과 선을 섞지 않음(옅은 면 + 주색 선 이중 톤은 13.3 규칙대로 허용) · 광학 정렬 | `GlyphIcon` 기존 |
### 19.2 3D 기준 (B 정제된 새틴 3D 확정 · 13절)
- 큰 3D(`hero-*`)만, 화면당 한 점. 재질 · 비례 · 조명 · 그림자 · 팔레트는 13절 표가 정본이다. 보조 톤은 물체마다 하나(세이지 또는 슬레이트).
- 같은 세트는 같은 시점 · 같은 조명 방향 · 같은 재질 한 가지. 3D 와 2D 가 한 화면에 섞일 때 2D 를 3D 질감에 맞춰 뭉툭하게 만들지 않고 19.1 기준을 지킨다.
- 40px 이하에는 3D 를 쓰지 않는다(13.3 · 사용자 결정 2026-12-17).
### 19.3 검증
- 시안 캡처에서: 요일 칸 블록 제목 `scrollWidth ≤ clientWidth` · 글자 하한 · 같은 위계 반경 일치(코드 grep `--seed-radius-` 위계표) · 목표 색 면 사용 위치(막대 · 카드 틀에 없음).
### 19.4 결정 기록 (사용자 결정 2026-12-17)
- 큰 3D = 「B 정제된 새틴 3D」, 40px 이하 작은 아이콘 = 「정교한 2D 이중 톤 글리프」. 근거: 타깃(20~30대 + 40대)에게 「믿을 만하고 깔끔함」이 앞서고, 32~40 크기에서 3D 질감은 뭉개져 장난감처럼 읽힌다(비교표 `compare-sheet.png` 의 40 · 32 확대 칸). 이전 제안(§19.4 초안)은 이 결정으로 확정되었다.

## 20. 수정 라운드 23 — 시간 입력 · 보기 전환 자리 · 트레이 캐러셀 · 요일 칸 (최종 검수 회차 15 · rv-87 · rv-88 · rv-95 · rv-97 · rv-98)

- **시간 지정 = SEED `TimePicker` (rv-87 · `ui-detail:L` · `usability:일관성` · `usability:접근성` · `law:피츠의 법칙` · source `ds-spec`)**: 놓기 시트(week-plan mobile `BottomSheet` · tablet `PlaceSheetPanel`)의 「시간 정하기」는 브라우저 기본 `<input type="time">` 을 쓰지 않는다(전 화면 금지). 구성 = 펼치는 한 줄 SEED `FieldButton`(라벨 + 현재 값 + chevron · 높이 `--seed-dimension-x12` 이상) → 누르면 **시트 안에서** `TimePicker`(`@seed-design/react` 2.6.1 · props `value`/`defaultValue` = `{ hour(0~23), minute }` · `onValueChange` · `minuteStep` = **10**(1·5·10·15·30 중) · `locale` `ko-KR` · `disabled`)가 펼쳐진다. 휠이 시트 본문 흐름 안에 놓여 **시트 제목 · 닫기 줄을 덮지 않는다**(브라우저 선택기처럼 떠 있는 층 금지 · 시트 본문 스크롤로 들어가고 [놓기] 주 버튼은 하단 고정 유지). 「시간 미정」으로 되돌리는 글자 버튼을 펼친 영역 아래에 둔다. 색 · 모서리 · 글자는 SEED 기본(`--seed-color-bg-neutral-weak` 선택 띠 · `--seed-radius-r2` · `--seed-font-size-t10-static`)을 덮어쓰지 않는다 — **예외: tablet `PlaceSheetPanel` 의 좁은 칸은 26.4 값**(수정 라운드 57 · B-07).
- **보기 전환 [주][월] 자리 (rv-95 · `usability:일관성` · `law:제이콥의 법칙`)**: 주간 계획 · 월간 보기 두 화면 모두 SEED `SegmentedControl` 은 **머리 줄 오른쪽 끝에 고정**한다. [오늘] 칩(SEED `ActionButton` `neutralWeak` `xsmall`)은 그 **왼쪽**, 두 화면 같은 순서. tablet 에서도 두 화면 본문 폭을 같게 둔다(머리 줄 마크업 · 래퍼도 같은 모양 — 빈 `div` 로 자리를 맞추지 않는다).
- **트레이 캐러셀 (rv-88 · `ui-detail:M` · `usability:행동유도성` · `law:피츠의 법칙`)**: 미배치 트레이 가로 줄은 화면 가장자리까지 풀블리드(본문 좌우 여백을 음수 margin 으로 밖까지), 안쪽 시작 · 끝 여백은 `scroll-padding-inline`(= 본문 여백)과 같은 `padding-inline` 으로, 카드 단위로 멈춘다(`scroll-snap-type: x mandatory` · 카드 `scroll-snap-align: start`). 다음 카드 일부(반쯤)가 보이게 카드 폭을 둔다(`calc(var(--seed-dimension-x1) * 62)`, 2절 week-plan mobile). 그라데이션 · 화살표 금지(19절).
- **요일 칸 `chip-day` = Custom `DayChip` (rv-97)**: 요일(+날짜) 한 칸 선택 버튼(start 요일 · today 놓친 일 옮기기 · week-plan 놓기 시트 · 목표 편집 반복 요일). SEED `ControlChip` 은 한 줄 라벨이라 쓰지 않는다 → `custom-registry.json` `DayChip` 등록, `seed-map.json` 의 해당 요소를 `kind: custom` 으로 바꿈. 선택 모양은 11.1 그대로.
- **오늘 칩 = SEED `ActionButton` `neutralWeak` `xsmall` (rv-97)**: 코드가 맞다 — 오늘로 돌아오는 이동 한 번이라 선택 상태가 없고 `ActionChip` 의 필터 · 토글 뜻과 다르다. seed-map 의 `ActionChip` 를 모두 이것으로 바꿈(today · week-plan · month-view).
- **WeekStrip · MonthGrid 를 Custom 으로 두는 사유 (rv-98)**: SEED `WeekDatePicker`/`DatePicker` 에는 `renderDateCellSupplement`(날짜 셀 아래 부가 콘텐츠)가 있어 검토했다. 그러나 둘 다 날짜 **선택** 부품이라 셀 높이가 고정이고 칸 쌓기(칸 5개 높이) · 목표 색 · 놓침 빗금 · 보기 전용(선택 역할 없음)을 그릴 수 없어 Custom 을 유지한다. 등록 사유 문구를 이 사실대로 고침.
- **그래픽 소재 위치 (사용자 요청)**: 3D = `design/assets/2-gpt-codex/3d-graphic/` · 로고 = `src/assets/brand/` · 아이콘 = `src/assets/icon/` (13.1 · 13.3 의 소재 이름 그대로, 위치만 바뀜).

## 21. 수정 라운드 24 — 요일 칸 보강 · 시간 표기 · 놓침 색 정정 (최종 검수 회차 16 · rv-97 · rv-102 · rv-104)

- **요일 칸 적용 범위 보강 (rv-97 · 수정 라운드 24)**: `DayChip` 은 week-plan 배치 수정 시트의 옮길 요일(`edit-day-option`)과 목표 상세 체크 항목 폼의 반복 요일(`repeat-day-chip`) · 주 횟수 숫자 칸(`repeat-count-chip`)에도 쓴다(전부 `seed-map.json` 에 `kind: custom` 으로 매핑). 숫자 칸은 한 글자 `b.num` 만 두는 한 줄 변형 · 폼 안 칸 높이는 `calc(var(--seed-dimension-x1) * 11)`. 근거 `usability:일관성` · `law:유사의 법칙`.
- **시간 표기 = 12시간제 (rv-102 · `usability:일관성` · `prd`(가정) · source `ds-spec`)**: 화면에 보이는 시간 값은 모두 「오전 9:00」 · 「오후 2:30」 형식이다(SEED `TimePicker` 휠이 오전/오후 12시간제만 지원하므로 휠과 값 줄이 같은 표기). 24시간 「09:00」 표기를 화면에 쓰지 않는다. 내부 값 · 저장 값은 `HH:MM` 그대로 두고 표시할 때만 바꾼다: 0~11시 = `common.time.format-am`(「오전 {h}:{mm}」) · 12~23시 = `common.time.format-pm`(「오후 {h}:{mm}」). `{h}` 는 12시간 값(0시 · 12시 = 12, 앞자리 0 없음), `{mm}` 는 두 자리 분. 적용: 놓기 시트 `place-time-toggle` 값 · 배치 블록 · 오늘 행의 시간 줄 · 수정 시트 · **주 격자 시간 축 라벨**(rv-106: 축 칸 폭 `calc(var(--seed-dimension-x1) * 11)`(44 · rv-109) 안의 라벨 글자 영역 40(오른쪽 여백 `--seed-dimension-x1` 뺀 값)에 들어가는 짧은 꼴 `common.time.axis-am` · `common.time.axis-pm` 키, 같은 12시간 값 규칙) · **점검 안내 `notice.maintenance` 의 「끝나는 시각」**(rv-107: `fmtTime` = `common.time.format-am/pm` 적용). 이 목록 밖에 24시간 표기가 남지 않는다.
- **체크 줄 누를 영역 (rv-103 · `law:피츠의 법칙` · `usability:접근성`)**: SEED `Checkbox` 는 행 높이 32 가 고정이라 줄 `min-height` 가 먹지 않는다. 체크 줄은 **누를 영역(줄 전체 `label`)이 높이 `calc(var(--seed-dimension-x1) * 11)`(44) 이상**이 되게 감싸고, SEED `Checkbox` 자체 크기는 그대로 둔다.
- **tablet 놓기 패널 [놓기] 버튼 높이 (rv-105)**: 기존 규칙에 없어 추가한다 — 높이 · 최소 폭 모두 `calc(var(--seed-dimension-x1) * 11)`(44) 이상(`law:피츠의 법칙`). mobile 과 같다.
- **놓침 색 정정 (rv-104)**: `custom-registry.json` 의 `WeekStrip` · `WeekBars` · `PlanBlock` 의 놓침 색을 옛 red-800/red-200 에서 현재 규칙(5·6절)과 코드(`app.css`)의 `--seed-color-palette-yellow-700` 점선(작은 칸 실선 + 빗금) + `--seed-color-palette-yellow-200` 면으로 맞췄다. 빨강은 오류에만.
- **주 격자 시간 축 라벨 ↔ 격자 간격 (rv-109 · `usability:가독성` · `law:근접의 법칙` · source `ds-spec`)**: 축 칸 폭을 `--seed-dimension-x10`(40)에서 `calc(var(--seed-dimension-x1) * 11)`(44)로 넓히고, 라벨은 오른쪽 정렬 + 오른쪽 안쪽 여백 `--seed-dimension-x1`(4)을 둔다. 라벨 끝과 격자 시작점 사이 최소 4 이상. 라벨 글자 영역은 44 − 4 = 40 으로, 「오전 10」 · 「오후 12」 같은 두 자리 짧은 꼴(rv-106 `axis-am` · `axis-pm`, 12px)이 그대로 한 줄에 들어간다. 근거(칸 폭): mobile 증거(폭 360)에서 7일 격자 폭이 264(칸 약 37.7)인데 축 칸 +4 로 260(칸 약 37.1)이 된다 — 0.6 줄 뿐이고 요일 칸 최소 폭 `calc(var(--seed-dimension-x1) * 9)`(36) 이상을 지킨다. tablet 은 격자 폭 488 → 484(칸 약 69). 축 칸을 48 이상으로 넓히면 mobile 칸이 36 밑으로 가므로 44 가 상한이다. 반영: `custom-registry.json` `WeekGrid`(축 열 폭 · 라벨 여백 · 토큰 `--seed-dimension-x1`).
- **체크 상자 · 글자 세로 정렬 (rv-108)**: 체크 줄의 체크 상자와 글자는 줄의 세로 가운데에 맞춘다(`align-items: center` — 글자 줄 높이 기준 상자가 아래로 처지지 않게). 구현 점검 사항이며 값 변경 없음.

## 22. 수정 라운드 28 — start 머리(GNB) · 5/6 요일 고르기 · 6/6 요약 (사용자 요청 2026-12-21 · mobile 390 기준 · tablet 같은 규칙)
공통 근거: `ui-detail:A`(위계) · `ui-detail:B`(간격) · `ui-detail:H`(정보/조작 구분) · `law:근접의 법칙` · `law:피츠의 법칙` · `law:폰 레스토르프 효과` · `ref:focustown`(따뜻한 크림 · 갈색 — 원리만). 1.1(굵은 선은 주 카드 1 + 주 버튼 1) · 5절 글자색 3단 · 2026-12-15 시각 정리 결정을 그대로 지킨다. 아래 모든 값은 SEED 토큰. 대비는 구현 뒤 `measure` 로 확인한다(계산값은 줄 끝).

### 22.1 start 머리(`.start-bar`) — 아이콘만 뒤로 + 진행 표시 정리 (source `ui-detail:D` · `ui-detail:H` · `usability:일관성`)
| 항목 | 이전 | 이후 |
|---|---|---|
| 뒤로 버튼 | SEED `ActionButton` ghost small + `GlyphIcon` prev 20 + 글자 「이전」 · 안쪽 여백 14 때문에 아이콘이 x≈34 | SEED `ActionButton` `variant=ghost` `size=small` **`layout=iconOnly`**(설치 CSS `.seed-action-button--size_small-layout_iconOnly` 확인) + `GlyphIcon` prev **24**. 화면에는 글자 없음. 접근성 이름 `aria-label` = 기존 키 `screens.start.{상태}.back`(「이전」 · 문구 변경 없음) |
| 누르는 영역 | 높이 ≈ 36 | 폭 · 높이 모두 `calc(var(--seed-dimension-x1) * 11)`(44) 이상(`min-width` · `min-height`) · 아이콘은 그 안 가운데 |
| 왼쪽 정렬 | 아이콘 x≈34 (본문 선 x20 과 14 어긋남) | **아이콘 잉크(눈에 보이는 선)의 왼쪽 끝 = 본문 왼쪽 선**(mobile x20 · tablet 카드 안쪽 `--seed-dimension-x8`). 버튼 box 를 `margin-left: calc(var(--seed-dimension-x2_5) * -1)` 로 당겨 시작 값을 잡고, 측정한 잉크 끝이 선과 ±1 안이 되게 보정(2.1 의 「본문보다 안쪽 금지」 그대로). 이 보정 때문에 버튼 box 가 머리 padding 밖으로 10 나가도 된다 |
| 진행 표시 자리 | [이전] 오른쪽에 구간 셋 + 맨 오른쪽 따로 뜬 「5/6」 | 뒤로 box 오른쪽 바로 옆(간격 `--seed-dimension-x1`)에서 **오른쪽 본문 선(mobile x370)까지** 한 덩어리. 「n/6」 은 따로 두지 않는다 |
| 세로 | 라벨+막대는 위쪽 · 숫자는 가운데라 어긋남 | 머리 줄 높이 44(`calc(var(--seed-dimension-x1) * 11)`) 안에서 뒤로 아이콘 · 진행 덩어리 모두 `align-items: center`. 진행 덩어리 높이 = 이름 줄 + 간격 + 막대 ≈ 32, 위아래 남는 약 6 이 같다 |
- **진행 덩어리 구조 `StepProgress`**: 구간 3개를 `grid-template-columns: repeat(3, minmax(0, 1fr))`, 구간 사이 간격 **`--seed-dimension-x2` → `--seed-dimension-x3`**(구간끼리 떨어져 보여 「묶음 3개」로 읽힘 · `law:근접의 법칙`). 구간 안 칸 2개 사이는 `--seed-dimension-x1` 그대로. 막대 시작 · 끝은 구간 왼쪽 · 오른쪽 가장자리에 맞고, 이름 글자 왼쪽도 같은 선에 맞춘다(왼쪽 정렬).
- 구간 이름 ↔ 막대 간격 `--seed-dimension-x1` → `--seed-dimension-x1_5`. 이름 `--seed-font-size-t3`.
- **「n/6」 은 지금 구간 이름 바로 옆으로 붙인다**(지금 구간에만 · 같은 줄 · 이름 뒤 간격 `--seed-dimension-x1_5`): 이름 = bold `--seed-color-palette-carrot-1000`(그대로) / 숫자 = `--seed-font-size-t3` regular `--seed-color-fg-neutral-muted`(yellow-800 · 크림 5.99 : 1) · 숫자 글꼴 `.num` · tabular-nums. 다른 구간 이름은 regular `--seed-color-fg-neutral-muted` 그대로. 키는 기존 content.json 각 상태의 `progress`(문구 변경 없음 · 자리만 이동). 보조기기 문장(`visually-hidden`)은 그대로.
- 칸 색: 지나온 · 지금 칸 `--seed-color-palette-carrot-1000` 그대로. **남은 칸 `--seed-color-palette-yellow-200` → `--seed-color-palette-yellow-300`**(이전은 크림 바탕과 1.1 : 1 이라 사실상 안 보였다 · 새 값 1.26 : 1 은 여전히 낮지만 「채워진 칸」의 반대 신호이고 `1`~`n` 이 진갈색 11 : 1 이상이라 구분에는 충분 — 숫자 n/6 이 같이 있다). 칸 높이 `--seed-dimension-x2` · 모서리 `--seed-radius-r0_5` 그대로.
- tablet: 같은 구조 · 머리 좌우 `--seed-dimension-x8` 만 다르다.

### 22.1a 뒤로 버튼 — 앱 전체 아이콘만 (사용자 판단 2026-12-21 · `law:제이콥의 법칙` · 학습된 기호 · `usability:일관성과 표준`)
- 규칙: 「< 이전」 형태의 뒤로 버튼은 모두 화살표 아이콘(`GlyphIcon` prev 24)만 보인다. 글자는 화면에서 빼고 기존 `back` 키 값을 `aria-label` 로 쓴다(문구 변경 없음 · 새 키 없음). 부품은 한 곳 — `src/lib/shell.tsx` `BackButton`(SubHeader · AppShell back 이 같이 쓴다) 과 start 머리 버튼이 같은 모양(SEED `ActionButton` `ghost` `small` `layout=iconOnly`)이어야 하고, 화면마다 다르면 위반.
- 정렬: 아이콘의 보이는 왼쪽 끝 = 각 화면 본문 왼쪽 선(mobile x5=20 · tablet 카드 안쪽 `--seed-dimension-x8`). 누르는 영역 폭 · 높이 모두 `calc(var(--seed-dimension-x1) * 11)`(44) 이상. 보정은 22.1 과 같다(측정한 잉크 끝이 ±1).
- 대상(src 에서 `BackButton` · `back-btn` · `back` 키 Grep): ① start 머리 `src/screens/start/index.tsx` 의 `.start-bar` 뒤로(goal-select ~ summary · save-error) ② settings(default · loading · error) `SubHeader` ③ terms(default · privacy · loading · error) `SubHeader` ④ withdraw(default · loading · error · confirm · submitting · withdraw-error) `SubHeader` ⑤ goal-detail(mobile) `AppShell back` — `src/screens/_shared/goals.tsx` ⑥ past-goals.detail(mobile) `AppShell back` — `src/screens/past-goals/index.tsx` ⑦ week-picker(mobile 머리 뒤로 · tablet 은 같은 `week-picker-back-button` 이 닫기 × 모양 — 24.4). 이 목록 밖에 「이전」 글자가 있는 뒤로가 새로 생기면 같은 규칙을 적용한다.
- 제목은 뒤로 box 오른쪽 바로 옆(간격 `--seed-dimension-x2`) 그대로 · 한 줄. 아이콘만이라 box 폭이 줄어도 제목이 본문 선 쪽으로 당겨 붙지 않는다(뒤로 box 폭 44 유지).

### 22.2 5/6 week-days · week-days-late — 「무슨 요일에 할까요?」 (source `ui-detail:B` · `ui-detail:H` · `law:근접의 법칙` · `usability:일관성`)
**묶음 경계 = 세부목표 머리띠.** 선 대신 명도 층 한 겹으로 묶음을 나눈다(굵은 선 없음 · 칸 폭을 줄이지 않아 요일 칸이 44 이상 유지).
| 요소 | 이전 → 이후 |
|---|---|
| 세부목표 제목 | 면 없이 `--seed-font-size-t7` bold 글자만 → **머리띠**: 면 `--seed-color-palette-yellow-200` · 모서리 `--seed-radius-r2` · 높이 `--seed-dimension-x10`(40) 이상 · 안쪽 좌우 `--seed-dimension-x3` · 글자 `--seed-font-size-t6` bold `--seed-color-fg-neutral`(yellow-900 · yellow-200 면 8.93 : 1). 띠 왼쪽 가장자리가 본문 선에 맞는다 |
| 체크리스트 이름 | t5 bold → `--seed-font-size-t5` **medium** `--seed-color-fg-neutral`(굵기를 제목에 양보 — 제목 > 이름 위계) |
| 간격 | 이름 ↔ 자기 요일 줄 `--seed-dimension-x2` · 요일 줄 ↔ 다음 이름 `--seed-dimension-x2`(같아서 이름이 위 줄에 붙어 보였다) → **이름 ↔ 자기 요일 줄 `--seed-dimension-x2`(8) · 요일 줄 ↔ 다음 이름 `--seed-dimension-x5`(20) · 머리띠 ↔ 첫 이름 `--seed-dimension-x3`(12) · 묶음 ↔ 다음 머리띠 `--seed-dimension-x8`(32)**. 이름은 아래 요일 줄과 묶이고(8 대 20) 묶음끼리는 더 크게 떨어진다(20 대 32) |
| 요일 칸 크기 | 높이 44 | 그대로(높이 `calc(var(--seed-dimension-x1) * 11)` · 칸 사이 `--seed-dimension-x1_5`) |
| 안 고른 칸 | 흰 면 + 1px yellow-700 | 그대로(`--seed-color-palette-gray-00` 면 · 1px `--seed-color-palette-yellow-700` · 바탕 대비 3.84 : 1) |
| 고른 칸 | yellow-200 면 + 1px carrot-1000 + 작은 체크가 글자와 겹침 | 면 `--seed-color-palette-yellow-200` · 선 1px `--seed-color-palette-carrot-1000` · 글자 bold carrot-1000(셋 다 그대로) + **체크 위치 정리**: 글자를 `padding-top: var(--seed-dimension-x1)` 로 살짝 내리고 체크는 위 `--seed-dimension-x1_5` · 오른쪽 `--seed-dimension-x1_5` · 굵기 `--seed-dimension-x0_5` 에 둬 글자 윗줄과 겹치지 않게(공간 2 이상). 색만 아니라 선 · 굵은 글자 · 체크 세 신호 |
| 이번 주에 지난 요일 칸 | (옛: 꺼진 칸 · `disabled`) | **수정 라운드 57**: 고르고 뺄 수 있다(활성). 안 고름 = 면 없음 · **1px 점선 `--seed-color-palette-yellow-700`** · 글자 `--seed-color-fg-neutral`. 고름 = 면 `--seed-color-palette-yellow-200` · 1px 점선 `--seed-color-palette-carrot-1000` · bold carrot-1000 · 체크(고른 칸과 같고 선만 점선). 뜻 = 다음 주부터 놓임(26.3) |
| 점선 요일 안내 | (옛: 「지난 요일은 고를 수 없어요」) | **수정 라운드 57**: 「점선 요일은 다음 주부터 놓여요」. 자리 · 글자 · 점선 견본 네모는 옛 값(본문 질문 힌트 아래 `--seed-dimension-x3` · t3 muted · 견본 `--seed-dimension-x3`)이고 견본 선 색만 `--seed-color-palette-yellow-700`. 지난 요일이 없으면 그리지 않는다. 키는 ux-writer |
- **아래 「이번 주」 미리보기 (`mini` · WeekStrip size s)**: 위 묶음과 간격 `--seed-dimension-x8`(32). 제목 「이번 주」: `--seed-font-size-t3` muted → `--seed-font-size-t4` bold `--seed-color-fg-neutral`, 제목 ↔ 띠 `--seed-dimension-x3`. 띠를 **면 한 장**으로 감싼다: 면 = 본문 바탕의 반대층(mobile 본문은 크림 → `--seed-color-palette-gray-00`, tablet 카드는 흰 → `--seed-color-palette-yellow-100`) · 1px `--seed-color-palette-yellow-300` 선 · 모서리 `--seed-radius-r3` · 안쪽 `--seed-dimension-x3`(굵은 선 · 그림자 없음).
  - **오늘 열**: 면 `--seed-color-palette-yellow-200` + 안쪽 1px `--seed-color-palette-yellow-700` 선 + 요일 · 날짜 글자 bold carrot-1000 (면색 하나로는 안 보였다 → 선 + 굵기 추가).
  - **완료/배치 숫자**(예 「0/0」): `--seed-font-size-t2` → `--seed-font-size-t3` bold · `.num` · tabular-nums · 0 이 아닌 값이 있으면 `--seed-color-fg-neutral`, `0/0` 이면 `--seed-color-fg-neutral-muted`(있고 없음이 명도로 구분).
  - **목표 색 칸은 바꾸지 않는다 (2026-12-21 정정 · `usability:일관성과 표준`)**: 미리보기의 주황 테두리 칸은 빈 칸이 아니라 목표 색(goal color) planned 칸이다(`src/styles/goals.css` `.g-N.cell[data-state="planned"]` · 공용 `WeekStrip`/`DayStack` — today · week-plan 과 같은 부품). `.cell` 의 done · planned · missed 는 5 · 21절 값 그대로 두고 이 절에서 선 · 색을 바꾸지 않는다. 앞서 적은 「빈 칸 선 1px yellow-700 통일」은 **삭제**한다. 목표 색이 없는 진짜 빈 자리가 미리보기에 생기는 경우에만(지금은 없음) 선 1px `--seed-color-palette-yellow-700` 을 쓴다. 미리보기 면 · 오늘 열 강조 · 숫자 t3 는 위 값 그대로 유지.
  - 읽는 줄(`reason`·힌트)을 이 띠 위에 두지 않는다. 띠 아래 여백은 본문 아래 여백 `--seed-dimension-x4` 그대로.

### 22.3 6/6 summary · save-error — 「이렇게 시작해요」 (source `ui-detail:A` · `ui-detail:H` · `ui-detail:M` · `law:근접의 법칙` · `usability:인식보다 회상`)
- **제목 줄 + 새싹 (공간 배분)**: 새싹 그림(`hero-sprout` · 3D 한 점 그대로)을 제목 위 가운데 큰 그림(96)에서 **제목 줄 오른쪽 끝에 80**(`calc(var(--seed-dimension-x1) * 20)`)으로 줄여 옮긴다. 제목(`--seed-font-size-t9` · tablet t10)은 왼쪽 · **위 정렬**(`align-items: start` · 수정 라운드 57 · 26.3). 제목 줄 ↔ 요약 면 `--seed-dimension-x5`. 그림이 목록 위를 가로로 비우지 않아 목록이 첫 화면에 더 보인다. 그림은 `aria-hidden`/alt 는 기존 키.
- **요약 면(`sum-list`)**: 한 장의 면 — 면 = 본문 바탕의 반대층(mobile `--seed-color-palette-gray-00` · tablet 카드 안은 `--seed-color-palette-yellow-100`) · 1px `--seed-color-palette-yellow-600` 선 · 모서리 `--seed-radius-r3` · 굵은 선 · 그림자 없음. 행 사이 줄: **1px `--seed-color-palette-yellow-300`(크림 1.26 : 1) → 1px `--seed-color-palette-yellow-600`**(흰 2.69 : 1 · 구분선 3 : 1 근처 — 굵게 하지 않고 색으로 올림 · 더 진하게 하면 「굵은 선은 주인공만」에 걸려 여기서 멈춘다). 마지막 행 아래 줄 없음. 행 안쪽 위아래 `--seed-dimension-x4` · 좌우 `--seed-dimension-x4`.
- **라벨 열 · 값 열 위계**: 열 폭 `calc(var(--seed-dimension-x1) * 20)`(80) → `calc(var(--seed-dimension-x1) * 18)`(72) · 열 간격 `--seed-dimension-x2` → `--seed-dimension-x3`. **라벨**(목표 · 기간 · 세부목표 · 체크리스트): `--seed-font-size-t4` regular muted → `--seed-font-size-t3` **medium** `--seed-color-fg-neutral-muted`(5.99 : 1 · 첫 줄 기준선에 맞춤). **값**: `--seed-font-size-t4` → `--seed-font-size-t5` **medium** `--seed-color-fg-neutral`(yellow-900 · 흰 10.29 : 1). 라벨 12 · 값 16 의 크기 차 + 명도 차(5.99 대 9.6)로 위계를 둔다. 「목표」 값만 bold(`--seed-font-weight-bold`). 진갈색 carrot-1000 은 쓰지 않는다(핵심 숫자 · 제목 몫).
- **기간 값**: 날짜 숫자 `.num` · tabular-nums 유지(`dd.num`).
- **세부목표 · 체크리스트 (수정 라운드 57 · A-12)**: 두 행을 합쳐 **전폭 한 행** — 26.3 「요약의 세부목표 묶음」이 정본(옛 라벨 · 값 두 열 배치는 목표 · 기간 행에만 남는다).
- **체크리스트 항목 — 이름 한 줄 + 그 아래 요일 칩 한 줄** (자리는 26.3 의 세부목표 묶음 안): 항목마다 묶음: `이름`(`--seed-font-size-t5` medium) → 간격 `--seed-dimension-x1_5` → **요일 칩 줄**(칩 사이 `--seed-dimension-x1` · 줄바꿈 없음 · 요일 최대 7개가 값 열 폭 안에 들어간다). **항목 묶음 사이 `--seed-dimension-x4`**(이름 ↔ 자기 칩 6 대 항목 ↔ 항목 16 — 이전은 이름과 요일이 같은 간격으로 번갈아 쌓였다). 요일 문자는 기존 `weekdayShort` 값, 가운뎃점 연결 없음(문구 변경 없음).
  - **요일 칩 `DayTag` (Custom · 조작이 아닌 정보 표시 · `ui-detail:H`)**: 높이 `--seed-dimension-x6`(24) · 최소 폭 `--seed-dimension-x6` · 안쪽 좌우 `--seed-dimension-x2` · 모서리 `--seed-radius-r1` · 면 `--seed-color-palette-yellow-200` · **선 없음** · 글자 `--seed-font-size-t3` bold `--seed-color-fg-neutral`(8.93 : 1). 누르는 칸(5/6 `DayChip` — 흰 면 + 선)과 달리 선이 없어 조작으로 안 보인다. `role="list"` / `listitem`, 호버 · 포커스 없음. SEED `TagGroup` 은 가운뎃점으로 잇는 글자 나열이라(`size` · `truncate` 만) 칩 면을 그릴 수 없어 쓰지 않는다 → `custom-registry.json` 등록.
- **「첫 배치 12월 16일 수요일」**: 지금 요약 아래 떠 있는 `--seed-font-size-t3` muted 한 줄 → **요약 면 바로 아래(간격 `--seed-dimension-x4`) 안내 띠**: 면 `--seed-color-palette-yellow-200` · 선 없음 · 모서리 `--seed-radius-r3` · 안쪽 `--seed-dimension-x3` `--seed-dimension-x4` · 글자 `--seed-font-size-t4` medium `--seed-color-fg-neutral`(8.93 : 1) · 왼쪽 정렬. 발의 주 버튼 바로 위 한 덩어리로 읽힌다. 키 `summary-first-placement` 그대로(날짜만 따로 굵게 하려면 ux-writer 가 자리 표시를 나눠야 해서 이번에는 하지 않는다).
- **save-error**: 같은 면 · 같은 행 규칙. 오류 안내 상자(11.5) ↔ 요약 면 `--seed-dimension-x4`. 18.4 의 save-error 줄 간격 보강(tablet)은 위 행 안쪽 위아래 `--seed-dimension-x4` 로 대체된다(행이 이미 충분히 높다 — 빈 줄 ≤ 200 은 구현 뒤 측정).
- **tablet**: 제목 `--seed-font-size-t10` · 같은 구조 · 새싹 80 그대로. 요약 면이 카드 폭(안쪽 480 − 2×32)에서 값 열이 충분해 칩 줄이 한 줄에 들어간다.

### 22.4 구현 · 확인 메모
- 구현 대상 추가(22.1a · 22.5): `src/lib/shell.tsx`(`BackButton` iconOnly · aria-label — settings · terms · withdraw · goal-detail · past-goals.detail 공통) · `src/mocks/store.ts` · `src/main.tsx` 또는 모의 서버 시작 지점(저장 · 복원 · `?reset=1`) · `src/styles/app.css`(`.back-btn` · `.sub-head .back-btn`). 5/6 미리보기 `.cell`(goals.css)은 건드리지 않는다.
- 구현 대상(prototype-builder): `src/screens/start/index.tsx`(뒤로 버튼 iconOnly · week-days 마크업 머리띠 · 지난 요일 안내 위치 · summary 마크업) · `src/components/custom/StepProgress` · `src/styles/start.css` · `src/styles/app.css`(`.chip-day` · `.day-*` · `.sum-*` · `.cell`). 문구 변경 없음 — 기존 키만 재사용(`back` → `aria-label`). 새 문구가 필요해 보이면 ux-writer 로 돌려보낸다.
- 측정(`measure`): ① 뒤로 아이콘 잉크 왼쪽 끝 x = 본문 선(mobile 20 ±1) · 뒤로 box ≥ 44×44 · 진행 덩어리 세로 가운데 오차 ≤ 1 ② 요일 칸 높이 ≥ 44 · 폭 ≥ 40 · 이름 ↔ 자기 줄 8 · 줄 ↔ 다음 이름 20 · 묶음 ↔ 머리띠 32 ③ 요약 줄 색 ↔ 면 대비 ≥ 2.5 (3 근처) · 라벨 ↔ 값 글자 대비 각각 ≥ 4.5 ④ 굵은 진갈색 선 · 그림자는 화면당 주 카드 1 + 주 버튼 1 이하(요약 면 · 미리보기 면은 1px).

### 22.5 실제 테스트용 데이터 유지 (규칙 · 데이터·행동 · 사용자 결정 2026-12-21 · `usability:사용자 통제와 자유` · `prd`)
프로토타입 모의 서버 저장소(`src/mocks/store.ts` db)를 `localStorage` 에 저장 · 복원해 새로고침 · 주소 직접 열기에도 사용자가 입력한 데이터를 유지한다. `?state=` 시나리오 주소(캡처 · 검수용)로 열면 저장값을 쓰지 않고 시나리오대로 연다(캡처 재현성). 초기화는 새 버튼 없이(문구 · 구조 변경 회피) 주소 `?reset=1` 로 저장값을 지운다. 구현 확인 항목: 온보딩을 끝낸 사용자는 샘플 목표 없이 자기 데이터만 보이는지(`startedEmpty` 동작)를 구현 때 확인한다.

## 23. 수정 라운드 29 — 돌아보기 주 넘기기 · 쉬었던 주 (G2 재승인 2026-12-21 · screens.json review · flows F6 1a · 1j · mobile 390 기준 · tablet 같은 규칙 — **23.2 주 고르기 시트는 수정 라운드 32 에서 폐지되어 24.4 week-picker 로 대체**)
공통 근거: `ui-detail:A`(위계) · `ui-detail:B`(간격) · `ui-detail:F`(주 행동 우세) · `ui-detail:G`(줄바꿈) · `ui-detail:H`(정보/조작 구분) · `law:피츠의 법칙` · `law:청킹` · `law:폰 레스토르프 효과` · `usability:일관성` · `usability:예측가능성` · `ref:focustown`(따뜻한 크림 · 갈색 — 원리만). 1.1(굵은 선 · 바닥 그림자 = 주 카드 1 + 주 버튼 1) · 5절 글자색 3단 · 2026-12-15 시각 정리 결정을 그대로 지킨다. 값은 모두 SEED 토큰이고 대비는 이미 5 · 22절에서 계산된 쌍만 쓴다(새 쌍은 구현 뒤 `measure` 로 확인). 문구는 쓰지 않는다 — 키는 ux-writer 가 content.json 에 둔다(testid · 상태 이름 기준: `week-prev-button` · `week-next-button` · `week-select-button`(누르면 week-picker 로 이동) · `last-record-week-button` — 옛 `week-picker-sheet` 계열 testid 는 24.7 로 폐지).

### 23.1 머리 [‹][›] — 주 칩 양옆 (F6 1a · `usability:일관성` · `usability:일반화 가능성` · `law:피츠의 법칙` · source `ds-spec`)
| 항목 | 규칙 |
|---|---|
| 부품 | week-plan 의 `week-prev-button` · `week-next-button` 과 **같은 부품 · 같은 props**(SEED `ActionButton` `neutralOutline` `small` `layout=iconOnly`, seed-map 의 같은 이름 항목을 그대로 복사) + `GlyphIcon` prev / next **24**. 접근성 이름은 기존 `week-prev`/`week-next` 계열 키(ux-writer) |
| 누르는 영역 | 폭 · 높이 모두 `calc(var(--seed-dimension-x1) * 11)`(44) 이상(`min-width` · `min-height`). 주 칩도 높이 44(기존 `touch-44`) — 세 요소 높이가 같아 한 줄로 읽힌다 |
| 배치 | `[‹] 주 칩 [›]` 한 덩어리(`display: flex` · `align-items: center` · 사이 간격 `--seed-dimension-x2`). 덩어리는 머리 줄 **오른쪽**(제목은 왼쪽). 제목 · 덩어리 모두 줄 높이 44 안에서 세로 가운데 |
| 정렬 (rv-111 정정) | 테두리 있는 `neutralOutline` 이라 **상자 가장자리(보이는 1px 선)가 본문 선**이다 — 오른쪽 `›` 상자 오른쪽 끝 = 본문 오른쪽 선(mobile 390 에서 x370 · tablet 두 열 위 콘텐츠 오른쪽 끝). week-plan 과 같다(360 폭 기준 x20 · `‹` 296~340 · `›` 상자가 오른쪽 선에서 끝남). **`margin-right` 음수 보정을 쓰지 않는다**(`margin-right: 0`) — 이전의 「잉크 기준으로 당기기」는 삭제. 잉크 기준 보정(22.1 · 22.1a)은 **테두리 없는 ghost 뒤로 버튼에만** 남는다(상자가 안 보여 아이콘 잉크가 눈에 보이는 가장자리이기 때문). 측정은 상자 오른쪽 끝 = 본문 선 ±1 |
| 주 칩 | 글자 `--seed-font-size-t4`(기존 week-select-button 그대로) · `white-space: nowrap` · 한 줄 · 넘치면 말줄임(`text-overflow: ellipsis`)이고 칩이 먼저 줄어든다(`min-width: 0` · 화살표 버튼은 `flex: none`). 칩 안 ⌄ 는 20 그대로 |
| 굵기 | 세 요소 모두 굵은 진갈색 선 없음(1.1) — `neutralOutline` 의 1px 선이다. 주 칩은 `neutralWeak` 면 그대로 |
| 비활성 | 가장 오래된 기록 주에서 `‹` · 볼 수 있는 가장 최근 주에서 `›`: `disabled` + 글자 · 선 `--seed-color-fg-disabled` · 면 `--seed-color-bg-disabled` · 눌림 크기 변화 없음. 사라지게 하지 않는다(자리 고정 · 칩이 흔들리지 않음 · `usability:예측가능성`). 비활성이어도 box 는 44 유지 |
| 누르기 효과 | 눌림 `scale(0.96)`(기존 공용 규칙) · 비활성은 제외. 주를 넘길 때 바뀐 내용 영역이 넘긴 방향에서 16px 밀려 들어온다(25절 #12 · 200ms · 칩 · 화살표는 안 움직임) · 칩 글자는 바뀐 주 이름으로 즉시 교체, 스크린 리더는 `aria-live="polite"` 로 바뀐 주 이름을 읽는다 |
- gap-week 에서도 머리는 그대로(23.3). 화살표 모양은 상태와 상관없이 같다.

### 23.2 주 고르기 시트 `week-picker-sheet` — **폐지(수정 라운드 32 · F6 1f)**
review 위에 뜨는 시트 · 다이얼로그(`week-picker-sheet` · `week-picker-close` · `WeekPickerRow` · sticky 월 제목 · 연도 구분 줄 · [이전 주 더 보기] · 불러오기 실패 줄 · 끝 표시 · 70% 높이 상한)는 모두 없앴다. 멀리 있는 주는 별도 화면 `week-picker` 가 월 카드 격자로 맡는다 → **24.4**(mobile 풀 페이지 · tablet 가운데 다이얼로그 · 연도 탭 · 월 카드 · 주 칸 진하기 5단계). 23.2 에서 이어받은 규칙(월 묶음 기준 · 실패 줄 모서리 `--seed-radius-r3` · InlineBanner 기본 구성)은 24.7 에 옮겨 적었다. 선택 체크 위치 통일(rv-118)은 `.week-opt`(settings 주 시작 요일 시트 · start week-days-late 줄)에 그대로 남는다: 안쪽 왼쪽 `--seed-dimension-x4` 뒤에 폭 `--seed-dimension-x5` 선택 표시 칸(안 고른 줄은 비움) · 체크 굵기 `--seed-dimension-x0_5` · 색 `--seed-color-palette-carrot-1000` · `padding-right` `--seed-dimension-x4`.

### 23.3 `review.gap-week` 본문 — 쉬었던 주 (F6 1j · `usability:정확성` · `ux-15` 통계를 0으로 채우지 않음 · `law:폰 레스토르프 효과` · `law:오컴의 면도날` · `ref:focustown`)
- **구성(위에서 아래)**: 머리(제목 · 주 칩 · [‹][›] — 23.1, default 와 같은 자리 · 같은 모양) → **사실 카드 한 장**(사실 한 줄 + [마지막 기록 주 보기]) → 하단 계획 CTA(`plan-week` 또는 `open-planned-week` — default 와 같은 `BrandActionButton` large · 전폭 · 하단 고정). 링 · 요일별 칸 · 목표별 실행률 · 「0%」 · 「0/0」은 그리지 않는다(자리만 비우고 0 으로 채우지 않는다 · ux-15).
- **사실 카드**: Custom `SurfacePanel` `tone=surface`(기존 — 면 `--seed-color-palette-gray-00` · 1px `--seed-color-palette-yellow-300` · 모서리 `--seed-radius-r3`) · **굵은 선 · 바닥 그림자 없음**(이 화면의 굵은 요소는 주 버튼 하나 — 1.1. 링 카드가 없으므로 주 카드 몫도 쓰지 않는다 · 화면이 가볍게 쉬어 보이는 것이 이 상태의 뜻과 맞다). 안쪽 위아래 `--seed-dimension-x6` · 좌우 `--seed-dimension-x5` · 머리 ↔ 카드 `--seed-dimension-x6`.
- **사실 한 줄**(과거형 · 현재형 두 키 중 하나 — ux-writer): `--seed-font-size-t7` bold `--seed-color-fg-neutral`(10.29 : 1) · 왼쪽 정렬 · 두 줄까지 허용(`ui-detail:G` · 줄바꿈은 어절 단위 `word-break: keep-all`) · 응원 · 느낌표 · 사과 없는 담백한 사실. 진갈색(carrot-1000) 안 씀(이 문장은 핵심 숫자가 아니다 · 제목 위계는 화면 제목이 가진다).
- **[마지막 기록 주 보기] `last-record-week-button`**: 사실 한 줄 아래 `--seed-dimension-x4` · 왼쪽 정렬(전폭 아님) · SEED `ActionButton` `variant=neutralWeak` `size=medium` · 높이 `calc(var(--seed-dimension-x1) * 11)`(44) 이상 · 알약 `--seed-radius-full` · 굵은 선 · 그림자 없음(보조 위계 — 아래 CTA 보다 항상 작고 옅다 · `ui-detail:F`). 누르면 가장 최근 기록 주로 이동하고 시트는 열리지 않는다.
- **빈 화면 그림: 쓰지 않는다.** 근거: ① 화면당 큰 3D 는 한 점이고(13절) 「소재 하나 = 뜻 하나」 — 3D 소재가 없는 「기록 있는 쉬었던 주」 뜻에 `review.empty` 의 2D 배지(glyph:review = 「아직 돌아볼 주가 없어요」 뜻)를 다시 쓰면 같은 그림이 다른 뜻을 갖는다. ② 기록이 있는 사람이 보는 화면이라 머리 · 이동 길 · CTA 가 이미 읽을 것을 다 준다 — 그림은 AI 티 나는 장식이 된다(`law:오컴의 면도날`). ③ week-planned 만 3D(`hero-sprout`)가 있는데 그 상태는 「계획을 마쳤다」는 성취 뜻이라 gap-week 와 다르다. `StateArt` 를 이 상태에 쓰지 않으므로 seed-map 에 `state-art` 항목을 만들지 않는다.
- **여백 · 위계**: 본문 위에서부터 카드가 시작되고(위로 몰림 — 가운데로 띄우지 않는다 · 사실 → 이동 → 계획의 위→아래 읽기 순서) 카드 아래는 하단 CTA 까지 비어 있다. 이 빈 공간은 정상이다 — 채우지 않는다. 읽기 순서: ① 주 칩(어느 주인지) ② 사실 한 줄 ③ 마지막 기록 주 보기 ④ 하단 [계획하기](가장 크고 대비가 강한 조작 — 12절).
- **계획함 변형**: 계획할 주를 이미 계획함으로 만들었으면 CTA 가 `open-planned-week`(`BrandActionButton`, 같은 자리 · 같은 모양)로 바뀌고 CTA 위에 `planned-note` 한 줄(`--seed-font-size-t3` regular `--seed-color-fg-neutral-muted`)이 붙는다 — week-planned 와 같은 규칙. 그림(`hero-sprout`)은 붙이지 않는다(상태는 gap-week 유지 · 캡처 칸 늘리지 않음).
- **tablet**: 머리는 두 열 위 한 줄(23.1), 카드는 **왼쪽 열 폭**으로 두고(두 열 구조 유지) CTA 는 default 와 같은 자리(오른쪽 열 맨 아래). 오른쪽 열 위쪽은 비워 둔다. 카드가 열 폭을 넘지 않게 한 줄 문장이 한 줄을 넘으면 줄바꿈한다.
- **loading → gap-week 전환 시 높이 흔들림**: 사실 카드 높이는 내용 높이이며 별도 고정값을 두지 않는다(스켈레톤은 default 와 같은 틀을 쓰는 11.2 규칙 그대로).

### 23.4 구현 · 확인 메모 (수정 라운드 32 로 정리)
- 구현 대상(prototype-builder): `src/screens/review/index.tsx`(머리 [‹][›] · gap-week 본문 · 주 칩 → week-picker 이동) · `src/styles/app.css`. 주 고르기 시트 관련 구현(시트 월 묶음 · 불러오기 · `WeekPickerRow` · 푸터 `week-picker-done`)은 삭제한다. `review.long-history` 는 계약에서 빠졌다(week-picker 의 long-history 가 맡는다).
- 측정(`measure`): ① `‹` `›` box 44×44 이상 · 아이콘 잉크 오른쪽 끝 = 본문 선 ±1 · 세 요소 세로 가운데 오차 ≤ 1 ② 굵은 진갈색 선 · 그림자: gap-week 는 주 버튼 1 이하. week-picker 측정은 24.7.

## 24. 수정 라운드 32 — 목표 분야 아이콘 · 분야 고르기 · 돌아볼 주 고르기 월 카드 (G2 재승인 2026-12-21 · screens.json start.goal-select-direct · goal-list `goal-edit-sheet` · `category-required-note` · goal-detail · week-picker · flows 「목표 분야 · 아이콘 규칙」 · F1 2b · F6 1f~1l · 사전 점검 회차 14 · 15)
공통 근거: `ui-detail:A`(위계) · `ui-detail:B`(간격) · `ui-detail:F`(주 행동 우세) · `ui-detail:G`(줄바꿈) · `ui-detail:H`(정보/조작 구분) · `law:피츠의 법칙` · `law:청킹` · `law:유사의 법칙` · `law:폰 레스토르프 효과` · `usability:일관성` · `usability:예측가능성` · `usability:이해가능성` · `ref:focustown`(따뜻한 크림 · 갈색 — 원리만). 1.1(굵은 선 · 바닥 그림자 화면당 주인공 하나 · 새 선 · 새 그림자를 더하지 않는다) · 5절 글자색 3단(진갈색 carrot-1000 글자 = 화면 제목 · 주 버튼 · 핵심 숫자만, 이 절의 새 요소 글자는 모두 본문 갈색 `--seed-color-fg-neutral` · 보조 `--seed-color-fg-neutral-muted`) · 2026-12-15 시각 정리 결정(AI 티 나는 장식 없음 · 그라데이션 · 반짝임 · 장식 아이콘 금지)을 그대로 지킨다. 값은 모두 SEED 토큰이다. 이 절이 **23.2 시트를 대체**한다(아래 24.7). 문구는 쓰지 않는다 — 키는 ux-writer 가 content.json 에 둔다.

### 24.1 새 글리프 3개 — `health` · `study` · `life` (13.3 의 격자 · 선 · 면 규칙 그대로 · source `custom-spec` · `ui-detail:A`)
격자(viewBox 24 · 그림 영역 20 × 20 · 선 1.75 · 둥근 끝 · 모서리 3 / 1.5 / 1 · 이중 톤 두 층 · 선과 선 사이 ≥ 2 · 세부 3개 이하)는 13.3 표와 같다. 모양 · 옅은 면 영역은 13.3 글리프 목록에 같은 칸으로 적었고, 여기에는 **기존 글리프와 안 겹치게 한 근거**를 적는다. SVG 는 P4(prototype-builder)가 `src/assets/icon/` 에 그린다.
| name | 모양 요약 | 옅은 면 영역 | 가까운 기존 글리프와 구분하는 근거 |
|---|---|---|---|
| `health` | 하트 외곽(폭 19 × 높이 16.5 · 위 두 능선 반지름 약 5 · 아래 꼭짓점 `rx 1.5`) + 안쪽 맥박선(왼쪽 평선 → 짧은 오름 → 깊은 내림 → 오른쪽 평선, 외곽까지 ≥ 2) | 하트 안쪽 중 맥박선 아래 영역(면적 약 35%) | 하트는 세트에 없던 윤곽(러닝화 `run` · 요가 매트 `stretch` 와 모양이 겹치지 않는다). 맥박선이 「심장 그림」이 아닌 「건강」으로 읽히게 한다 |
| `study` | 스프링 노트 — 세로 사각 14 × 18 `rx 3`(왼쪽 가장자리에 짧은 제본 선 3개) + 안 줄 선 2 + 연필(대각 몸통 폭 4 · 길이 약 11 · 끝 삼각 심, 노트 오른쪽 아래를 가로질러 앞에 놓임) | 노트 안쪽 중 줄 선 아래 영역 | `read`(펼친 책 = 쪽 두 장이 얕은 V + 책등) · `cert`(문서 + 인장) · `ledger`(장부 + 동전)와 **윤곽이 다르다**: 제본 선 3개가 왼쪽 밖으로 나오고 연필이 대각선으로 겹친다. 책 · 문서 · 장부가 한 화면에 같이 나와도(목록) 서로 다른 실루엣으로 읽힌다 |
| `life` | 새싹 + 해 — 줄기 하나(아래 끝 둥글게) + 잎 두 장(왼쪽 위 큰 잎 · 오른쪽 아래 작은 잎, **엇갈림**, 끝이 뾰족한 눈 모양) + 오른쪽 위 해(원 지름 6, 광선 없음) | 두 잎 면(면적 약 30%) | 아래 두 항목 · 로고 새싹과 `morning` 에서 구분 |
`life` 구분 근거(둘 다 한 줄 요건 · 사용자 요청 「로고 새싹과 겹쳐 보이지 않게」):
- **로고 새싹(1.2)과**: ① 색 — 로고는 진갈색 둥근 판 위 연두 **채움**이고, `life` 는 목표 색 `-800` **선 + `-400` 옅은 면**(13.3 이중 톤)이라 색이 목표마다 다르고 채움이 없다 ② 모양 — 로고 새싹은 잎 두 장이 **좌우 대칭 V** · 판 안 오른쪽 위에서 칸 옆에 자라고, `life` 는 잎이 **엇갈림 비대칭 + 해 원이 함께** 있어 새싹 단독 그림이 아니다 ③ 판 — 로고에는 둥근 판 · 칸이 있다(판이 없는 새싹은 글리프) ④ 크기 · 자리 — 로고 마크는 머리 줄 · 레일 맨 위 한 곳(`BrandMark` 24 이상), `life` 는 목표 배지 원 40 안 24 · 칩 20 에서만 보인다. 한 화면에 같이 보이는 곳(예: 머리 로고 + 목록의 `life` 배지)에서도 ①~③ 이 달라 같은 그림으로 읽히지 않는다. 3D `hero-sprout` 와도 같은 이유(색 · 비대칭 · 해)로 다르고, 소재 하나 = 뜻 하나(13절) 때문에 `life` 에 3D 소재를 쓰지 않는다.
- **`morning`(지평선 + 해 반원 + 광선 3)과**: `morning` 은 지평선 선 + 광선이 있는 **반원** 해이고, `life` 는 **온전한 원** 해(광선 · 지평선 없음) + 새싹이다. `morning` 은 샘플 「아침 루틴 만들기」 전용 고유 아이콘이고 `life` 는 분야 아이콘이라 뜻이 다르다(24.2 의 샘플 규칙).
- 20 · 16 표시에서 윤곽이 읽혀야 한다(13.3 검증 · 19.3). 칩 20 에서 `health` 맥박선 · `study` 제본 선이 뭉치면 그 선을 하나씩 줄인다(규칙: 세부 3개 이하).

### 24.2 분야 → 아이콘 매핑 · 샘플 고유 아이콘 (flows 「목표 분야 · 아이콘 규칙」 · pc-80 · `usability:예측가능성` · `law:유사의 법칙`)
| 분야 `category` | 아이콘 name | 비고 |
|---|---|---|
| `health` 건강 | `health` | 새 글리프 |
| `study` 공부 | `study` | 새 글리프 |
| `reading` 독서 | `read` | 기존 책 — 샘플 「독서 챌린지」의 `read` 와 같은 뜻 하나 |
| `life` 생활 | `life` | 새 글리프 |
| `other` 기타 | `target`(과녁) | 기존 |
- **`goal`(깃발) = 목표 탭 전용**이다. 목표 데이터 · 목록 · 오늘 카드 · 배지 · 폼에서 쓰지 않는다. **`target`(과녁)은 분야 `other`(기타)의 아이콘 한 가지 뜻**이다(더는 「그 밖 새 목표」 고정 아이콘이 아니다 — 13.3 표 정정). 분야 값이 없는 이미 만든 목표는 `other` 로 읽어 `target` 이 된다.
- **아이콘 고르기 함수 한 곳**(`iconFor(goal)`): `sampleId` 가 있으면 그 샘플의 고유 아이콘(`run` · `stretch` · `eng` · `cert` · `read` · `write` · `morning` · `ledger`), 없으면 분야 아이콘. 분야를 바꾸면 `sampleId` 를 지워(데이터 규칙) 분야 아이콘으로 바뀐다. 이름만 고치면 샘플 아이콘이 유지된다. 목록 · 정보 머리 · 오늘 카드 · 주간 계획 트레이/블록 · 월간 · 지난 목표 · 돌아보기 줄이 이 함수 하나를 쓴다(화면마다 따로 고르면 위반).
- 색은 아이콘과 별개 신호다 — 배지 면 · 선 · 옅은 면은 그 목표의 목표 색(13.3 상태 표 · 5절 8색)이고 분야는 색을 정하지 않는다(`pc-15`).
- 크기 · 배지 규격은 13.3(배지 40 · 글리프 24) · 18.7 그대로. 24 이하 자리는 16 · 20 표시.

### 24.3 분야 고르기 — 칩 줄 · 한 줄 요약 · 선택 창 · 필수 안내 · 분야 이름 (flows 「분야 고르기 요소」 · pc-78 · pc-79 · `usability:오류감지성` · `usability:변화제시성` · `law:피츠의 법칙`)
**① 분야 칩 줄 `goal-category-field`(goal-list 추가 폼 `form-sheet` · 수정 폼 `goal-edit-sheet`) = Custom `CategoryChip` 5개**
SEED `ChipRoot` 는 아이콘이 글자 옆(가로)에만 놓이고 한 줄에 5개가 폭 320 에 안 들어간다(칩 한 개 약 68 + 사이 · 5개 360 초과). 아이콘 **위** · 글자 **아래** 세로 칩이 필요해 Custom 으로 둔다(`custom-registry.json` `CategoryChip`).
| 항목 | 규칙 |
|---|---|
| 줄 | `grid-template-columns: repeat(5, minmax(0, 1fr))` · 칸 사이 `--seed-dimension-x1` · 한 줄에 5개 모두 보인다(줄바꿈 · 가로 스크롤 없음). 폼 안쪽 폭 mobile 320 → 칩 약 61 · 390 → 약 67 · tablet 폼 → 같은 값 한 줄 · 순서 건강 · 공부 · 독서 · 생활 · 기타 |
| 칩 | 높이 `--seed-dimension-x13`(52) 이상(누르는 영역 44 이상 — 세로 칩이라 높이가 큰 값) · 모서리 `--seed-radius-r3` · 안쪽 위아래 `--seed-dimension-x2` · 위 **분야 아이콘 20**(`GlyphIcon`) · 아래 이름 `--seed-font-size-t3` medium · 아이콘 ↔ 글자 `--seed-dimension-x1` · 가운데 정렬 · 이름 한 줄 `white-space: nowrap`(2글자) |
| 안 고른 칩 | 면 `--seed-color-palette-gray-00` · 선 1px `--seed-color-palette-yellow-300` · 이름 `--seed-color-fg-neutral`(10.29 : 1) · 아이콘 주색 `--seed-color-fg-neutral` + 옅은 면 `--seed-color-palette-yellow-300`(목표 색을 쓰지 않는다 — 목표 색은 배지 · 블록 몫, 13.3) |
| 고른 칩 (rv-33 · 11.1) | 면 `--seed-color-palette-yellow-200` · 선 1px `--seed-color-palette-yellow-800`(18.6 분야 필터 칩과 같은 한 가지 · 굵은 선은 이 화면의 주 버튼 몫) · 이름 bold · 아이콘 옅은 면 `--seed-color-palette-gray-00`. **면 + 선 + 굵기** 세 신호라 색에만 기대지 않는다 · `aria-pressed`(또는 `role=radio` `aria-checked`) |
| 처음 상태 | **추가 폼은 아무것도 고르지 않은 상태**(pc-79) — 모든 칩이 「안 고른」 모양이다. 수정 폼은 지금 값이 「고른」 모양. 「기타」도 직접 눌러야 고른 것이다 |
| 눌림 · 포커스 | 눌림 `scale(0.96)`(공용) · 포커스 링은 5절 공용(2px `--seed-color-palette-carrot-1000` · offset 2) · 고르면 아이콘이 목록에서 어떤 모양이 될지 미리 보인다(`usability:예측가능성`) · 바꾸면 폼 위 머리에는 영향 없고 저장 뒤 목록 아이콘이 바뀐다(수정 폼은 칩에서만 바뀌고 미리 보기 배지를 따로 두지 않는다 — 칩 아이콘이 그 역할) |
| 폼 순서 · 간격 | 이름 → **분야** → 기간 → 색(flows). 분야 줄과 이웃 필드 사이 간격은 같은 폼의 필드 사이 값(기존 `form-sheet` 값) 그대로. 분야 줄 머리 글자(필수 표시 포함 이름)는 폼의 다른 필드 머리와 같은 모양(SEED 폼 기본 · 문구 ux-writer) |

**② 필수 안내 `goal-category-required-note`(`category-required-note` 겹침 화면 · 추가 폼에서 분야 없이 [저장])**
- 저장하지 않고 **칩 줄 바로 아래**(간격 `--seed-dimension-x2`)에 한 줄: SEED `Text` `--seed-font-size-t3` medium `--seed-color-fg-critical`(red-800 → 흰 면 5.7 : 1) · 왼쪽 글자 앞에 `GlyphIcon` `warn` 16(주색 red-800 · 면 `--seed-color-palette-red-200`) · 한 줄 · 넘치면 두 줄(`word-break: keep-all`). 상자 · 칸 배경 · 칩 빨간 선은 쓰지 않는다(빨강은 입력 오류에만 쓰는 5절 규칙 · 칩 5개를 다 빨갛게 하지 않는다 — 노트가 신호의 전부, 아이콘 + 글자 두 가지 신호).
- 초점이 분야 칩 줄(첫 칩)으로 간다(`usability:오류감지성`). [저장] 은 잠그지 않는다. 저장 · 다음을 눌러 칸이 비었음을 알릴 때 칸(분야 칩 줄)이 좌우로 1회 살짝 흔들리고(25절 #6 · 안내문은 흔들림과 상관없이 즉시 표시), 칩 하나를 고르면 안내가 즉시 사라진다(사라짐은 애니메이션 없음). 스크린 리더는 `role="alert"` 로 읽는다.

**③ 온보딩 한 줄 요약 `goal-category-field`(start.goal-select-direct · 직접 입력 열림) + [바꾸기] `goal-category-change-button`**
칩 줄이 아니다(위 필터 칩 줄과 겹치지 않게 — pc-78 · `law:유사의 법칙`). 입력창(`direct-goal-field`) 아래 한 줄.
| 항목 | 규칙 |
|---|---|
| 줄 모양 | 높이 `calc(var(--seed-dimension-x1) * 11)`(44) · **면 `--seed-color-palette-gray-00` + 1px `--seed-color-palette-yellow-300`**(수정 라운드 57 · 옛 yellow-100 면은 본문 바탕과 같아 칸이 안 보였다) · 모서리 `--seed-radius-r3` · 왼쪽 안쪽 = 위 입력칸 글자 시작선과 같게(`--seed-dimension-x4`) · 오른쪽 `--seed-dimension-x3` · `display: flex; align-items: center`. 입력창 ↔ 줄 `--seed-dimension-x2` |
| 왼쪽 | 분야 아이콘 `GlyphIcon` **20**(주색 `--seed-color-fg-neutral` + 옅은 면 `--seed-color-palette-yellow-300`) + 간격 `--seed-dimension-x2` + 글자 「분야: {이름}」(글자 `--seed-font-size-t4` · 「분야:」 `--seed-color-fg-neutral-muted`(5.99 : 1) · 이름 `--seed-color-fg-neutral` bold). **고르지 않은 상태**(필터 「전체」 · pc-79 · 수정 라운드 57)는 같은 짜임이다: 아이콘 자리에 **점선 원** 20(`--seed-dimension-x5` · 1px 점선 `--seed-color-palette-yellow-700` · `aria-hidden`) + `--seed-dimension-x2` + 「분야 고르기」 글자 `--seed-color-fg-neutral-muted` · 오른쪽 끝 「고르기」 + `GlyphIcon` `next` 16(t4 medium `--seed-color-fg-neutral`) — 이 상태에서는 **줄 전체가 [바꾸기] 와 같은 누르는 영역**(`aria-label` 같음) |
| 오른쪽 [바꾸기] | SEED `ActionButton` `variant=ghost` `size=small` · 글자 `--seed-color-fg-neutral` medium(진갈색 아님 — 조작 글자는 1순위 갈색을 쓰지 않는다) · 누르는 영역 높이 44 이상 · 면 · 선 · 그림자 없음 · 오른쪽 안쪽 `--seed-dimension-x1`(글자가 줄 오른쪽 안쪽 `--seed-dimension-x3` 선에 맞게 버튼 안쪽 여백을 당김) |
| 필터 따라 글자 바뀔 때 (pc-79 · `usability:변화제시성`) | 사용자가 직접 고르기 전에 필터 칩을 바꾸면 줄의 아이콘 · 이름이 바뀌고 이름 글자 영역에 **잠깐 강조**: 면 `--seed-color-palette-yellow-300` 이 바로 켜졌다가 `--seed-duration-d6`(300ms) 동안 투명으로 사라진다(`--seed-timing-function-easing` · 반복 없음 · 400ms 안 — 10절). 모서리 `--seed-radius-r1`. `prefers-reduced-motion` 이면 면 전환 없이 글자만 바뀐다. 줄은 `aria-live="polite"`. 사용자가 직접 고른 뒤에는 필터를 바꿔도 줄이 바뀌지 않으므로 강조도 없다 |
| 높이 | 고정 영역이 가장 커지는 상태 — 줄 높이 44 + 간격 8 = 52 가 추가된다. 카드 격자 스크롤 영역이 그만큼 줄고 [다음]이 키보드 위에 보이는지는 구현 뒤 캡처 · `measure` 로 확인(`pc-77`) |

**④ 선택 창 `goal-category-picker`(`category-picker` 겹침 화면 · popover) = SEED `Menu` + 항목 `goal-category-option-{health|study|reading|life|other}`**
SEED 설치본에 일반 Popover 부품은 없고(`HelpBubble` 은 말풍선 전용 — 5개 항목 목록에 맞지 않음), `Menu`(`MenuRoot` · `MenuTrigger` · `MenuPositioner` · `MenuContent` · `MenuItem`)가 앵커 아래에 뜨는 목록을 이미 제공하므로 Custom 을 만들지 않는다(14절 DS 재사용 우선).
| 항목 | 규칙 |
|---|---|
| 앵커 · 위치 | [바꾸기] 버튼(또는 미선택 줄 전체)에 붙어 줄 **아래**에 뜬다(공간이 모자라면 SEED 기본 flip 으로 위). 폭 최소 `calc(var(--seed-dimension-x1) * 50)`(200) · 모서리 `--seed-radius-r4`(goal-menu 와 같은 Menu 값) · 그림자는 SEED 기본 `--seed-shadow-s2`(9절: 겹침 화면만) · 면 `--seed-color-bg-layer-default`(gray-00) |
| 항목 5개 | 순서 건강 · 공부 · 독서 · 생활 · 기타 · 항목 높이 `calc(var(--seed-dimension-x1) * 11)`(44) 이상 · 안쪽 좌우 `--seed-dimension-x4` · 앞 아이콘 20(`GlyphIcon` 그 분야) + 간격 `--seed-dimension-x3` + 이름 `--seed-font-size-t4` medium `--seed-color-fg-neutral` |
| 고른 항목 | 이름 bold + 오른쪽 체크(11.1 CSS 체크 · 굵기 `--seed-dimension-x0_5` · 색 `--seed-color-palette-carrot-1000`) — 면은 바꾸지 않는다(Menu 기본 눌림 면만). 고르기 전(미선택)은 체크 없음 |
| 닫힘 · 초점 | 항목 하나를 누르면 값이 정해지고 바로 닫힌다(확인 버튼 없음 — 힉스의 법칙). 바깥 탭 · Esc 로도 닫히고, 닫히면 초점은 [바꾸기] 로 돌아온다. 한 줄 안내(`goal-category-required-note` · [다음]을 분야 없이 눌렀을 때)는 선택 창 맨 위 `MenuGroupLabel`(`--seed-font-size-t3` `--seed-color-fg-critical`)에 놓는다 — 줄은 그대로고 창만 열린다 |

**⑤ goal-detail 머리의 분야 `goal-category-label`**
- 정보 머리(`GoalCard` `variant=header`)의 **목표 아이콘 배지**는 24.2 의 아이콘 함수 결과(40 원 · 목표 색 `-200` 면 · 글리프 24 · 13.3 목표 아이콘 행)이고, 이름 아래 기간 줄 **앞**에 분야 이름 작은 글자 `goal-category-label` 을 같은 줄에 둔다: `--seed-font-size-t3` medium `--seed-color-fg-neutral-muted`(흰 6.41 : 1) · 뒤에 가운데 점 구분 · 기간(기존 `t3` muted)이 이어진다(「건강 · 12.21 ~ 03.20」 모양, 문구 ux-writer). 이름 `white-space: nowrap`, 줄이 모자라면 분야 이름과 기간 사이에서 줄바꿈(`flex-wrap` · `word-break: keep-all`) — 이름은 쪼개지 않는다. 진갈색 · 칩 모양 · 선택 표시 없음(고르는 곳이 아니므로 조작처럼 보이지 않게 — `ui-detail:H`). 아이콘만으로 뜻을 맡기지 않는다(`usability:이해가능성`).
- goal-detail 에는 분야 선택이 없다(수정은 goal-list 의 `goal-edit-sheet` 한 곳).

### 24.4 돌아볼 주 고르기 `week-picker` — 풀 페이지(mobile) · 가운데 다이얼로그(tablet) (flows F6 1f~1l · 사전 점검 회차 14 · 15 · `law:청킹` · `law:밀러의 법칙` · `law:힉스의 법칙` · `usability:이해가능성` · `usability:예측가능성` · `ref:focustown`)
**틀**
| 항목 | mobile 390(풀 페이지) | tablet 820(가운데 큰 다이얼로그) |
|---|---|---|
| 부품 | 앱 라우트 풀 페이지(탭 바 없음 · 하위 화면 머리 2.1 · 22.1a) | SEED `ResponsiveDialog`(가운데 다이얼로그 모드 · 같은 주소 · 같은 `data-testid` · 초점이 안에 갇힘 · Esc · 바깥 탭 · 닫기 ×) |
| 면 · 크기 | 페이지 바탕 `--seed-color-palette-yellow-100`(층 0) · 위 안전 영역 | 면 `--seed-color-palette-gray-00` · 폭 `calc(var(--seed-dimension-x1) * 160)`(640) · **높이는 내용만큼**(`height: auto` · 수정 라운드 57 B-32) · 높이 상한 화면의 85%(`max-height: 85dvh` — 비율이라 SEED 토큰 없음 · uncataloged) · 바깥 면 `--seed-color-bg-overlay` · 모서리 SEED 다이얼로그 기본 |
| 머리 | **뒤로 아이콘만**(`week-picker-back-button` · SEED `ActionButton` `ghost` `small` `layout=iconOnly` · `GlyphIcon` prev 24 · 44×44 이상 · 22.1a) + 제목 `--seed-font-size-t7` bold `--seed-color-palette-carrot-1000`(화면 제목 = 진갈색 1순위) 한 줄 · 사이 `--seed-dimension-x2` · 뒤로 box 폭 44 유지. 아이콘 잉크 왼쪽 끝 = 본문 왼쪽 선(x5) | 같은 줄 구성 · 같은 `week-picker-back-button` 을 **닫기 × 모양**(`GlyphIcon` close 24 · 44×44)으로 머리 **오른쪽** 끝에 두고 제목은 왼쪽(안쪽 좌우 `--seed-dimension-x5`) · 제목과 세로 가운데 |
| 본문 폭 · 좌우 | 좌우 `--seed-dimension-x5` · 월 카드 **한 열**(폭 350) | 다이얼로그 안쪽 좌우 `--seed-dimension-x5` · 월 카드 **2열**(줄 단위: 왼쪽 위 = 가장 최근 달 · 그 오른쪽 = 그 전 달 · 줄이 차면 아래 줄 · pc-76) · 열 사이 `--seed-dimension-x3` · 카드 폭 약 290 |
| 전환 지점 | 창 너비 `--layout-…` 없음 — mobile / tablet 전환은 앱 전체 기존 값(2절 · 640 이상 = tablet 배치)을 쓴다 | 같음 |
- **고정 영역(스크롤하지 않음)**: 머리 → 고정 줄(연도 탭 + [이번 주로]) → 범례 한 줄. 아래 본문만 `overflow-y: auto`. 고정 영역 아래 1px `--seed-color-palette-yellow-300` 선(그림자 없음 · 1.1)으로 본문과 나눈다. mobile 은 페이지 안 sticky, tablet 은 다이얼로그 안 고정. 본문 아래 `padding-bottom: var(--seed-dimension-x6)` + 안전 영역.
- **열 때 스크롤**: 지금 보는 주 칸이 본문 **가운데**에 오도록 즉시 스크롤(`scrollIntoView({ block: "center" })` · 애니메이션 없음 · `usability:기억성`). 연도 탭을 바꾸면 본문 맨 위로.
- **굵은 요소**: 이 화면의 굵은 선은 「지금 보는 주 칸」 하나(24.5)이고 바닥 그림자 · 주 버튼은 없다(칸 탭이 바로 적용 — 1.1 표 week-picker 행).

**고정 줄**
| 항목 | 규칙 |
|---|---|
| 연도 탭 `week-picker-year-tabs` | SEED `Tabs`(`TabsRoot` `size=medium` `triggerLayout=hug` · `TabsList` · `TabsTrigger` · `TabsIndicator`) · 탭 `week-picker-year-tab-{yyyy}` · **월 카드가 하나라도 생기는 해만**(flows 1g 기준 · 지금 보는 주의 연도는 기록이 없어도 늘 포함 · 모든 주가 점선인 해는 탭 없음) · 최신이 왼쪽 · 탭 높이 44 이상 · 탭 글자 `--seed-font-size-t5`(선택 탭 bold `--seed-color-fg-neutral` · 안 고른 탭 `--seed-color-fg-neutral-muted` 5.99 : 1) · 표시 막대 SEED 기본(변수 재연결: 막대 색 `--seed-color-palette-yellow-800` · 굵기 SEED 기본 — 굵은 진갈색 선이 아니다). 탭이 줄 폭을 넘으면 **줄 안에서만 가로 스크롤**(스크롤바 숨김 · 선택 탭이 보이게 · 끝 처리는 18.6 칩 줄과 같은 화면 가장자리까지 이어짐) · 탭 하나뿐이면 탭 한 개 · 연도 목록을 못 불러오면(error) 탭 자리를 비운다 |
| [이번 주로] `week-picker-current-button` | 줄 오른쪽 끝 · SEED `ActionButton` `variant=neutralWeak` `size=small` · 높이 `calc(var(--seed-dimension-x1) * 11)`(44) 이상 · 모서리 `--seed-radius-full` · 글자 `--seed-color-fg-neutral` · 굵은 선 · 진갈색 채움 · 그림자 없음(보조 위계 — 주 버튼이 아니다). 지금 보는 주가 이미 기본 주면 `disabled`(글자 · 면 `--seed-color-fg-disabled` · `--seed-color-bg-disabled` · 자리 유지 — ux-18). loading 에서도 `disabled`(연도 · 기본 주를 아직 모름) |
| 비활성 이유 한 줄 `week-picker-current-reason` (수정 라운드 33 · rv-128 · `usability:이해가능성` · `writing:원칙8` · `ui-detail:H`) | [이번 주로]([지난주로] 라고 읽히는 같은 버튼)가 **「이미 그 주를 보고 있음」 때문에** `disabled` 일 때 그린다 — **상태 이름과 무관**(수정 라운드 34 · rv-131: default · long-history · year-loading · error 모두 연도 목록과 기본 주를 알고 있으면 같은 이유로 비활성이므로 모두 그린다) — 낭독 전용이던 기존 문구를 그대로 화면에 보인다: 키 `week-picker.{default·long-history·…}.current-reason-same`(「이미 {week}를 보고 있어요」 — 새 키 없음). **위치**: 줄 바로 아래 · 오른쪽 끝 정렬(버튼과 같은 오른쪽 선 · 버튼 아래 `--seed-dimension-x1`) · 범례 위(범례 위 간격은 기존 `--seed-dimension-x1` 에 더함). **글자**: `--seed-font-size-t2` regular `--seed-color-fg-neutral-muted`(흰 6.41 : 1 · 크림 5.99 : 1) · `white-space: nowrap`(한 줄 · 넘으면 `word-break: keep-all` 로 두 줄 허용 · 오른쪽 정렬 유지) · `text-align: right`. **색 · 선 · 아이콘 없음**(경고 아님 · 정보 한 줄 · 조작처럼 안 보임). 버튼의 `aria-describedby` 가 이 줄을 가리켜 낭독은 그대로 이 줄이 맡는다(숨김 중복 문구를 없앤다). 기본 주를 아직 모르는 비활성(loading · 연도 목록 자체를 못 불러온 error)처럼 이유가 「이미 보고 있음」이 아닌 비활성에는 이 줄을 그리지 않는다(자리도 없음). 이 줄이 있는지는 「버튼이 지금 이미 보는 주 때문에 비활성인가」 하나로 정한다 — 구현은 상태 이름 분기 대신 이 조건(보는 주 id = 기본 주 id 이고 기본 주를 앎)으로 `showReasonId` 와 `aria-describedby` 를 함께 정한다. year-loading · 연도 일부만 실패한 error 에서도 줄 · 낭독이 default 와 같다(키는 상태 접두사가 달라도 같은 문구 `current-reason-same` 의 해당 상태 키 — 없으면 default 키를 쓴다). tablet 다이얼로그도 같은 규칙 |
| 줄 | `display: flex; align-items: center; justify-content: space-between` · 위 `--seed-dimension-x2` · 아래 `--seed-dimension-x2` · 탭 ↔ 버튼 사이 `--seed-dimension-x3`(탭 줄이 먼저 줄어든다 `min-width: 0` · 버튼 `flex: none`) |

**범례 한 줄 `week-picker-legend`** (pc-73 · `usability:이해가능성` · `ui-detail:H` — 조작처럼 안 보이게)
- 고정 줄 바로 아래 한 줄(월~금에는 「진행 중」 한 줄이 더해져 두 줄까지): 글자 `--seed-font-size-t2` regular `--seed-color-fg-neutral-muted`(흰 6.41 : 1 · 크림 5.99 : 1) · 줄 사이 `--seed-dimension-x1` · 위 `--seed-dimension-x1` · 아래 `--seed-dimension-x2` · 왼쪽 정렬 · 각 줄 `white-space: nowrap`(`ui-detail:G` — 줄 하나가 한 줄에 들어가게 ux-writer 가 한 줄 최대 약 24자로 짧게 쓴다 · 넘으면 두 줄 허용 `word-break: keep-all`).
- 줄 앞 견본(Custom `WeekCell` `variant=swatch` · 12 × 12 · 모서리 `--seed-radius-r1`): 첫 줄 앞 5단 면 5개(작은 칸 사이 `--seed-dimension-x0_5` · 단계 색은 아래 표 그대로 · 연함 → 진함 왼쪽 → 오른쪽) + 둘째 의미 앞 점선 견본 1개(1px 점선 `--seed-color-palette-yellow-500`) · 「진행 중」 줄 앞 잠금 견본 없음(글자만). 견본은 정보 표시라 눌리지 않는다(`aria-hidden`).

**월 카드 `week-picker-month-{yyyy}-{mm}` = Custom `WeekMonthCard`**
SEED 에 월 단위 묶음 카드가 없고(`ListItem` 은 한 줄 값 구조 · `SurfacePanel` 은 이름 · 평균 머리 + 4열 격자 슬롯이 없다) → 등록한다. 면 · 선은 기존 층 1 규칙(굵은 선 · 그림자 없음).
| 항목 | 규칙 |
|---|---|
| 카드 면 | 면 `--seed-color-palette-gray-00` · 선 1px `--seed-color-palette-yellow-300` · 모서리 `--seed-radius-r3` · 안쪽 `--seed-dimension-x3`(12) · 카드 사이 간격 `--seed-dimension-x3` |
| 머리 줄 | 높이 `--seed-dimension-x8`(32) 이상 · 왼쪽 월 이름 `--seed-font-size-t6` bold `--seed-color-fg-neutral`(10.29 : 1 · 월 이름 옆 기간 「1주~5주」 는 `--seed-font-size-t2` regular `--seed-color-fg-neutral-muted` · 한 줄) · 오른쪽 **월 평균 달성률**: 라벨(`--seed-font-size-t2` `--seed-color-fg-neutral-muted`) + 숫자 `.num` + `font-variant-numeric: tabular-nums` `--seed-font-size-t6` bold `--seed-color-fg-neutral`(핵심 숫자지만 카드가 12장이라 진갈색을 쓰지 않는다 — 5절 「핵심 숫자」는 화면에서 가장 큰 한 가지 · 이 화면에는 없다) · 값 없음(계산할 주 0개 — 그 달에 끝난 주가 없거나, 끝난 주는 있어도 모두 예정이 없을 때 · 월 평균은 끝난 주 중 예정이 있는 주만으로 계산)이면 **라벨 「평균 달성률」은 다른 카드와 똑같이 그대로 두고**(수정 라운드 34 · rv-132 — 라벨 자리는 늘 같은 키 `week-picker.month-rate-label`) **숫자 자리에만** 짧은 문구 한 가지(키 `week-picker.month-rate-none`: 「계산할 주 없음」 방향 — 끝난 주 없음 · 모두 예정 없음 두 경우에 같은 한 가지 문구 · 키를 나누지 않음 · 수정 라운드 35 · rv-133)를 `--seed-font-size-t4` regular `--seed-color-fg-neutral-muted`(숫자 자리 크기 t6 bold 보다 작고 가벼워 큰 숫자처럼 읽히지 않음 · 0 으로 채우지 않음 — ux-15). 「라벨 + 값」 두 줄이 한 문장으로 겹쳐 읽히지 않게 이유 문구(`month-rate-none-label`)는 화면에 그리지 않고 낭독 이름에만 쓴다. 머리 구조(라벨 + 값 자리 · 오른쪽 정렬 · 높이)는 평균이 있을 때와 같다 |
| 월 카드를 그리지 않는 달 | 모든 주가 점선(기록 없는 기본 주)인 달은 월 카드를 그리지 않는다(수정 라운드 35 · 코드에 이미 있는 일반 규칙을 문서에 적음) |
| 머리 ↔ 격자 | `--seed-dimension-x3` |
| 계산 · 순서 | 월 평균은 끝난 주(고를 수 있는 주)만으로 계산 · 집계 규칙과 같은 식(새 계산 없음 — 7-1). 월 묶음은 그 주의 4번째 날이 속한 달(23.2 에서 이어받은 rv-114 규칙 — 11/30~12/6 = 12월 묶음 · 「12월 1주」). 최신 달이 위 |
| 접근성 | 카드 `role="group"` · 이름 = 월 이름 + 평균(값 없음이면 「평균 없음」 키) |

**주 칸 `week-picker-cell-{주 id}` = Custom `WeekCell`**
| 항목 | 규칙 |
|---|---|
| 격자 | 카드 안 `grid-template-columns: repeat(4, minmax(0, 1fr))` · **한 줄 4칸 고정**(5주 달은 다섯째 칸이 다음 줄 첫 칸) · 칸 사이 `--seed-dimension-x2`(가로 · 세로) · `grid-auto-rows: minmax(var(--seed-dimension-x16), auto)` — 칸 높이 **64 이상**(`--seed-dimension-x16`). 폭: mobile 360 → 약 68 · **390 → 약 75** · tablet 카드 290 → 약 62 · 모두 누르는 영역 44 를 넘는다(`law:피츠의 법칙`) |
| 칸 안 | 위 「N주」 `--seed-font-size-t2` medium(`common.week.name` 의 주 이름 · 한 줄) · 아래 달성률 숫자 `.num` + `tabular-nums` `--seed-font-size-t5` bold · 가운데 정렬 · 두 줄 사이 `--seed-dimension-x0_5` · 칸 안쪽 위아래 `--seed-dimension-x2` · 숫자 한 줄 `nowrap`(「100%」 가 폭 약 45 로 61 안에 들어간다) |
| 모서리 | `--seed-radius-r2`(8 — 카드 r3 12 보다 한 단계 작게, 같은 위계 같은 값 · 19.1) |
| 진하기 5단계 | 한 색조(yellow — 브랜드 따뜻한 크림 · 갈색 한 가지, 색 계열을 늘리지 않는다 · `vis-15`)의 면 5단. 단계 · 글자 · 대비는 아래 표. 숫자 · 「N주」 는 모든 칸에 늘 함께 있어 색에만 기대지 않는다(`usability:이해가능성`) |

**진하기 5단계 표** (달성률 단계 → 면 토큰 · 위 글자 토큰 · 글자 ↔ 면 대비 · 면 ↔ 흰 카드 면 대비)
| 단계 | 달성률 | 면 토큰 | 글자 토큰 | 글자 ↔ 면 | 면 ↔ 흰 카드 |
|---|---|---|---|---|---|
| 1 | 0~19% | `--seed-color-palette-yellow-200` | `--seed-color-fg-neutral`(yellow-900) | 8.93 : 1 | 1.15 : 1 |
| 2 | 20~39% | `--seed-color-palette-yellow-300` | `--seed-color-fg-neutral` | 7.61 : 1 | 1.35 : 1 |
| 3 | 40~59% | `--seed-color-palette-yellow-400` | `--seed-color-fg-neutral` | 6.19 : 1 | 1.66 : 1 |
| 4 | 60~79% | `--seed-color-palette-yellow-500` | `--seed-color-fg-neutral` | 4.73 : 1 | 2.17 : 1 |
| 5 | 80~100% | `--seed-color-palette-yellow-800` | `--seed-color-palette-gray-00`(흰) | 6.41 : 1 | 6.41 : 1 |
- 글자 4.5 : 1 이상을 **5단계 모두** 지킨다(계산: 상대 휘도 · yellow-600 · 700 은 어느 글자색으로도 4.5 에 못 미쳐 단계에서 건너뜀 — 그래서 4단 → 5단 사이 면 간격이 가장 크다). 면끼리 대비(1.17 · 1.23 · 1.31 · 약 2.95)는 낮지만 **숫자 · 「N주」 가 항상 같이 있고** 칸에 선이 없어 정보를 면 색에만 싣지 않는다(11.1). 새 쌍이라 구현 뒤 `measure` 로 다시 확인한다(실측 값 우선).
- 0% 주(예정은 있고 완료 0)는 1단계다 — 「기록 없음」 점선 칸과 구분된다(아래).

**칸 종류와 모양**
| 종류 | 모양 | 누름 |
|---|---|---|
| **기록 있는 주** | 위 진하기 5단계 면 · 선 없음 | `select-week` · 눌림 `scale(0.96)`(공용) · 즉시 적용 |
| **기록 없는 주**(예정 0 · 기본 주 아님) | 면 없음(카드 면이 비침) · **1px 점선 `--seed-color-palette-yellow-500`** · 「N주」 `--seed-color-fg-neutral-muted` + 아래 **값 없음 표시**(ux-writer 키) `--seed-color-fg-neutral-muted`(수정 라운드 33 · rv-127 — 글자 12px 라 흰 카드 면 위 6.41 : 1 로 4.5 : 1 을 지킨다 · 옛 yellow-700 4.12 : 1 철회 · **비활성 글자 대비 예외 없음**). 점선 `--seed-color-palette-yellow-500` · 면 없음 · 크기는 그대로 — 「없음」이라는 뜻은 점선 · 면 없음 · 값 없음 표시 세 신호가 전한다 · 같은 크기 | 누를 수 없음 — `aria-disabled="true"` · 눌러도 반응 없음 · 눌림 효과 없음 · 이유는 범례가 말한다 |
| **기본 주 칸**(예정 0 이어도 누를 수 있는 기본 주 · gap-week · pc-68) | 면 `--seed-color-palette-gray-00` · **1px 실선 `--seed-color-palette-yellow-600`** · 「N주」 `--seed-color-fg-neutral` + 아래 「놓은 일 없음」 `--seed-font-size-t1` regular `--seed-color-fg-neutral-muted`(흰 6.41 : 1) · 숫자 글꼴 없음(숫자가 아니다) · 칸 폭이 모자라면 두 줄(`word-break: keep-all`) · 칸 높이 자라도 행 높이 그대로 | `select-week` · 이 칸을 고르면 같은 주 그대로 review(gap-week) 로 돌아간다 |
| **지금 보는 주** | 위 종류 위에 **굵은 선 한 가지**: `outline: var(--seed-dimension-x0_5) solid var(--seed-color-palette-carrot-1000)`(2px) · `outline-offset: var(--seed-dimension-x1)`(4 — 수정 라운드 33 · rv-124: 선과 칸 면 사이 흰 틈을 2 → 4 로 키워, 80~100%(yellow-800) 칸처럼 같은 진한 면 칸 · 면 색과 선이 가까워 보여도 선이 칸에서 분명히 떨어져 보이게 한다. 선 2 + 틈 4 = 6 < 칸 사이 `--seed-dimension-x2`(8)라 이웃 칸에 닿지 않고, 선은 여전히 하나뿐이라 「굵은 선은 주인공 하나」를 지킨다 · 새 글자 · 표시 없음) · 칸 면을 바꾸지 않는다 · `aria-current="true"`. **이 화면의 주인공 하나**(1.1 · 화면당 굵은 선 하나 · 바닥 그림자 없음 — 칸이 작아 그림자는 얹지 않는다). 면 5단계 · 점선 · 실선 어느 위에서도 선이 흰 카드 면에서 떨어져 보여 칸 면과 무관하게 15.18 : 1 | `select-week`(같은 주를 다시 고르면 변화 없이 review 로 돌아감) |
| **이번 주 표시**(토 · 일 · 돌아볼 수 있는 이번 주) | 칸 맨 아래 세 번째 줄 알약 「이번 주」: `--seed-font-size-t1` bold `--seed-color-fg-neutral` · 면 `--seed-color-palette-gray-00` · 안쪽 좌우 `--seed-dimension-x1_5` · 위아래 0 · 모서리 `--seed-radius-full` · 위 `--seed-dimension-x0_5`. 칸 높이가 늘면 같은 줄 칸이 같이 늘어난다(`align-items: stretch`) · 보는 주와 겹치면 둘 다 보인다 | 일반 칸과 같음 |
| **「진행 중」 잠긴 칸**(월~금 · 이번 주) | 면 `--seed-color-palette-yellow-100`(층 2) · 1px 실선 `--seed-color-palette-yellow-300` · 위 「N주」 `--seed-color-fg-neutral-muted` · 아래 `GlyphIcon` lock 16(주색 `--seed-color-fg-neutral-muted`) + 「진행 중」 `--seed-font-size-t1` regular `--seed-color-fg-neutral-muted`(크림 5.99 : 1) 한 줄 · 앞으로 올 주는 칸을 만들지 않는다 | 누를 수 없음 — `aria-disabled="true"` · 점선이 아니고 잠금 아이콘 + 글자로 「기록 없음」과 구분 |
- 포커스 링은 5절 공용(2px `--seed-color-palette-carrot-1000`)을 **`outline-offset: var(--seed-dimension-x1)`(4)** 로 쓴다 — 일반 칸은 칸 가장자리에서 4 떨어진다. **지금 보는 주 칸이 포커스를 받으면**(안쪽 굵은 선이 offset 4 · 두께 2 로 4~6 을 차지 · 수정 라운드 33) 바깥 링을 `outline-offset: calc(var(--seed-dimension-x1) * 2)`(8)로 밀어 둘이 겹치지 않고 둘 다 보인다(칸 사이 8 의 이웃 칸 가장자리에 링 바깥 2px 가 닿는 정도 — 링은 눌린 동안만 위에 그려져 내용을 가리지 않는다). 포커스는 방향키로 칸 사이를 옮기지 않고 탭 순서(위 → 아래 · 왼쪽 → 오른쪽)로 간다.
- 칸 사이 · 카드 안 시간 방향: 카드 사이는 위가 최근, 카드 안은 오른쪽이 최근 — 헷갈림은 카드 머리의 월 이름 · 기간과 칸마다 늘 보이는 「N주」가 막는다(pc-76).

**불러오기 · 실패 모양**
| 상태 | 모양 |
|---|---|
| `loading`(처음 열림 · pc-82) | 머리(뒤로 · 제목)는 실제로 그린다 · 고정 줄: 연도 탭 자리에 SEED `Skeleton` 막대(폭 `calc(var(--seed-dimension-x1) * 16)`(64) · 높이 32 · 모서리 `--seed-radius-r2`) 둘 + [이번 주로] `disabled` · 범례 자리 한 줄 막대 · 본문: 월 카드 모양 **두 장**(카드 면 · 선 · 안쪽은 default 와 같다) 안에 월 이름 막대(폭 `calc(var(--seed-dimension-x1) * 20)`(80) · 높이 20) + 평균 막대(폭 48) + **칸 8개**(`WeekCell` 크기 · 높이 64 · 모서리 r2 · Skeleton 칸). Skeleton 색 · 정지는 11.2(단색 `--seed-color-palette-yellow-300` · 흐름 끔 · 흰 카드 위). 누를 칸이 없다 |
| `year-loading` | 연도 탭은 **실제로** 그려지고 새로 고른 연도가 선택 · 범례 · [이번 주로] 는 default 와 같이 눌린다 · 본문만 위 loading 의 월 카드 Skeleton 두 장 · 탭 · 뒤로는 계속 눌린다 · 한 번 불러온 연도는 다시 요청하지 않는다. 스크롤 위치는 본문 맨 위 |
| `error`(연도 불러오기 실패) | 연도 탭 · 이미 본 연도 · 뒤로 · 범례는 그대로. 본문 맨 위 **실패 줄 한 개** `week-picker-year-error`: SEED `InlineBannerRoot` `variant=criticalWeak`(면 `--seed-color-palette-red-200` · 글자 `--seed-color-palette-red-800` 면 위 4.8 : 1) · 위 `--seed-dimension-x4` · **모서리 `--seed-radius-r3`**(rv-123 — 위 월 카드 · 다른 화면 오류 상자와 같은 둥근 값 · 바깥 모양만이고 안쪽 구성 · 색 · 간격은 SEED 기본) · 선 없음 · `InlineBannerContent` 안에 `InlineBannerDescription`(본문 원인 한 줄 · `--seed-font-size-t4` · 왼쪽 정렬) + 그 아래 `InlineBannerLink`(= [다시 시도] `week-picker-retry-button` · SEED 링크 기본 · 글자 `--seed-color-palette-red-800` · 간격 `--seed-dimension-x2` · 높이 44 이상). **아이콘을 넣지 않는다**(SEED InlineBanner 에 아이콘 슬롯 없음 — rv-116). 연도 목록 자체가 실패하면 연도 탭 없이 같은 줄 한 개만 본문에 보이고 [이번 주로] 는 `disabled` |
| `long-history` | **긴 기록**(수정 라운드 34 · rv-130 — 라운드 23 모양으로 되돌림): 연도 탭 3개 이상(2026 · 2025 · 2024)이 줄 안에서 스크롤되고 2026년에 월 카드 여러 장(12장까지)이 세로로 이어진다(최신 달 위). 지금 보는 주 = 지난주(12월 2주 100%) · 같은 80~100% 칸이 여럿 있는 사이에 굵은 선이 보인다(rv-124 모양). 본문이 스크롤되고 열 때 지금 보는 주가 가운데로 온다. "최근 8주만 + 더 불러오기"는 없다. 캡처 칸: 위쪽(열린 직후) · 스크롤 중간. **데이터 일치**: tablet 다이얼로그 뒤 돌아보기 화면의 지난주 달성률은 picker 의 지난주 칸 값과 같아야 한다(mock 한 곳에서 같은 주 데이터를 쓴다) |
| `default` 기본 주만 있는 해(수정 라운드 34 · rv-130) | 그 주가 든 달 카드 한 장에 기본 주 칸 하나(실선 · 「놓은 일 없음」) + 나머지 점선 칸, 월 평균은 값 없음 표시(1k · pc-72). **맡는 칸: `default` 를 `?week={gap-week 주 id}` 로 연 모습** — review.gap-week 의 [주 칩]에서 연 풀 페이지와 같은 주소 규칙(같은 `?state=default`)이라 새 상태가 아니며, 지금 보는 주 = 그 쉬었던 주라 월 평균 없음 · 기본 주 칸 · 「이미 그 주를 보고 있어요」 가 데이터 모순 없이 나온다(뒤 돌아보기 gap-week 와 같은 주). 기본 `default`(지난주 100%)는 위 칸 모양 그대로이고, long-history 는 이 모양을 맡지 않는다. 캡처 변형이 필요하면 코디네이터가 captures 의 `?week=` 변형 칸으로 둔다(screens.json 변경 없음) |
| `gap-year` 기록 없는 새해(수정 라운드 37 · pc-84 · flows 1m) | default 와 같은 규칙 · 같은 컴포넌트 · 같은 토큰을 그대로 따른다(새 컴포넌트 · 토큰 없음). 연도 탭에 지난해 탭과 기본 주의 새해 탭이 함께 있고 새해 탭이 처음 선택된다. 기본 주가 든 달 카드 한 장(기본 주 칸 실선 · 점선 나머지 칸 · 월 카드 값 없음 · [이번 주로] 비활성) · 점선만 든 달은 카드 없음. 주 행동 select-week |

### 24.5 week-picker 의 선 · 그림자 · 색 총점검 (1.1 · `ui-detail:F`)
- 굵은 선(2px) = 「지금 보는 주 칸」 **하나**. 바닥 그림자 0. 굵은 진갈색 글자는 머리 제목 하나뿐(월 평균 · 칸 숫자 · 탭은 본문 갈색 `--seed-color-fg-neutral`).
- 새 색 계열 없음 — 칸 면 5단은 기존 SEED yellow 팔레트(5절 크림 · 갈색과 같은 한 가족). 빨강은 실패 줄에만. 그라데이션 · 반짝임 · 장식 그림 없음(빈 화면 그림 없음 — 23.3 과 같은 근거 `law:오컴의 면도날`).
- 눌림 효과 · 모션: 칸 눌림 `scale(0.96)`(공용) · 화면 열림 mobile = 25절 #2 하위 화면 슬라이드(들어가기 · 나오기) · tablet = 다이얼로그 열림 기존 값(10절 시트 열림 · 닫힘) · 칸 면 · 숫자는 값이 안 바뀌므로 애니메이션 없음(주 · 달을 넘기는 연출은 review · month-view 쪽 25절 #12).

### 24.6 `goal-edit-sheet` · `category-picker` · `category-required-note` 겹침 화면의 시각 (flows pc-77)
- `goal-edit-sheet` = 기존 `form-sheet`(SEED `ResponsiveDialog`)와 같은 부품 · 같은 값. 이름 → 분야 → 기간 → 색 순서 · 맨 아래 [저장](`BrandActionButton` — 그 화면의 주 버튼 하나). 분야 칩 줄은 24.3 ①. 열어서 보면 고른 칩이 하나 있다(수정).
- `category-picker`(온보딩) = 24.3 ④ · `category-required-note`(goal-list 추가 폼) = 24.3 ② — 캡처 칸은 각각 popover 가 열린 모습 · 안내가 뜬 모습.

### 24.7 폐지 · 구현 · 확인 메모
- **폐지(수정 라운드 32 · F6 1f)**: 23.2 의 `week-picker-sheet`(시트 · 다이얼로그) · `week-picker-close`(시트 머리 닫기) · `week-picker-row` = `WeekPickerRow`(주 한 줄) · `week-picker-month` 의 **sticky 월 제목** · `week-picker-year` 연도 구분 줄 · `week-picker-more-button` 「이전 주 더 보기」 · `week-picker-load-error` · `week-picker-end` 끝 표시 · 「70dvh 시트」 · 「줄 6~7개」. 그 자리는 위 24.4(풀 페이지 + 월 카드 · 연도 탭 · 연도 단위 불러오기)가 맡는다. `review` 의 `week-picker-*` 겹침 화면 · seed-map 항목 · `WeekPickerRow` 등록은 삭제했다(`review.long-history` 상태도 계약에서 빠져 seed-map 에서 지움). 같은 `review` 의 [‹][›](23.1) · 주 칩 `week-select-button`(눌러 week-picker 로 이동) · gap-week(23.3)는 그대로다.
- 23.2 에서 **이어받는 규칙**: 월 묶음 = 그 주의 4번째 날이 속한 달(rv-114) · 실패 줄 모서리 `--seed-radius-r3` · SEED InlineBanner 기본 구성(아이콘 없음 · 본문 + 링크 쌓기 · rv-116 · rv-123) · 비활성 대비 예외 · 선택 즉시 적용(확인 버튼 없음).
- 구현 대상(prototype-builder): 새 화면 `src/screens/week-picker/`(mobile 풀 페이지 · tablet 다이얼로그 — 같은 주소 `?state=` · `?week=`) · `src/components/custom/WeekMonthCard` · `WeekCell` · `CategoryChip` · `GlyphIcon` 에 `health` · `study` · `life` · `iconFor(goal)` 함수 · `src/screens/review/index.tsx` 에서 시트 · 더 불러오기 삭제 · `src/styles/app.css` 의 `.week-options` · `.wpr` · `.wpk-*` 정리. 문구는 새 키가 모자라면 ux-writer 에게 돌려보낸다.
- 측정(`measure`): ① 칸 높이 ≥ 64 · 폭 ≥ 44 · 한 줄 4칸(390 · 820 다이얼로그 카드) ② 5단계 칸 글자 ↔ 면 대비 ≥ 4.5 : 1 · 점선 칸 선 ↔ 카드 면 · 지금 보는 주 선 ↔ 카드 면 ③ 굵은 선(2px)이 한 요소만(지금 보는 주) · 바닥 그림자 0 ④ 칸 숫자 · 「100%」 줄바꿈 없음 · 기본 주 칸 「놓은 일 없음」 잘림 없음 ⑤ tablet 다이얼로그 높이 ≤ 화면의 85% · 폭 약 640 · 2열 · 닫기 × 44×44 ⑥ 분야 칩 5개 한 줄 · 칩 높이 ≥ 44 · 390 · 360 에서 줄바꿈 없음 ⑦ 온보딩 분야 줄 높이 44 · 선택 창 항목 높이 ≥ 44 ⑧ 새 글리프 3개 40 · 28 · 24 · 20 표시 캡처에서 윤곽이 읽힘.

## 25. 생동감 묶음 — 모션 · 인터랙션 확장 (승인 뒤 다듬기 · 사용자 요청 2026-12-24 「정적이라 힘이 빠진다」 · 제안 15개 전체 채택 · `prd`(5절 제외 항목 수정 2026-12-24) · `usability:피드백` · `law:도허티 문턱` · `law:심미적 사용성 효과` · `ref:focustown`(움직임으로 성격을 보이는 원리만))
**이 절이 10절의 「반응 모션만 · 시차 없음 · 큰 이동 없음 · 3D 움직임 없음」을 아래만큼 푼다.** 풀린 범위는 25.2 표 15개뿐이고 그 밖은 10절 그대로다(폭죽 · 반짝임 · 글로우 · 전체 화면 축하 · 3D 회전 · 반복 움직임 · 스크롤 연동은 계속 없음). 충돌하는 옛 문장은 10절 · 7절 · 9절 · 18.4 · 23.1 · 24.3 · 24.5 에서 이 절을 가리키도록 고쳤다 — **값이 다르면 이 절이 이긴다**. 1.1(굵은 선 주 카드 1 + 주 버튼 1) · 9절 깊이(그림자 없음) · 13 · 19절(그래픽 성숙도 · AI 티 금지)은 그대로 지킨다.

### 25.1 공통 규칙 (모든 15개)
- **강도 3단계**: **피드백**(자주 · 짧고 가볍게 · 100~250ms · 색 · 작은 이동) · **전환**(이어지는 느낌 · 200~300ms · 이동 ≤ 한 요소 크기) · **보상**(드물게 · 상황당 한 번 · 기억에 남게 · 약 1초 · 브랜드 그림(새싹 · 차곡 쌓기)으로만 · 끝나면 정지 그림). 톤은 20~40대 성인용 — 바운스 · 튕김 · 반짝이 · 글로우 없음. 이징은 `--seed-timing-function-enter-expressive` 를 가장 크게 쓴다(튕겨 넘치지 않는 감속형).
- **값은 SEED 토큰만**: 시간 `--seed-duration-d1`(50ms)~`d6`(300ms) 또는 `calc(var(--seed-duration-dN) * k)` · 이징 `--seed-timing-function-{easing|enter|exit|enter-expressive|exit-expressive|pressed-scale}` · 거리 `--seed-dimension-xN` · 그림자 `--seed-shadow-s2`. 직접 ms · px · cubic-bezier 금지(근거 `ds-spec`). 설치된 SEED(@seed-design/react 2.6.1)에는 화면 전환 · 목록 항목 · 새싹 같은 모션 부품이 없다(`Collapsible` 은 있으나 css 패키지에 모션 recipe 가 없음 · 시트 · 토스트 · 눌림만 SEED 기본 모션이 있음) → 25.4 Custom 으로 등록.
- **움직임은 `transform` · `opacity` 위주**(레이아웃 흔들림 없음). 예외는 #5 의 줄 펼침 · 접힘 하나뿐(그 줄이 차지하는 높이가 바뀌는 것이 곧 뜻). 반응은 눌린 곳에서 **400ms 안에 시작**한다. 연출 중에도 입력을 막지 않는다(`pointer-events` 유지) — 연출 중 이동하면 연출은 즉시 끝 상태로.
- **반복 · 무한 · 스크롤 연동 없음**(주 버튼 로딩 회전 제외). 보상은 상황당 한 번, 끝은 정지 그림.
- **`prefers-reduced-motion: reduce`**: 15개 모두 연출 없이 **끝 상태를 바로** 보인다(같은 정보 — 채움 · 숫자 · 새싹 단계 · 안내문은 그대로). 이동(FLIP · 슬라이드)은 사라지고 결과 위치로 즉시. 10절의 `0.01ms` 규칙과 같은 방식(`animation: none` · 전환 즉시).
- **캡처 · 주소 규칙(캡처 흔들림 방지)**: ① **앱 안 이동 · 행동으로 시작되는 연출만 재생**한다 — 주소 직접 열기 · 새로고침으로 첫 화면이 뜰 때, 그리고 **주소에 `?state=` 가 붙어 열렸을 때는 진입 연출(#1 #2 #3 #4 #12 #13 #15)을 건너뛰고 끝 상태로** 뜬다(`src/lib/motion.ts` 의 `entryMotion` 이 처음 이동 전까지 꺼짐). ② 행동 연출(#5~#11 #14)은 눌렀을 때만 재생되고 끝나면 정지라 정지 캡처에 영향이 없다. ③ 끝 상태가 곧 기본 CSS 다(연출은 `data-play` 같은 속성이 붙은 순간에만 `animation` — 속성이 없으면 정지 그림, 18.2 · `sw` 와 같은 방식). ④ 캡처 스크립트는 정지 화면을 찍으므로 마지막 연출 뒤 최소 1.5초를 기다리는 설정이 필요 없는 구조(위 ①)로 둔다.
- **중복 방지**: 한 화면 전환에서 #1 · #2 · #3 · #15 중 **하나의 래퍼 연출이 먼저**(전환), 같은 요소가 두 번 움직이지 않게 한다. 브라우저 뒤로 가기 제스처(iOS 가장자리 밀기 등 `popstate`)로 돌아올 때는 #2 를 재생하지 않는다(OS 가 이미 움직임을 보여 줌).
- **신호 분리**: 모션만으로 뜻을 전하지 않는다 — 모든 연출은 끝 상태 · 문구 · 낭독이 같은 정보를 이미 갖는다(`usability:정확성`).

### 25.2 15개 표 (강도 · 트리거 · 움직임 · 지속 · 지연 · 이징 · 토큰 · 끝 상태 · reduced-motion)
지속은 대표값, 지연 `—` 는 즉시. 「토큰」 칸은 쓰는 SEED 토큰.

| # | 강도 · 근거 | 트리거 · 자리 | 움직임 | 지속 · 지연 · 이징 | 토큰 | 끝 상태 · reduced-motion |
|---|---|---|---|---|---|---|
| 1 | 전환 · `usability:예측가능성` · `law:도허티 문턱` | 탭 사이 이동(today · week-plan · goal-list · month-view · review) · mobile 하단 탭 · tablet 레일 | 본문 래퍼가 `translateY(var(--seed-dimension-x1))`(4px) 아래에서 제자리로 + 투명 → 불투명. 머리 · 탭 바 · 레일은 안 움직임 | 200ms · — · enter | `--seed-duration-d4` · `--seed-timing-function-enter` · `--seed-dimension-x1` | 제자리 · 불투명 · 정지 / 즉시 끝 상태. 같은 탭을 다시 눌러도 재생 안 함 |
| 2 | 전환 · `law:야콥의 법칙`(앱다운 이동) · `usability:예측가능성` | push 형 하위 화면 들어가기 · 나오기(**지난 목표 목록 past-goals 는 제외** — 전환 단추로 바꾸는 목록이라 26.10 교차 · 수정 라운드 57): goal-detail · settings · notice · terms · past-goals.detail · withdraw · week-picker(mobile 풀 페이지) 등 | **들어가기**: 새 화면이 오른쪽(`translateX(100%)`)에서 밀려 들어오고 이전 화면은 왼쪽으로 `translateX(calc(var(--seed-dimension-x1) * -8))`(-32px) + 투명 .6까지 물러남. **나오기**: 반대 방향(새로 드러나는 화면이 왼쪽에서 · 나가는 화면이 오른쪽으로) | 들어가기 300ms enter-expressive · 나오기 250ms enter(둘 다 지연 없음) | `--seed-duration-d6` / `d5` · `--seed-timing-function-enter-expressive` / `enter` · `--seed-dimension-x8` | 새 화면 제자리 · 이전 화면은 제거 / 슬라이드 없이 #1 과 같은 4px 페이드 → reduced 면 즉시 교체. **tablet** 에서 다이얼로그로 열리는 하위 화면(week-picker · 폼 등)은 기존 10절 시트 열림 · 닫힘 값 그대로(슬라이드 아님), 다이얼로그가 아닌 tablet 전체 페이지는 #1 과 같은 값 |
| 3 | 전환 · `usability:미니멀리즘`(깜빡임 줄이기) · `law:도허티 문턱` | 로딩(Skeleton 정지 모양, 11.2) → 내용 | 같은 틀 위에서 Skeleton 은 투명해지고 내용이 불투명해지는 **교차 페이드**(이동 없음 · 높이 같음) | 200ms · — · easing | `--seed-duration-d4` · `--seed-timing-function-easing` | 내용만 남음. 로딩이 150ms 안에 끝나면 Skeleton 을 아예 그리지 않고 #1 만 / reduced 즉시 교체 |
| 4 | 전환 · `ref:atflee` · `usability:예측가능성` | start 단계 이동(goal-select → period → sub-goals → checklists → week-days → summary, tablet 도 같음) · 이전은 반대 | 질문 제목 + 선택 영역이 진행 방향 옆에서 `translateX(calc(var(--seed-dimension-x1) * 8))`(32px)에서 제자리 + 투명 → 불투명. **뒤로**는 `-32px` 에서. 제목 · 주 버튼 · 머리 · 발의 **세로 위치(y)는 절대 안 움직인다**(18.4 유지). 진행 표시 `StepProgress` 는 새로 채워지는 칸이 **왼쪽에서 오른쪽으로 `scaleX` 0 → 1**(`transform-origin: left`)로 차오른다(되돌아가면 마지막 칸이 오른쪽에서 왼쪽으로 줄어듦) | 본문 250ms enter-expressive · 진행 칸 300ms easing · 진행 칸 지연 100ms | `--seed-duration-d5` · `--seed-timing-function-enter-expressive` · `--seed-duration-d6` · `--seed-timing-function-easing` · `--seed-duration-d2` | 새 단계 정지 · 진행 칸 가득 / 즉시 |
| 5 | 피드백 · `usability:피드백` · `law:근접성의 법칙` | 목록 항목 추가 · 삭제(체크리스트 · 하위 목표 직접 입력 · 목표 폼의 줄) | **추가**: 새 줄이 높이 0 → 자기 높이로 펼쳐지며 투명 → 불투명(위 줄은 안 움직이고 아래가 밀림). **삭제**: 불투명 → 투명 + 높이 → 0 으로 접힌 뒤 목록에서 제거(되돌리기 토스트 있으면 제거 시점은 접힘 끝). 처음 그려지는 목록 · 불러온 목록은 재생 안 함(방금 더한 · 지운 줄만) | 추가 250ms enter · 삭제 200ms exit | `--seed-duration-d5` · `--seed-timing-function-enter` · `--seed-duration-d4` · `--seed-timing-function-exit` | 줄이 있거나 없음 · 아래 줄이 제자리에 안착 / 즉시. 구현은 `grid-template-rows: 0fr ↔ 1fr` + `opacity`(Custom `RowCollapse`) |
| 6 | 피드백 · `usability:오류감지성` · `ref:atflee` | 필수 칸이 비어 [저장] · [다음] 을 누름(분야 칩 줄 · 이름 · 기간 등 비어 있는 그 칸) | 그 칸(또는 분야 칩 줄) 하나가 **좌우로 1회 흔들림**: 0 → -`--seed-dimension-x1` → +`x1` → -`x0_5` → 0 (진폭 4px 이하 · 4 단계 · 반복 없음). **안내문(`role="alert"`)은 흔들림과 상관없이 즉시** 나타난다(애니메이션 없음 · 24.3 ② 유지) | 250ms · — · easing | `--seed-duration-d5` · `--seed-timing-function-easing` · `--seed-dimension-x1` · `--seed-dimension-x0_5` | 제자리 · 안내문 표시 · 초점 이동 / reduced 는 흔들림만 없고 안내문 · 초점은 같음. 빨간색을 새로 쓰지 않는다(기존 5절 안내 색) |
| 7 | 피드백 · `usability:피드백` · `law:심미적 사용성 효과` | today 할 일 체크(해제 때는 없음) | 기존 pop(10절 체크 원) · 체크 그리기에 더해, 오늘 달성률 카드의 **「완료 n / 예정 n」 줄 오른쪽에 `+1`**이 같은 자리에서 `translateY(calc(var(--seed-dimension-x1) * -4))`(16px) 위로 떠오르며 0 → 1 → 0 으로 사라진다(떠오르는 동안 최대 불투명 1 에서 끝 40% 구간에 사라짐). 빠르게 연타하면 동시에 최대 3개(오래된 것부터 제거). 글자 `--seed-font-size-t4` bold `--seed-color-palette-carrot-1000` · 숫자 글꼴 `.num` · 레이아웃 높이 영향 없음(`position: absolute`) | 600ms (`calc(var(--seed-duration-d6) * 2)`) · 시작 100ms(`d2`) · enter | `--seed-duration-d6` · `--seed-duration-d2` · `--seed-timing-function-enter` · `--seed-dimension-x1` · `--seed-font-size-t4` | 사라짐(남지 않음) / reduced 는 없음(숫자 n 이 바뀜으로 같은 정보). **`aria-hidden="true"` 장식**이다 — 낭독은 기존 달성률 · 완료 수 갱신(`aria-live`)이 한다 |
| 8 | **보상** · `prd`(보상 모션 범위) · `law:피크엔드 법칙` · `ref:focustown` | today 에서 **마지막 체크로 「오늘 할 일 모두 완료」(default → all-done)가 되는 순간** | ① 마지막 칸이 체크되고(기존 pop · 채움 150ms) ② 요일 띠 **오늘 열의 칸이 채워진다**(기존 배경 전환 150ms) ③ 새싹 자리(tablet = 그 열 칸 쌓기 위 · **phone = 달성률 링 카드 오른쪽 · 26.2** · 수정 라운드 57)에서 새싹이 **stage1 → stage2** 로 자란다: 줄기 그려짐(0.3초 뒤 시작 · 300ms) → 봉오리 나타남(`scale` 0 → 1 · 200ms) → 봉오리가 사라지며 잎 두 장 펼침(잎마다 `scale` 0 → 1 · 아래 줄기 끝 기준 · 250ms · 잎 사이 50ms). **합계 약 1초 · 한 번 · 끝나면 정지 그림**. 같은 날짜 · 같은 세션에 다시 체크해도(해제 → 재체크) 재생하지 않고 정지 그림만 | 줄기 지연 300ms · 봉오리 지연 500ms · 잎 지연 700ms · 750ms · 각각 enter-expressive(줄기 enter) | `--seed-duration-d6` · `--seed-duration-d4` · `--seed-duration-d5` · `--seed-duration-d1` · `--seed-timing-function-enter-expressive` · 새싹 색 25.3 | **이미 all-done 으로 화면을 열면 연출 없이 stage2 정지 그림**(`?state=all-done` 도 같음). 체크 해제로 all-done 이 풀리면 새싹이 투명해지며(200ms exit) 사라짐 / reduced 는 stage2 가 바로. 머리의 3D(`medal`)는 움직이지 않는다(정지 · 13절). 새싹 연출의 그림 언어는 18.2 시작 화면 새싹과 같다 |
| 9 | 피드백 · `usability:피드백` · `law:피츠의 법칙` | week-plan 블록 끌어 옮기기(집기 · 끄는 중 · 놓기) | **집는 순간** 블록이 `scale(1.04)` + 그림자 `--seed-shadow-s2` 로 들림(150ms · pressed-scale). **끄는 동안** 놓을 수 있는 요일 칸(열)이 바탕보다 한 단계 짙은 yellow 면(예: 열 바탕이 yellow-100 이면 yellow-200)으로 바뀌고, **지금 손이 올라간 열**은 한 단계 더(yellow-300) · 선 추가 없음(1.1). **놓으면** 기존 settle(10절 블록 자리 잡기 250ms)로 안착하고 그림자 · scale · 열 강조가 풀림 | 들림 150ms · 열 강조 150ms · settle 250ms | `--seed-duration-d3` · `--seed-timing-function-pressed-scale` · `--seed-timing-function-easing` · `--seed-shadow-s2` · `--seed-color-palette-yellow-200` · `--seed-color-palette-yellow-300` | 그림자 · scale 없음 · 열 원래 면 / reduced 는 들림 크기 변화 없이 그림자 + 열 강조 색만 즉시(정보 같음). **9절 깊이 규칙의 예외 한 줄**: 「끄는 동안의 블록 한 개」만 `--seed-shadow-s2`(겹침 화면과 같은 단계)를 쓰고 놓으면 곧바로 없앤다 — 정지 화면에는 그림자 없음 유지 |
| 10 | 피드백 · `law:도허티 문턱` · `usability:피드백` | **week-plan [놓기] 에도 같은 도우미를 쓴다(26.5 · 수정 라운드 57)** · 미루기(reschedule-sheet 에서 요일 선택 → `moved`) · 다음 주로(next-week) | **FLIP**: 시트가 닫히며(mobile 200ms · tablet 100ms — 10절 표) 미룬 항목의 **칸 하나**(목표색 테두리 칸 모양 · `position: fixed` 사본 · `pointer-events: none`)가 항목 줄 위치에서 **고른 요일의 열 칸 쌓기 자리로 실제로 날아가 앉는다**(`transform` 만 · 곡선 이동 없음 · 직선). 원래 줄은 #5 처럼 접히며 사라지고, 도착하면 그 열의 칸이 기존 채움 전환(150ms)으로 한 칸 늘어난다. **다른 주(next-week)** 면 사본이 요일 띠에 앉지 않고 오른쪽 화면 밖 방향(`translateX(calc(var(--seed-dimension-x1) * 24))` + 투명)으로 빠진다. 방식은 18.2 구현 메모 FLIP(첫 · 마지막 위치 측정 → 역변환 → 재생)와 같되 **도착점을 비행 중에도 매 프레임 다시 잰다**(아래 라운드 53 규칙) | 500ms(`calc(var(--seed-duration-d5) * 2)`) · 지연 100ms(`d2`) · **출발 대기 없음** · 전체 정상 ≈600ms · 상한 900ms(아래 **라운드 53 규칙**) · enter-expressive · 다른 주는 250ms exit-expressive | `--seed-duration-d5` · `--seed-duration-d2` · `--seed-timing-function-enter-expressive` · `--seed-timing-function-exit-expressive` · `--seed-dimension-x1` | 사본 제거 · 열 칸 +1 · 항목 줄 없음 · 되돌리기 토스트는 기존 · **도착 칸은 사본이 앉는 순간에만 나타난다**(출발 전 · 비행 중에는 계속 숨김 — 보였다 사라졌다 다시 나타나는 깜박임 0) / reduced 는 사본 없이 즉시 결과(칸 +1 · 줄 제거). 도착할 열이 화면에 없으면(예: 다른 날 보기) 사본은 오른쪽으로만 빠짐 |
| 11 | **보상** · `prd`(보상 모션 범위) · `ref:focustown` · `law:피크엔드 법칙` | week-plan **주간 계획 완성**: 확정(`confirm-plan` · [계획 확정]) 성공 직후, 같은 화면의 격자 | 이 주에 놓인 블록들이 **요일 순서(월→일) · 위에서 아래 순서로 하나씩 차곡차곡 쌓인다**(stagger 정착 — 서비스 이름 「차곡」을 보이는 순간): 각 블록 `translateY(calc(var(--seed-dimension-x1) * -6))`(-24px) · `scale(.94)` · 투명에서 제자리로(settle 과 같은 느낌 · 250ms). 블록 간격 50ms(`d1`). **전체 상한 1.2초**: 블록이 N 개일 때 간격 = min(`d1`, (1.2초 − 새싹 구간 − 250ms) ÷ (N − 1)) — 블록이 많으면 간격을 줄인다(상한 계산식은 구현 메모). 마지막 블록이 앉은 뒤 **화면 위쪽 주간 요약 카드의 「마지막으로 정착한 요일」 열 칸 더미 맨 위(자리 규칙 25.3 「week-plan 새싹 자리」 · 라운드 54)에 새싹 stage2**(18.2 4 와 같은 방식 · 줄기 + 잎 · 375ms)가 한 번 돋는다 | 블록당 250ms enter-expressive · 간격 50ms(상한 있음) · 새싹 375ms enter-expressive | `--seed-duration-d5` · `--seed-duration-d1` · `--seed-timing-function-enter-expressive` · `--seed-dimension-x1` · 새싹 25.3 | 블록 모두 제자리 · 새싹 stage2 정지(다른 편집을 하거나 화면을 떠나면 새싹은 사라지고 다시 열면 없음) / reduced 는 블록 · 새싹 즉시. 연출 중 이동하면 즉시 끝. 이미 확정된 주를 다시 열 때는 재생 안 함. 이 연출은 **시차 금지의 두 번째 예외**(첫 예외 = 18.2 시작 화면) |
| 12 | 전환 · `usability:예측가능성` · `law:도허티 문턱` | 주 넘기기(week-plan · review 의 [‹] [›] · 주 칩에서 고른 주 · week-picker 에서 돌아옴은 #2) · 월 넘기기(month-view [‹] [›]) | 바뀐 내용 영역이 **넘긴 방향의 옆**에서 `translateX(calc(var(--seed-dimension-x1) * 4))`(16px; 다음 = 오른쪽 · 이전 = 왼쪽에서)에서 제자리로 + 투명 → 불투명. 머리 · 주 칩 · 화살표는 안 움직임(칩 글자는 즉시 교체). 숫자 · 링은 기존 따라 올라감(10절 300ms) 유지 | 200ms · — · enter | `--seed-duration-d4` · `--seed-timing-function-enter` · `--seed-dimension-x1` | 제자리 · 정지 / reduced 즉시. 스크린 리더는 기존 `aria-live="polite"` 로 바뀐 주 · 달 이름을 읽음(문구 변경 없음) |
| 13 | **보상** · `prd`(보상 모션 범위) · `law:피크엔드 법칙` · `ref:focustown` | review 화면 **열림**(다른 화면에서 들어옴 · 탭 이동 포함 · 같은 화면 안의 주 넘기기는 #12 만) | ① 한 주 **달성률 숫자가 0 에서 올라가고** 링이 같은 시간 같은 속도로 차오른다 ② **요일별 막대(`WeekBars`)가 월 → 일 순서로 차례로** 차오른다(요일 열마다 칸이 아래에서 `translateY(var(--seed-dimension-x2))` + 투명에서 제자리로 · 열 간격 50ms) ③ 막대가 끝날 즈음 링 카드의 **새싹이 달성 수준 단계까지 자란다**: 단계 기준 아래. 합계 약 1.4초 상한 · 한 번 · 끝나면 정지 그림. 다른 주로 넘기면(#12) 숫자 · 링은 기존 300ms 따라 올라감이고 새싹 단계는 교차 페이드(200ms) | 숫자 · 링 600ms(`calc(var(--seed-duration-d6) * 2)`) · 막대 시작 200ms(`d4`) · 열 간격 50ms(`d1`) · 열당 250ms · 새싹 시작 500ms · enter-expressive / easing(숫자) | `--seed-duration-d6` · `--seed-duration-d4` · `--seed-duration-d5` · `--seed-duration-d1` · `--seed-timing-function-easing` · `--seed-timing-function-enter-expressive` · 새싹 25.3 | 숫자 최종값 · 막대 · 새싹 정지 / reduced 는 모두 끝 상태. **새싹 단계(달성률 가족 7절 기준 · 7-1 정의의 %)**: 예정 0 · gap-week · empty → **새싹 없음**(값 없음 표시 그대로 · 0% 를 새싹으로 만들지 않음) · 1~39% → stage1(봉오리) · 40~79% → stage2(잎 2장) · 80~100% → stage3(잎 4장). 3단계 모두 정지 그림이 끝 상태이고 100% 만 특별 연출 없음(폭죽 없음). 새싹 크기 `--seed-dimension-x12`(48 이하 · 작은 2D) · **자리 = 링 카드 오른쪽 위 모서리에 절대 위치로 얹음(25.3 「review 링 카드 새싹 자리」 · 글자 칸 폭을 차지하지 않음)** · 굵은 선 없음 · **13절 3D `hero-sprout` 가 있는 `week-planned` 에서는 2D 새싹을 그리지 않는다(단계 ③ 생략 · 25.3)** — 그 밖의 review 상태(default 등)엔 3D 없음 |
| 14 | 피드백 · `law:도허티 문턱` · `usability:피드백` | 저장 버튼 성공(BrandActionButton 이 `loading` → 성공 응답: 폼 시트 저장 · start 마지막 저장 · 설정 저장 등 저장 · 확인 버튼 전부) | 로딩 회전(기존 `btn-spin`)이 **멈추며 체크 표시로 바뀐다**: 회전 → 투명(100ms) · 체크가 그려짐(stroke 그리기 200ms · 같은 `chk-mark` 기법). 버튼 글자 · 크기 · 색은 안 바뀐다(체크가 회전이 있던 자리 `--seed-dimension-x4`). **체크가 끝난 뒤 다음 동작(시트 닫기 · 화면 이동)**: 성공 응답에서 다음까지 **400ms 이내**(100 + 200 + 유지 100 = 약 350ms) | 회전 사라짐 100ms · 체크 200ms · 유지 100ms · enter | `--seed-duration-d2` · `--seed-duration-d4` · `--seed-timing-function-enter` · `--seed-dimension-x4` | 다음 동작으로 넘어가며 버튼 소멸(또는 초기 상태) / reduced 는 체크 그리기 없이 체크 표시 즉시 + 유지만(≤ 100ms) 또는 바로 다음. **실패 시** 체크 없이 회전이 멈추고 기존 오류 안내(흔들림 없음 · 6 은 입력 필수 칸에만) |
| 15 | 전환 · `law:심미적 사용성 효과` · `usability:미니멀리즘` | 빈 화면 · 오류 · 완료의 큰 3D 그림(`StateArt`: empty · error · all-done `medal` · week-planned `sprout` · withdraw done · start.error 등 13절 표 3D 자리 전부) 등장 | 그림이 **한 번** `translateY(var(--seed-dimension-x2))`(8px) 아래에서 제자리로 + 투명 → 불투명으로 떠오르고 **멈춘다**. 이후 회전 · 흔들림 · 반복 · 호흡 같은 움직임은 없다(10절 「3D 소재는 움직이지 않는다」를 이 등장 한 번만큼 완화 · 사용자 결정 2026-12-24) | 300ms · 지연 100ms(`d2`) · enter-expressive | `--seed-duration-d6` · `--seed-duration-d2` · `--seed-timing-function-enter-expressive` · `--seed-dimension-x2` | 제자리 · 정지 / reduced 즉시. 재시도로 같은 상태에 머물 때는 재생 안 함(상태가 바뀌어 새로 나타날 때만) |

### 25.2-a #10 미루기 FLIP 타이밍 (라운드 53 · rv-159 · `law:도허티 문턱` · `usability:피드백` · `usability:정확성`)
- **원인**: rv-152 수정으로 사본이 줄 접힘 · 시트 닫힘 · 스크롤 복원이 끝나 도착 칸 자리가 안정될 때까지(4프레임 연속 같음 · 최소 300ms · 최대 1.2초) 출발 자리에서 기다렸다가 날았다 → 대기 약 350ms + 이동 500ms ≈ 850ms 로 위 표(지연 100ms + 500ms)와 어긋났다. 정확한 착지(rv-152)는 지키고 **대기를 없앤다**.
- **새 방식 — 바로 날리고 날면서 도착점을 다시 잰다**: ① 지연 `--seed-duration-d2`(100ms) 뒤 **곧바로 출발**한다(안정 대기 없음 · 반응은 눌린 곳에서 400ms 안 시작 = `law:도허티 문턱`). ② 비행 중 **매 프레임(`requestAnimationFrame`)** 도착 칸의 `getBoundingClientRect` 를 다시 재고, 진행률 p(0→1 · `--seed-timing-function-enter-expressive` 곡선으로 변환)에 따라 **현재 위치 = 출발점 + (그 프레임의 도착점 − 출발점) × p**(크기도 같은 식)로 `transform` 만 갱신한다. 시트 닫힘 · 줄 접힘 · 스크롤 복원으로 도착점이 움직여도 사본은 항상 움직이는 도착점을 향해 가므로 p=1 에서 **정확히 도착 칸 위**에 앉는다(직선 이동 · 곡선 없음 유지).
- **시간**: 정상 = 지연 100ms + 500ms ≈ **600ms**(25.2 #10 표 값 그대로). 500ms 끝 시점에 도착점이 아직 움직이고 있으면(4프레임 연속 같음이 아님) 사본은 그 자리를 **제자리 정지 없이 계속 도착점을 따라가며**(보간 p=1 고정) 안정되는 즉시 앉는다. **상한: 전체 900ms**(지연 포함) — 넘으면 그 프레임의 도착점에 바로 앉힌다(대기 상한 ≤ 300ms · 이전 1.2초 상한은 폐지). 출발 전 대기가 없으므로 「제자리 정지 vs 살짝 들림」 결정은 필요 없다(사본은 출발 순간부터 움직임).
- **끝 상태(깜박임 금지)**: **도착 칸은 사본이 앉는 순간에만 나타난다.** 도착 칸은 사본이 만들어지는 **같은 프레임**에 `visibility: hidden`(자리는 유지 — 열이 안 움직임)으로 숨기고, 비행 · 레이아웃 재배치(시트 닫힘 · 줄 접힘)가 끝날 때까지 **다시 보이지 않는다**. 사본이 앉은 같은 프레임에 사본 제거 + 도착 칸 `visibility: visible`(열 칸 +1 채움 전환 150ms). tablet 에서 칸이 출발 전에 잠깐 보였다 사라졌다 다시 나타나는 일이 없어야 한다. 도착 칸 상태(채움 · 숫자)는 착지 전에는 바꾸지 않는다.
- **reduced-motion**: 그대로 — 사본 없이 즉시 결과(칸 +1 · 줄 제거 · 도착 칸 바로 보임).
- **통과 조건(measure · mobile 390 · tablet)**: ① 사본 출발이 눌린 시점(요일 선택)에서 **≤ 400ms**(목표 ≈100ms) ② 눌림 → 착지(사본 제거) **≤ 900ms**(정상 ≈600ms) ③ 착지 프레임에서 사본 중심 − 도착 칸 중심 거리 **≤ 1px**(rv-152 유지 · 대기 없이도) ④ 도착 칸의 가시 상태 전환 횟수 **= 1**(숨김 → 보임, 착지 때만 · 깜박임 0) — 프레임별 `visibility`/`opacity` 기록으로 확인 ⑤ reduced 에서 사본 0 · 즉시 결과.

### 25.3 새싹 성장 그림 (`SproutGrowth` · 새 소스 `design/assets/1-claude-2d/motion/motion-sprout-stage{1,2,3}.svg` · 생성 기록 `design/assets/_prompts/2d-motion-sprout.md`)
- **소스 3장**: stage1 = 줄기 + **펼친 떡잎 두 장**(라운드 51 에서 닫힌 봉오리를 바꿈 — 봉오리가 작은 막대로 읽혀 깨진 그림으로 오해될 수 있었음 · `design/assets/_prompts/2d-motion-sprout.md` 「수정」) · stage2 = 줄기 + 잎 2장(시작 화면 · 로고 새싹과 같은 모양) · stage3 = 줄기 + 잎 4장. viewBox 32 · 뿌리 기준점 (16, 28~29). 구현 때 `src/assets/motion/` 으로 복사한다(원본은 design/assets 에 남김 — **stage1 은 새 파일로 다시 복사**). 부위 class: `sp-stem` · `sp-bud`(**stage1 의 떡잎 두 장 각각의 `<g>`(면 + 잎맥 path)에 붙는다 — 같은 class 가 `<g>` 두 개**) · `sp-leaf-a`~`sp-leaf-d`(각각 `<g>` = 면 + 잎맥 path, c · d 는 잎맥 없음).
- **떡잎(stage1) 모양**: 줄기 끝(16, 20.5~21.4)에서 좌우로 한 장씩 벌어진 눈 모양 잎 둘(왼쪽 = 진한 잎 · 오른쪽 = 밝은 잎 · 서로 엇갈린 명도) · 잎마다 잎맥 한 줄. 줄기 위쪽이 비어 있지 않아 stage2 잎이 이어서 자랄 때 같은 자리에서 커진다.
- **색은 SEED 토큰으로 칠한다**(SVG 안 hex 를 코드로 가져오지 않음 · 18.2 새싹과 같은 가족 — **라운드 51 새 값**):

| 부위 | 토큰 | 원본 SVG 값 자리 | 흰(`#ffffff`) 대비 | 크림 `yellow-100`(`#fff7de`) 대비 |
|---|---|---|---|---|
| 줄기(stroke) | `--seed-color-palette-green-800` | `#b5d65a` | 5.73 : 1 | 5.35 : 1 |
| 진한 잎(stage1 왼쪽 떡잎 · a · d) | `--seed-color-palette-green-900` | `#91b63f` | 8.89 : 1 | 8.30 : 1 |
| 밝은 잎(stage1 오른쪽 떡잎 · b · c) | `--seed-color-palette-green-700` | `#b5d65a` | 3.96 : 1 | 3.70 : 1 |
| 잎맥(진한 잎 · 밝은 잎 모두) | `--seed-color-palette-green-200` | `#7a9c33` · `#91b63f` | 잎 면 위: 진한 잎 7.75 : 1 · 밝은 잎 3.46 : 1 | — |

  - 계산: WCAG 상대 휘도 공식 · SEED 라이트 값 green-700 `#079171` · 800 `#00745f` · 900 `#075445` · 200 `#d9f6e9`(`@seed-design/css/all.css`). 이전 값은 라운드 50 측정(`design/04-build/evidence/motion/sprout-stages--measure.json`)에서 **진한 잎 green-600(`#10ab7d`) 2.94 : 1 · 밝은 잎 green-400(`#7ddcb3`) 1.65 : 1** 로 둘 다 3 : 1 미만이었다(밝은 잎이 더 크게 모자람).
  - 진한 잎(green-900) ↔ 밝은 잎(green-700)은 2.24 : 1 로 한눈에 구분된다. 잎맥은 잎 안 장식 선이라 바탕 대비 대상이 아니고, 어느 잎 위에서도 3 : 1 이상(3.46 · 7.75)이라 「밝은 선」 한 토큰으로 통일한다(진한 잎 위 · 밝은 잎 위 같은 토큰).
  - **18.2 시작 화면 새싹도 같은 값으로 맞춘다**: 줄기 green-700 → **800** · 잎 green-600 → **900**(진한) · green-400 → **700**(밝은). 18.2 의 「3 : 1」 규칙은 따로 두지 않았으므로 어긋남 없이 한 가족이 된다. 원본 SVG 의 줄기색(밝은 연두)은 구현에서 green-800 으로 바꿔 18.2 와 맞춘다. 로고 마크 새싹(1.2)은 SVG 안 값 그대로 둔다(별개 · `needsUserConfirm`).
  - 흰 · 크림 면 위 비텍스트 대비 3 : 1 이상은 줄기 · 잎 모두 측정(`measure`)으로 다시 확인한다(밝은 잎이 가장 낮은 3.70 · 크림 위).
- **자라는 순서(단계 누적)**: ① 줄기 그리기(`stroke-dashoffset` 1 → 0 · `pathLength=1`) ② stage1 **떡잎 두 장**(`.sp-bud` 각 `<g>`)이 줄기 끝에서 `scale` 0 → 1 로 **펼쳐진다**(`transform-origin` = 줄기와 만나는 안쪽 끝 · 왼쪽 떡잎 먼저 오른쪽 떡잎 50ms 뒤 · 아래 끝 기준 봉오리 scale 이 아님) ③ stage2 로 갈 때 떡잎이 투명해지며 잎 a · b 가 `transform-origin`(줄기와 만나는 끝)에서 `scale` 0 → 1 · 50ms 간격 ④ stage3 면 잎 c · d 가 같은 방식으로 이어서. 모든 부위는 `transform` · `opacity` · `stroke-dashoffset` 뿐.
- **크기 · 자리**: today 요일 띠 오늘 열 위 `--seed-dimension-x8`(32) · week-plan 요약 카드 마지막 정착 요일 열 칸 더미 위 `--seed-dimension-x8`(칸이 모자라면 `--seed-dimension-x6` · 자리 규칙은 아래 「week-plan 새싹 자리」) · review 링 카드 `--seed-dimension-x12`(48). **40px 이하 작은 그림에 3D 금지(13절)와 충돌하지 않는다** — 2D 이다.
- **week-plan 새싹 자리 (라운드 54 · rv-158 · `law:유사의 법칙` · `law:근접성의 법칙` · `usability:정확성` · `llm-inferred`)**: 라운드 53 의 「마지막 블록 위 → 블록 안 → 그리지 않음」 4단 규칙은 **폐지**한다. 측정(`design/04-build/evidence/motion/r53-sprout-overlap.json`)에서 mobile 360 · 390 은 블록 위 간격 4px · 블록 안은 완료 표시 · 아이콘 배지와 겹쳐 **모두 그리지 않음**이 되었고, 마지막 블록이 화면 아래(y≈1440)라 확정 직후 보이지도 않는다. 보상 순간에 새싹이 안 보이면 #11 의 목적(「차곡」 보상)이 사라지므로 **mobile · tablet 모두 한 자리**로 정한다.
  - **자리**: 화면 위쪽 **주간 요약 카드**(요일별 완료/배치 칸 쌓기 — 월~일 열)에서 **「마지막 정착 요일」 열의 칸 더미 맨 위 칸 바로 위**, **열 가운데**. today #8 새싹(요일 띠 오늘 열 위)과 같은 「요일 열 위에 돋는 새싹」 모티프라 서비스 안에서 한 언어다. 확정 버튼 · 요약 카드는 스크롤 맨 위에서 함께 보이므로 확정 직후 스크롤 없이 보인다.
  - **「마지막 정착 요일」 정의**: #11 차곡 stagger(월 → 일 · 위 → 아래)의 **마지막 블록이 속한 요일**. 데이터 기준으로 구한다 = 이 주에 **놓인 블록이 있어 요약 카드에 칸이 하나 이상 있는 요일 중 가장 늦은 요일**(DOM 이 아니라 주 데이터로 계산 — 화면이 하루만 보여 주는 크기에서도 같은 열). 칸이 하나도 없는 주는 #11 자체가 없다(확정 버튼이 비활성).
  - **기준 위치**: `position: absolute` · `pointer-events: none` · `aria-hidden`. 새싹 아래 끝 = 그 열의 칸 더미 맨 위 칸 윗면에서 `--seed-dimension-x1` 위 · 가로는 열 가운데(`left: 50%` · `translateX(-50%)`) · 열(요일 칸) 가로 경계 밖으로 안 나감(열 폭 ≥ 새싹 폭: mobile 360 의 열 폭 ≈ 41 ≥ 32).
  - **크기 · 축소 단계**: ① `--seed-dimension-x8`(32) — 칸 더미 맨 위 칸 윗면 위 빈 공간이 `x8` + `x1`(36) 이상일 때 ② 모자라면 `--seed-dimension-x6`(24 · 빈 공간 28 이상). ③ **빈 공간 보장(둘 다 모자라는 일이 없게 함)**: 요약 카드의 칸 더미 영역은 **숫자 줄(예: 1/5) 아랫면 ~ 가장 높은 열의 맨 위 칸 윗면 사이 간격이 항상 `calc(var(--seed-dimension-x6) + var(--seed-dimension-x1))`(28px) 이상**이 되게 최소 높이를 둔다. 이미 그 이상 비어 있는 주에서는 아무것도 안 늘어난다(더하는 게 아니라 **최소 간격**). 새싹이 있든 없든 · #11 이 재생 중이든 아니든 카드 높이는 같다(레이아웃 흔들림 0 · today #8 의 새싹 머리 칸 예약과 같은 방식 — 새로 생기는 빈 틈이 읽히는지는 구현 뒤 사용자가 확인한다 · `visual-spec` uncataloged · `needsUserConfirm`). 이 보장 때문에 「숫자 줄 위」 같은 다른 자리는 두지 않는다(요일 글자 · 날짜 · 숫자와 겹치게 되므로 금지).
  - **마지막 안전장치**: 그래도 측정에서 겹침이 나오면(예: 열 폭이 24 미만인 아주 좁은 화면) 새싹을 그리지 않고(끝 상태 = 칸 더미만 · 정보 손실 없음 — 완성은 토스트 · 칸 더미가 이미 전달) 구현자가 사용자에게 보고한다.
  - **겹침 조건**: 새싹 상자와 요약 카드의 **숫자 · 요일 글자 · 날짜 · 「완료/배치」 안내 줄 · 모든 열의 칸 · 카드 테두리 상자의 겹침 0** · 새싹이 앉은 열 밖 · 카드 밖으로 안 나감 · 오늘 열 강조 면(노랑 계열 둥근 상자) 위에 얹혀도 줄기 · 잎 대비 3 : 1 이상(`measure` — 모자라면 25.3 색 표 값은 그대로 두고 구현자가 보고).
  - **타이밍 · 성장 연출**: #11 기존 값 그대로 — 마지막 블록이 앉은 뒤(stagger 끝) 줄기 → 잎 순서의 stage2 **375ms · enter-expressive · 한 번**(25.3 자라는 순서 그대로). 마지막 블록이 화면 밖에 있어도 새싹은 stagger 끝 시각에 맞춰 돋는다.
  - **끝 상태 · reduced**: 새싹 stage2 **정지 그림**(다른 편집을 하거나 화면을 떠나면 사라지고 다시 열면 없음 · 이미 확정된 주를 다시 열면 없음). reduced · `?state=` 는 연출 없이 바로 stage2 정지(`?state=` 로 열린 `plan-confirmed-toast` 같은 확정 직후 상태의 캡처는 stage2 가 보인다 · 25.1 ① 끝 상태 규칙).
  - **tablet 도 같은 자리(결정 · 일관성)**: tablet 은 라운드 53 의 ① 「블록 위」로 통과했지만 이번에 **같은 요약 줄 자리로 옮긴다.** 근거: ① 규칙 하나 · 코드 경로 하나(크기별 분기 · 데이터에 따라 위 블록과 겹쳐 mobile 처럼 깨지는 위험을 없앰 — tablet 도 위 블록과 4px 만 비는 주가 있을 수 있음) ② tablet 에서도 보상 순간 확정 버튼(왼쪽 트레이)과 요약 줄이 같은 화면에 보이는데 마지막 블록은 오후 시간대로 화면 아래일 수 있음 ③ `law:유사의 법칙` 한 화면 · 한 언어(today #8 과 같은 모티프). tablet 의 요일 열 폭은 ≈ 68 로 32 가 여유 있게 들어간다.
  - **통과 조건(measure · mobile 360 · 390 · tablet)**: ① 새싹이 앉은 열 = 칸 더미가 있는 가장 늦은 요일 열 ② 새싹 상자 가운데 x − 열 가운데 x **≤ 1px** · 새싹 아랫면 − 맨 위 칸 윗면 = `x1`(4px) ± 1 ③ 위 「겹침 조건」 겹침 0 ④ 새싹 크기 24 또는 32 ⑤ 새싹 유무로 요약 카드 · 블록 위치 차이 0 · 숫자 줄 ~ 최고 더미 간격 ≥ 28px ⑥ 확정 직후 스크롤 위치 맨 위에서 새싹이 뷰포트 안에 보임.

- **review 링 카드 새싹 자리 (라운드 52 · rv-154)**: 새싹은 **카드 오른쪽 위 모서리에 `position: absolute`** 로 얹는다 — `top: var(--seed-dimension-x3)` · `right: var(--seed-dimension-x3)` · 크기 `--seed-dimension-x12`(48) · `pointer-events: none` · `aria-hidden`. 카드의 글자 칸(링 · 숫자 · 「예정 n개 중 n개 완료」 줄)은 **새싹이 없을 때와 같은 폭 · 같은 배치**를 유지한다(새싹이 flex 칸을 만들지 않음 · 카드 높이 · 안쪽 여백도 안 바뀜). **조건**: ① mobile 390 · tablet 모두 「예정 n개 중 n개 완료」가 **한 줄**(measure: 줄 수 1 · 새싹 없는 상태와 글자 칸 폭 차이 0) ② 새싹 상자와 글자 · 링 상자가 **겹치지 않음**(measure 겹침 0). 겹치면 크기를 `--seed-dimension-x8`(32)로 줄이고, 그래도 겹치면 글자 칸 쪽을 건드리지 말고 구현자가 사용자에게 보고한다. 굵은 선 · 그림자 없음(1.1 · 9절) · 7절 달성률 가족의 숫자 · 링 규칙은 그대로이고 새싹은 카드의 장식 한 점이다.
- **review `week-planned` 에서는 2D 새싹을 그리지 않는다 (라운드 52 · rv-155)**: 이 상태는 13절 3D `hero-sprout`(「계획을 마쳤다」)이 있어 한 화면에 뜻이 다른 새싹이 둘이 된다. 「소재 하나 = 뜻 하나」(13절) · `law:유사의 법칙` — 2D 새싹 = 지난 주 달성 수준 · 3D 새싹 = 계획 완료라 한 화면에 함께 두지 않는다. 더 나은 해법을 검토했으나(3D 를 바꾸면 13절 상태 그림 전체가 흔들림 · 2D 를 줄이면 여전히 같은 모양이 둘) 2D 를 빼는 쪽이 변경이 가장 작고 3D 가 화면당 한 점이라는 13절을 지킨다. 달성 단계 정보는 링 · 숫자가 그대로 준다(정보 손실 없음). 이 상태에서 #13 의 단계 ③(새싹)은 건너뛰고 ①②만 재생, 링 카드 오른쪽 위 자리는 비워 둔다(자리 예약 없음 — 절대 위치라 레이아웃에 영향 없음). 그 밖의 review 상태는 25.2 #13 단계 기준대로 2D 새싹을 그린다.
- **today all-done 새싹 색 판단 (rv-157 · `llm-inferred`)**: **유지한다.** 새싹 초록(green-700~900)과 「영어 회화」 목표 칸 초록이 같은 색 계열이긴 하나 ① 새싹은 줄기 + 잎 **모양**이고 목표 칸은 정사각 칸이라 모양으로 구분된다 ② 자리가 다르다(요일 띠 오늘 열 위 머리 칸 vs 목표별 패널) ③ 칸은 칸 쌓기 색 규칙(목표 -700 채움)이라 새싹과 이웃하지 않는다 ④ 색을 바꾸면 18.2 시작 화면 · 로고와의 한 가족이 깨지고 3 : 1(밝은 잎 3.70)을 다시 맞춰야 한다. 구현자 확인: 정지 캡처에서 새싹이 목표 칸으로 읽히지 않는지만 본다(읽히면 사용자 보고).
- **today 새싹 자리(#8)**: 요일 띠 `WeekStrip` 의 칸 쌓기 영역 위에 **새싹 머리 칸 `--seed-dimension-x8`**(모든 열 같은 높이 · 오늘 열만 그림이 들어감 — 18.2 `.sw-week` 의 새싹 머리 칸과 같은 방식)을 **today 화면의 tablet(640 이상)에서만 항상 예약**한다 — phone 은 예약하지 않고 새싹이 달성률 링 카드에 돋는다(수정 라운드 57 · 26.2)(열 정렬 유지 · 연출이 켜져도 레이아웃이 안 움직임). 새로 생기는 빈 틈 32px 이 읽히는지는 구현 뒤 사용자가 확인한다(`visual-spec` uncataloged · `needsUserConfirm`).
- **정지 그림 = 끝 상태**: 기본 CSS 가 최종 단계를 그리고, 연출은 `data-play="true"` 일 때만 `animation`(18.2 `sw` 와 같은 구조). reduced · `?state=` · 재열기는 모두 정지 그림.

### 25.4 구현 메모 (prototype-builder)
- **새 Custom 5개**(custom-registry 등록): `MotionPage`(화면 전환 래퍼 · #1 #2 #3 #12 · 이동 종류 `tab` · `push` · `back` · `swap` 은 `src/lib/motion.ts` 의 `navIntent`) · `SproutGrowth`(#8 #11 #13) · `FlipFly`(#10 FLIP 사본 도우미 `useFlip`) · `RowCollapse`(#5) · 그리고 기존 Custom 에 모션 상태 추가: `BrandActionButton`(`status="success"` #14) · `AchievementMeter`(`+1` #7 · 숫자 · 링 #13) · `StateArt`(#15) · `StepProgress`(#4 진행 칸) · `PlanBlock`(#9 들림 · #11 정착) · `WeekStrip`(#8 새싹 머리 칸 · 오늘 열) · `WeekBars`(#13 열 차례). 자주 쓰는 `keyframes` 는 `src/styles/motion.css` 한 곳(토큰만).
- **View Transitions API(#2)**: `document.startViewTransition` 이 있으면(Chromium · Safari 18 이상) 화면 교체를 감싸고 `::view-transition-old(root)` · `new(root)` 에 위 표의 이동을 건다(방향은 `html[data-nav="push|back"]` 로). 없으면(Firefox 등) **대체**: 새 화면 래퍼(`MotionPage`)에 CSS `animation`(들어가기 `translateX(100%) → 0`) 한 가지만 걸고 이전 화면은 즉시 제거. 두 경로 모두 reduced 면 건너뜀. `popstate`(제스처 뒤로)는 재생 안 함 · 앱 안 [이전](`goBack`)만 `back` 재생.
- **로딩 150ms 규칙(#3)**: Skeleton 은 150ms(`--seed-duration-d3`) 이상 걸릴 때만 보인다(`setTimeout` 로 지연 표시). msw 응답이 즉시여도 `?state=loading` 은 계속 Skeleton 이다(정지 캡처).
- **시트 · 토스트 모션 = SEED 기본 따름(라운드 50 실측 · 라운드 51 결정)**: `src/lib/sheet.tsx` 는 SEED `ResponsiveDialog`(mobile = `BottomSheet` · tablet = `ContentDialog`), `src/lib/toast.tsx` 는 SEED `Snackbar` 이고 `src/styles/app.css` 에 시트 · 토스트 키프레임이 없다. 실측(`design/04-build/evidence/motion/sheet-toast-actual--raw.json`)은 mobile 열림 300ms · 닫힘 200ms · tablet 열림 200ms(scale 1.3 → 1 · 뒷막 100ms · 이동 없음) · 닫힘 100ms · 토스트 등장 150ms(scale .8 → 1) · 퇴장 100ms 로 설치된 SEED recipe 값과 같다. **10절 표를 이 값으로 고쳤으므로 구현은 할 일이 없다**(덮어쓰지 않는다).
- **숫자 글꼴 `.num`(라운드 51 정리)**: 이 문서가 한때 가리킨 `--op-font-numeric` 변수는 프로젝트에 없다. 실제 구현은 `src/styles/fonts.css` 의 `.num` 클래스(Nunito Variable → Pretendard 대체 · `font-variant-numeric: tabular-nums` 포함)이고, 규칙 문서 · 레지스트리 · visual-spec 의 옛 변수 이름은 모두 `.num` 으로 바꿨다. #7 `+1` 글자는 `--seed-font-size-t4` bold `--seed-color-palette-carrot-1000` + `.num` 클래스(새 CSS 변수를 만들지 않는다).
- **#7 `+1` 문구**: 숫자 기호라 문구 키는 필요 없다. 코드에 `"+1"` 를 직접 쓰면 `lint-code-copy` 가 걸릴 수 있으니 `Intl.NumberFormat("ko-KR", { signDisplay: "always" }).format(1)` 같은 서식 함수로 만든다(문구 예외 파일은 쓰지 않는다).
- **#11 상한 계산**: 블록 N 개 · 정착 250ms · 새싹 375ms · 상한 1200ms → 간격 = `min(50, (1200 − 375 − 250) / max(N − 1, 1))`(ms 값은 구현에서 SEED duration 토큰의 배수로 환산 · 직접 ms 금지 규칙은 `calc(var(--seed-duration-d1) * k)` 의 k 를 계산해 CSS 변수로 넘김).
- **재생 한 번 · 기억**: #8 은 `sessionStorage`(날짜 키) · #13 은 화면 열림마다 · #11 은 확정 순간마다 · #15 는 상태가 바뀌어 새로 나타날 때. 주소 직접 열기 · `?state=` 는 25.1 ① 로 모두 끝 상태.
- **측정(`measure`)**: ① 연출이 끝난 뒤 정지 캡처가 기본 CSS 와 같음 ② 새싹 3단계 크기 · 대비 · 겹침 없음(오늘 열 · 요약 카드 마지막 정착 요일 열 · 링 카드) ③ 레이아웃 이동(CLS) 0 — 연출 전후 요소 위치 차이 없음(#5 를 뺀 14개) ④ reduced-motion 에서 15개 모두 연출 없음 ⑤ 시트 · 토스트 실제 지속 시간.

## 26. QA 개선 묶음 (수정 라운드 57 · 사용자 요청 QA 2026-12-27 · `design/05-review/qa/2026-12-27/수정-계획.md`)
기존 톤(종이 상자 · 칸 쌓기 · 굵은 선은 주 카드 1 + 주 버튼 1 · 그림자 없음) 안에서 고친다. **새 Custom · 새 색 · 새 그림 소재 없음.** 값은 SEED 토큰(`x{n}` = `--seed-dimension-x{n}`, 조합은 `calc`). 문구 키 · 문장은 ux-writer 몫이고 아래 「」 안은 뜻이다. 앞 절과 다르면 이 절이 이긴다.

### 26.1 주간 격자 — 위아래 쌓기 · 빈 시간 접힘 · 현재 시각선 (B-01 · B-11 · A-20 · `usability:가시성` · `law:피츠의 법칙` · `ui-detail:M`)
- **쌓기**: 겹쳐 놓기(rv-49 `data-stack` 비스듬 쌓기)는 **폐지**한다. +n 접기 · 옆으로 열 나누기 없음. (요일, 줄)마다 칸 상자 하나(`display: flex; flex-direction: column; gap: x1; padding-block: x0_5`)에 그 칸의 블록을 시간순 · 같으면 놓인 순으로 넣는다. 블록 좌우 여백 `x0_5`, `transform` 오프셋 없음(끌기 중에만).
- **줄 높이**: `grid-template-rows` 를 고정값에서 `minmax(행 최소, auto)` 로. n = 그 줄에서 가장 많은 요일의 블록 수.

| 크기 | 행 최소 | 블록 높이 (n ≥ 2) | 줄 높이 식 | 1 · 2 · 3개 |
|---|---|---|---|---|
| phone 하루 1열 | `x14`(56) | `x12`(48) | `max(x14, n × x12 + (n − 1) × x1 + x1)` | 56 · 104 · 156 |
| tablet 주 | `calc(x1 * 15)`(60) | `x14`(56) | `max(calc(x1 * 15), n × x14 + (n − 1) × x1 + x1)` | 60 · 120 · 180 |

  블록이 하나뿐인 칸은 지금처럼 칸을 채운다. 블록 터치 높이는 어느 경우도 44 이상. 블록 안 제목 2줄 · 상태 · 아이콘 규칙은 그대로. 줄 라벨은 줄 위쪽에 붙는다. 오늘 열 면 · 끌기 열 면은 전 줄에 걸쳐 늘어난다.
- **시간 미정 줄**: 같은 식. 블록이 하나도 없는 주의 phone 만 `calc(x1 * 11)`(44). sticky(flows)는 줄의 블록이 2개 이하일 때만 — 3개 이상이면 화면을 가리므로 **sticky 를 풀고** 흐름에 둔다.
- **빈 시간 접힘 (phone 하루 보기만)**: 07~22 중 블록 없는 시간 줄이 **2줄 이상 이어지면** 한 줄로 접는다. 한 줄만 비면 그대로. 시간 미정 줄은 접지 않는다. **오늘의 현재 시각이 든 줄은 접지 않는다**(그 위 · 아래 구간은 따로 판정).
  - testid `empty-hours-row`(flows). 모양: 라벨 열 + 요일 열 전폭의 `button` · 높이 `calc(x1 * 11)`(44) · 안쪽 위아래 `x0_5` 띠 · 면 `--seed-color-palette-yellow-100` · 선 없음 · 모서리 `--seed-radius-r2` · 글자 `--seed-font-size-t3` medium `--seed-color-fg-neutral-muted` 「오전 8시 ~ 오후 6시 비어 있음」(끝 = 다음 블록 시각, 뒤에 없으면 오후 11시) · 오른쪽 `GlyphIcon` `next` 16 을 90° 회전(아래). `aria-expanded`.
  - 펼침: 그 구간의 시간 줄이 나타나고 같은 버튼이 구간 맨 위에 「접기」(화살표 위)로 남는다. 모션은 25.2 #5 값(`RowCollapse` · 펼침 `--seed-duration-d5` enter / 접힘 `d4` exit). 날짜를 바꾸면 모두 접힘. 저장하지 않는다. 블록이 새로 놓인 시간은 자연히 보인다.
- **현재 시각선**: 오늘 열에만(phone 은 오늘을 볼 때 · tablet 은 오늘 열). 그 시간 줄 안에서 `분 / 60` 비율 자리 · 선 두께 `x0_5` `--seed-color-palette-carrot-1000` · 왼쪽 끝에 지름 `x2` 점(같은 색). 블록 **아래** 층(제목을 가리지 않음 · 오늘 열 면 위). 07시 전 · 23시 이후에는 그리지 않는다. 분 단위 갱신, 모션 없음 · `aria-hidden`. flows 의 첫 스크롤(현재 시각선이 가운데쯤)은 tablet 격자가 자체 스크롤을 가질 때만 — phone 은 접힘으로 이미 올라오므로 페이지를 자동으로 밀지 않는다.
- **끌어 놓기 (tablet · B-04)**: 놓을 자리가 (요일 × 줄) 칸이 된다. 손이 올라간 요일 열 `--seed-color-palette-yellow-200`, 그 안의 해당 칸 `--seed-color-palette-yellow-300`(선 없음 · 25.2 #9), 그 줄의 라벨 bold carrot-1000. 시간 미정 줄에 놓으면 시간을 비운다. 분은 버리고 정시 줄 기준. 토스트가 요일 + 시간을 말한다.

### 26.2 today — 빈 날 카드 · 메달 카드 · phone 새싹 (A-14 · A-15 · A-18 · A-19 · A-21 · D-01 · `usability:일관성` · `law:제이콥의 법칙`)
- **틀은 늘 같다**: 날짜 제목 · [오늘] · 요일 띠 · 놓친 일 · 목표별은 빈 날 · 쉬는 날 · 시작 전에도 보인다. 할 일 0개면 달성률 링 카드를 그리지 않는다. 빈 날에 놓친 일이 있으면 「오늘 할 일」 제목 · 빈 카드보다 놓친 일 묶음을 먼저 둔다(A-14). 묶음이 바로 이어지므로 요약 행(`MissedSummaryRow`)은 그리지 않는다. 화면 전체 빈 상태(`td-state`)는 쓰지 않는다.
- **빈 날 카드**: 「오늘 할 일」 제목 바로 아래(안내 줄 「눌러서 체크」는 숨김) · `SurfacePanel` surface(면 `--seed-color-palette-gray-00` · 1px `--seed-color-palette-yellow-300` · `--seed-radius-r3` · **굵은 선 없음**) · 안쪽 `x5` · 가운데 정렬 · 간격 `x3`.

| 경우 | 그림 (`calc(x1 * 24)` = 96) | 글 | 버튼 |
|---|---|---|---|
| 오늘 비었음 | `hero-empty-box` | 한 줄 `--seed-font-size-t5` bold | `BrandActionButton` large 전폭 「주간 계획 열기」(위 간격 `x1` 더) |
| 시작 전(오늘을 보고 있고 오늘 0개) | `hero-sun-cloud` | 제목 t5 bold + 한 줄 `t3` muted(첫 날 · 개수) | 같음 |
| 지난 날 · 앞날 비었음 (A-21) | `hero-empty-box` | 한 줄 `t4` `--seed-color-fg-neutral-muted` 「이 날은 놓은 일이 없었어요 / 없어요」 · 체크 안내 줄 없음 | 없음 |

  빈 카드가 그림을 가지므로 머리의 3D 새싹은 숨긴다(3D 는 화면당 1점). tablet 은 왼쪽 열 같은 자리.
- **메달 카드(모두 완료)**: 순서 = 달성률 카드 → **할 일 목록 → 놓친 일(있을 때) → 메달 카드(간격 `x6`)** → 이번 주 → 목표별 (모두 완료는 남은 놓친 일 0개가 조건이라, 놓친 일 자리에는 접히는 중인 줄만 있을 수 있다). tablet 은 왼쪽 열 목록 아래. `SurfacePanel` surface · 안쪽 `x5` · 메달 3D `calc(x1 * 24)` · 제목 t6 bold · 설명 t4 muted · `BrandActionButton` large. 마지막 체크 때는 체크 모션이 끝난 뒤(지연 `calc(var(--seed-duration-d6) + var(--seed-duration-d2))` = 400ms) `RowCollapse` 로 `--seed-duration-d5` enter 펼침 + 불투명. 처음 불러온 완료 상태 · reduced-motion 은 즉시. 체크 해제하면 `d4` exit 로 접힘. 누른 줄은 화면에서 움직이지 않는다.
- **phone 새싹**: 달성률 링 카드 오른쪽 위 모서리에 `SproutGrowth` `x12`(48) · `position: absolute; top: x3; right: x3` · `aria-hidden` — review 링 카드와 같은 자리 · 같은 조건(글자 줄과 겹침 0 · 겹치면 `x8`). 성장 연출 · 지연 · 재생 1회 규칙은 25.2 #8 그대로. **phone 요일 띠에는 새싹도, 새싹 머리 칸 `x8` 예약도 없다.** tablet 은 지금 그대로.
- **지난주 놓친 일 (D-01)**: 놓친 일 줄의 날짜는 「12월 13일 일요일」 꼴 그대로. 모양 추가 없음.
- **저장 실패 (A-16)**: 실패한 그 줄의 체크만 되돌린다(화면 모양 변화 없음).

### 26.3 온보딩 — 요일 · 분야 · 요약 (A-01~A-12)
- **5/6 요일**: 지난 요일 칸 모양은 22.2 표(점선 · 활성). **기간 밖 요일(A-11 · 기간 7일 미만)** 은 점선과 다른 모양이어야 한다: 면 `--seed-color-bg-disabled` · 선 없음 · 글자 `--seed-color-fg-disabled` · `disabled` · 점선 안내 아래에 이유 한 줄(t3 muted).
- **[다음] (A-04)**: 비활성으로 만들지 않는다(보통 주 버튼 모양). 빈 줄이 있으면 버튼 위 이유 줄(26.7 고정 자리)에 「요일을 안 고른 체크리스트가 n개 있어요」, 누르면 첫 빈 줄을 화면 가운데로 스크롤 · 첫 칸에 초점 · 그 요일 줄만 25.2 #6 흔들림 1회.
- **분야 미선택 줄**: 24.3 ③(점선 원 + 「분야 고르기」 + 오른쪽 「고르기 ›」).
- **요약의 세부목표 묶음 (A-12)**: 요약 면의 마지막 행은 라벨 · 값 두 열이 아니라 전폭. 위에 라벨 「세부목표 · 할 일」(t3 medium muted) → `x3` → 묶음들(**묶음 사이 `x5`**). 묶음 = 세부목표 이름(`--seed-font-size-t5` bold `--seed-color-fg-neutral`) → `x2` → 그 체크리스트들(왼쪽 `x3` 들여쓰기 · 세로 색 줄 · 구분선 없음 · 항목 사이 `x3`): 이름 `t5` medium → `x1_5` → `DayTag` 줄. 할 일이 없는 세부목표는 이름만.
- **제목 줄과 새싹**: `align-items: start` · 제목의 위쪽 y 와 글자 크기 · 높이가 앞 단계 제목과 같다(새싹 80 은 오른쪽에 아래로 자람 · 제목을 밀어 내리지 않는다).
- **직접 추가(A-06)**: 글이 남은 채 주 버튼을 누르면 항목이 추가되어 보인 뒤(25.2 #5) 다음 단계. 새 시각 요소 없음.
- **약관 열린 시작(A-13)**: 기존 약관 시트 그대로. 소개 페이지 버튼 색은 `KakaoLoginButton` 값.

### 26.4 주간 계획 — 편집 시트 · 시간 휠 · 칩 · 트레이 (B-02~B-05 · B-07~B-10 · B-14~B-16 · `ui-detail:H` · `usability:행동유도성`)
testid(flows): `edit-time-field` · `edit-next-week-button` · `edit-done-button` · `edit-undone-button`.

**편집 시트 공통 머리**: 제목 = 할 일 이름(t7 bold · 2줄까지) → `x2` → 정보 한 줄 = 목표 배지(`GlyphIcon` 24 badge) + 목표 이름 + 「·」 + 시간(없으면 「시간 미정」) `t3` muted. 본문 묶음 사이 `x5`.

| 모양 | 본문 | 발(고정) |
|---|---|---|
| 보통 | ① 「다른 요일로 옮기기」 라벨 t4 bold + 요일 칩(누르면 바로 옮김 · 지금과 같음) ② 「시간 정하기」 `TimeField`(놓기 시트와 같은 부품 · 값 = 지금 시간) ③ 값이 지금 시간과 다를 때만 그 아래 `BrandActionButton` medium 「이 시간으로 바꾸기」(`RowCollapse` 로 나타남). 시간을 고친 채 요일 칩을 누르면 새 시간까지 함께 옮긴다 | 안내 한 줄(t3 muted) → `x2` → [배치 취소] `ActionButton` `neutralWeak` `large` 전폭 |
| 놓침 (이번 주) | 정보 줄 끝에 「놓친 일」 표(높이 `x6` · 면 `--seed-color-palette-yellow-200` · `--seed-radius-r1` · 글자 t3 bold `--seed-color-fg-neutral` · 선 없음) → 「어느 날로 옮길까요?」 + 요일 칩 | 2열(`gap x3`): [다음 주로 넘기기] · [했어요] 둘 다 `neutralWeak` `large`. 다음 주 전에 목표가 끝나면 왼쪽 비활성 + 이유 줄. [배치 취소] 없음 |
| 놓침 (지난주 이전) | 정보 줄 + 「놓친 일」 표 | [했어요] `BrandActionButton` large 전폭 하나 |
| 완료 (B-14) | 정보 줄 → `x4` → 체크 표시(11.1 CSS 체크 · carrot-1000) + 「완료한 일이에요」 t5 medium. 요일 칩 · 시간 · 비활성 버튼 없음 | [완료 취소] `neutralWeak` `large` 전폭 |

- tablet `PlaceSheetPanel` 은 같은 순서를 트레이 칸에 세로로(버튼은 2열 대신 위아래 · 간격 `x2` · 높이 44 이상).
- **좁은 칸 시간 휠 (B-07)**: `PlaceSheetPanel` 안에서만 — 패널 좌우 안쪽 `x2` · 휠 3열 균등(`minmax(0, 1fr)`) · 열 사이 0 · 항목 좌우 안쪽 `x0_5` · 휠 글자 `--seed-font-size-t6`(SEED 기본 t10-static 덮어씀) · 선택 띠 SEED 기본. 통과 조건: 「오전 · 오후」와 분 두 자리가 잘리지 않고 패널 `scrollWidth ≤ clientWidth`.
- **시간 미정 (B-05)**: 시간을 고르지 않으면 값 자리는 「시간 미정」 그대로 저장. 휠을 펼치기 전에는 자동 시간을 보이지 않는다.
- **칩 아래 개수 (B-10 · 놓기 · 옮기기 · 놓침 시트 공통)**: 요일 칸마다 `[칩]` → `x1` → 아래 자리(높이 `calc(var(--seed-line-height-t1) * 3)` 로 늘 예약 · 가운데 정렬): 첫 줄 「n개」 `--seed-font-size-t2` `--seed-color-fg-neutral-muted` `.num`(0개면 비움) · 같은 할 일이 그날 있으면 그 아래 「이미 있어요」 `--seed-font-size-t1` bold `--seed-color-fg-neutral`(`word-break: keep-all` · 좁으면 두 줄). 칩은 그대로 누를 수 있다. 칩의 `aria-describedby` 로 읽힌다. tablet 열 머리를 고를 때는 기존 n/m 아래 「이미 있어요」 한 줄(t1 bold).
- **목표 기간 밖 (B-02)**: 칩 · tablet 열 머리를 지난 날과 같은 비활성 모양으로 + 이유 한 줄 「목표가 n월 n일에 끝나요」(t3 muted · 칩 아래 자리 다음).
- **트레이 (B-16)**: 돌아온 · 넘어온 카드의 둘째 줄은 「n번 놓을 수 있어요」(모양 그대로).
- **계획 확인 줄 (B-09 · B-15)**: [계획 확인] 버튼과 「요일 지정 n개」 줄은 자동 배치만 있는 주에만. 직접 놓은 것이 있거나 확인 뒤에는 **버튼 대신 한 줄**: 높이 `calc(x1 * 11)`(44) · 가운데 · 16 체크(11.1 · carrot-1000) + `x2` + 「이번 주 계획을 확인했어요」 t4 medium `--seed-color-fg-neutral-muted` · 면 · 선 없음. 새싹 연출(#11)은 그대로. 먼 주는 주 이름으로 부른다.
- **토스트 (B-08 · B-13)**: 시트가 열리면 떠 있는 토스트를 닫는다. 되돌리기 실패 = 저장 실패 토스트와 같은 모양 + [다시 시도].
- **보던 주 (B-06)**: 이번 주가 아니면 [이번 주] 칩(20절의 [오늘] 자리 · `neutralWeak` `xsmall`).

### 26.5 놓기 모션 (B-12 · 25.2 #10 `FlipFly` 확장 · `usability:피드백` · `law:도허티 문턱`)
- 트리거: [놓기] 저장 요청을 보낸 직후(낙관 갱신). 출발 = 트레이 카드의 목표 배지 자리(시트 열기 전에 잰다) · 도착 = 요일 띠(요약 칸 더미)의 그 날짜 새 칸. 사본 = 목표색 배치 칸 하나.
- 타이밍: 시트 닫힘 시작과 함께 · 지연 `--seed-duration-d2`(100ms) · 이동 `calc(var(--seed-duration-d5) * 2)`(500ms) · `--seed-timing-function-enter-expressive` · `transform` 만. **여러 요일**: 날짜 순으로 `--seed-duration-d1`(50ms)씩 늦게 출발(7개여도 마지막 착지 ≤ 900ms).
- 착지: 도착 칸은 그때 나타난다. 6개 넘어 「+n」으로 접힌 요일은 숫자가 1 → 1.2 → 1(`--seed-duration-d4` · easing). 격자 블록의 settle(10절)은 그대로.
- 도착 칸이 화면 밖이면 사본을 만들지 않는다(오른쪽으로 빠지는 next-week 연출을 쓰지 않는다). reduced-motion · `?state=` 는 연출 없음. 입력을 막지 않는다.

### 26.6 월간 · 돌아보기 (B-21~B-23 · B-30~B-32)
- **tablet 월간 줄 높이**: 달력 면이 머리 아래 남는 높이를 채운다. 줄 = `minmax(calc(x1 * 20), 1fr)` · 상한 `calc(x1 * 28)`(80~112) · 칸 점 **5개까지** + 「+n」(phone 은 3개 그대로) · 점 `x3` · 간격 `x1`. 오른쪽 날짜 요약은 달력과 같은 높이(`align-items: stretch`) · 목록만 안에서 스크롤 · 버튼 줄은 바닥. 화면이 낮으면 최소 높이를 지키고 페이지가 스크롤.
- **날짜 요약 시간 (B-22)**: 줄 오른쪽 `t3` muted `.num` 「오후 9:00」(없으면 빈칸) · 시간순.
- **범례 (B-23)**: 6절 — 「완료 · 배치 · 놓침」 낱말 + 그 화면 모양 견본.
- **돌아보기 놓친 일 (B-30)**: phone = 목표별 아래 · tablet = 왼쪽 열 요일별 아래. 위 간격 `x10`(섹션) · 제목 「놓친 일 n개」(섹션 제목 모양) → `x3` → 줄(사이 `x2`): 면 `--seed-color-palette-gray-00` · 1px `--seed-color-palette-yellow-300` · `--seed-radius-r3` · 높이 `x14` 이상 · 안쪽 `x3 x4` · 목표 배지 `GlyphIcon` 24 badge + `x3` + [이름 `t4` medium(2줄까지) / 날짜 `t3` muted] + 오른쪽 시간 `t3` muted `.num`. 점선 · 체크 · 화살표 없음(보기 전용 — 조작처럼 안 보이게). **5개까지** + [더 보기] `ActionButton` `ghost` `small`(44 · 가운데) → 나머지를 `RowCollapse` 로 펼침. 0개면 영역째 없음.
- **요일별 (B-31)**: 제목 「요일별 완료」. 놓침 칸이 있는 주에만 제목 줄 오른쪽에 빗금 견본 `x3` + 「놓침」 `t2` muted.
- **주 고르기 창 (B-32)**: tablet 다이얼로그 `height: auto; max-height: 85dvh` — 내용이 넘칠 때만 본문 스크롤.

### 26.7 폼 시트 · 이름 칸 · 초안 (C-02 · C-06 · C-10~C-12 · C-15 · C-25 · rv-16)
- **내용 높이**: phone 폼 시트의 `min-height: 76dvh` **삭제**. `max-height: 94dvh` 유지 · 머리 / 본문(스크롤) / 발(버튼) 세 칸. 오류 상자는 본문 맨 끝(위 간격 `x4`)에 넣고 나타나면 보이는 곳으로 스크롤 — 입력칸 · 버튼과 겹치지 않는다. `sheet-tall`(달력 등)은 그대로.
- **이유 줄 고정 자리 (C-11)**: 주 버튼 위에 높이 `--seed-line-height-t3` 한 줄을 **늘 예약**(비어 있어도) · 글자만 바꾼다(t3 muted · 가운데). FormSheet · 탈퇴 · 기간 달력 · 온보딩 발에 같이. 두 줄이 될 문장을 쓰지 않는다. 버튼은 켜지기 전후 같은 y.
- **글자 수 (C-06)**: 모든 이름 칸 최대 60자(SEED `TextField.Root maxGraphemeCount={60}`). 50자부터 **라벨 줄 오른쪽 끝**(라벨 없는 직접 추가 칸은 칸 안 suffix)에 「n/60」 `--seed-font-size-t2` muted `.num`, 60이면 bold `--seed-color-fg-neutral`. 라벨 줄 안이라 높이가 변하지 않는다. 빨강 없음.
- **초안 안내 (C-15)**: 되살린 초안이 저장 값과 다를 때 폼 첫 칸 위(아래 간격 `x4`)에 한 줄: SEED `InlineBanner`(중립 톤 · 면 `--seed-color-palette-yellow-200` · `--seed-radius-r3`) 「저장하지 않은 내용이에요」 + 오른쪽 [원래대로] 글자 버튼(누르는 높이 44). 누르면 저장 값으로 바꾸고 줄은 `RowCollapse` 로 접힘.
- **기간 달력 (C-02 · C-12)**: 범위 밖 날은 SEED `DatePicker` 비활성 모양 + 달력 아래 이유 한 줄(t3 muted 「목표 기간 안에서 고를 수 있어요」). 주요목표를 줄여 하위 기간이 함께 줄면 저장 버튼 위 이유 줄 자리 **위에** 같은 모양의 안내 한 줄.

### 26.8 설정 (C-16 · `law:근접의 법칙` · `law:폰 레스토르프 효과`)
계정 카드 → `x6` → **설정**(주 시작 요일) → `x6` → **약관 · 소개**(이용약관 · 개인정보 · 차곡 소개) → `x6` → **계정**(로그아웃) → `x6` → [회원 탈퇴]. 묶음 안 줄 사이 `x2` · 묶음 제목 글자 없음. 회원 탈퇴는 카드가 아닌 SEED `ActionButton` `ghost` `small` · 글자 `--seed-font-size-t3` `--seed-color-fg-neutral-muted`(빨강 없음 — 위험 색은 탈퇴 화면의 실행 버튼) · 면 · 선 · 화살표 없음 · 누르는 높이 `calc(x1 * 11)`(44) · 글자 시작선 = 위 줄 글자 시작선. tablet 같은 순서. 전환 주 안내(C-24)는 주간 계획 기간 줄 아래 `t3` muted 가운데 한 줄.

### 26.9 삭제 확인 · 지난 목표 (C-04 · C-05 · C-07 · C-08 · C-21 · C-23 · D-02)
- **삭제 확인 시트**: 제목 → `x3` → **목표 줄**(목표 배지 `GlyphIcon` 24 badge + `x2` + 이름 `--seed-font-size-t5` bold `--seed-color-palette-carrot-1000` · 2줄까지 말줄임) → `x2` → 설명 → 버튼. 지난 목표도 같음.
- **처리 중 (C-05)**: [삭제] `ActionButton` `loading` · [취소] `disabled`. 로그아웃 확인도 같음.
- **지운 뒤**: 카드가 `RowCollapse` `--seed-duration-d4` exit 로 접히고 토스트. tablet 은 다음 카드 선택.
- **메뉴 [삭제]**: 라벨 · 아이콘 `--seed-color-fg-critical`.
- **지운 목표 주소 (C-23)**: 오류 화면 틀에 2D 배지(`glyph:goal` 64) + 「지운 목표예요」 + [목록으로] `BrandActionButton`.
- **지난 목표 링 (D-02)**: 진행 중 카드와 같은 `AchievementMeter` compact 짜임 — 링 **안에 숫자** · 링 아래 `ring-cap`(`--seed-font-size-t1` muted) 「최종 달성률」(진행 중의 「이번 주」 자리). 카드 글 열의 「최종 달성률 n%」 줄은 없앤다(글 열 = 이름 · 종료).

### 26.10 진행 중 · 지난 목표 전환 (C-14 · `usability:일관성` · `law:제이콥의 법칙`)
- 두 목록 모두 머리 바로 아래 **첫 요소 = 전환 `SegmentedControl`**(같은 x · y · 폭). [주요목표 추가]는 그 **아래**(간격 `x3`)에 진행 중에만. tablet 2단은 왼쪽 열에서 같은 순서.
- 모션: 화면 밀기(25.2 #2) · 탭 페이드(#1) 없음. 머리 · 전환 단추는 제자리(SEED indicator 이동만), 아래 목록(tablet 은 오른쪽 상세도)만 새 내용이 `--seed-duration-d3`(150ms) `--seed-timing-function-enter` 로 불투명해지고 옛 내용은 `--seed-duration-d2`(100ms) exit 로 사라진다. 이동 없음. reduced 즉시.

### 26.11 그 밖
- 목표를 만든 토스트 [세부목표 추가] · 다시 시작 토스트 [이번 주에 놓기] = 기존 토스트 행동 버튼(11.3).
- 만료 · 점검(C-17 · C-18)은 기존 `notice` 화면 그대로.
- **통과 조건(measure · phone 360 · 390 · tablet 820)**: ① 격자 블록 겹침 0 · 블록 높이 ≥ 44 ② 접힘 줄 높이 44 ③ 휠 잘림 0 ④ 폼 시트 · 오류 상자 겹침 0, 버튼 y 변화 0 ⑤ 전환 단추 y 차이 0 ⑥ 칩 아래 자리 · 개수 글자 잘림 0 ⑦ tablet 월간 오른쪽 면 높이 = 달력 높이.
