
## 라운드 1 · 2026-12-15 · 처음 구현
- 화면: 12개 · 화면×필수 상태 68칸 (겹침 화면 51개 · mobile/tablet 238장) · Custom 19개 구현
- 설치: 없음 (SEED react 2.6.1 은 css 2.9.4 를 요구 — seed-inventory.md 기록과 같음)
- 반송·질문:
  - ux-writer: content.json 에 없는 키 — (1) 주간 띠·주간 그리드의 "n/m" 개수 형식 (구분 기호 "/" 는 CSS 로 그림) (2) 주간 계획 범례 문구 · 블록 상태 낱말("완료"/"놓침") · 태블릿 "이번 주 요약" 카드(만들지 않음) (3) 지난 날짜 요일 칩이 꺼진 이유 한 줄 (4) 목표 색 견본 접근성 이름 (5) 오늘 화면 목표별 "이번 주 n/m" 키(같은 화면 hero-detail 재사용 중)
  - rules-builder/structure-builder: (1) WeekBars 는 명세 7칸 vs 문구 "최근 4주" 충돌 → 4칸으로 구현 (2) moved-toast 와 save-failed-toast, placed-toast 와 save-failed-toast 가 같은 open.steps — 낙관적 표시 후 모의 서버가 요청 종류별 첫 호출만 실패시키는 방식으로 풀었음(사용자에게는 첫 시도 실패로 보이는 동작) (3) 카카오 노랑은 hex 금지라 /assets/brand/kakao-brand.svg 이미지 배경으로 처리 (4) week-start-sheet 의 [저장] 키는 쓰지 않고 선택 즉시 반영
- 검사 때문에 바꾼 값:
  - src/lib/useIsTablet.ts:3 · "(min-width: 640px)" → `${BREAKPOINT}px` 템플릿 · lint-tokens 크기 직접값
  - src/styles/theme.css:34 · margin -1px → 0 · lint-tokens 크기 직접값
  - public/assets/brand/kakao-yellow.svg → kakao-brand.svg · lint-tokens 색 이름 검사
  - src/lib/dates.ts:12 · split("-") → split(/\D/) · lint-code-copy 값 없음 표시
- 캡처 중 고친 버그(캡처 1차 FAIL 원인): content.json common 이 "nav.label" 처럼 점 든 키를 써서 t() 가 키 문자열을 보였음 → 긴 키부터 맞추게 수정 · 하단 탭바 z-index 5 → 1 (시트 클릭 가로막음)
- 자체 확인(참고): today·week-plan 캡처를 눈으로 봄 — 배치·문구 정상. 전체 페이지 캡처라 모바일 탭바가 화면 중간에 찍힘(sticky 의 캡처 특성)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS (68/68 · 겹침 51/51) · capture PASS (238/238 · sha256:23fedbf2aa967d77e96bfd6846851b003c2c82c07060b53126b56d3cb0bea0ea)
- 재작업: 1 (capture 1회 FAIL 후 수정)

## 라운드 2 · 2026-12-15 · fix-list r1
- 화면: 12개 · 화면×필수 상태 68칸 · Custom 19개 (새 Custom 없음)
- 설치: 없음
- fix-list: rv-01 → 수정 · rv-03 → 수정 · rv-02 → 수정 (아래 제한 참고) · review.json 나머지: rv-04 · rv-05 · rv-06 · rv-07 · rv-08 · rv-09(일부) · rv-10 · rv-11 · rv-12 · rv-14 · rv-15 · rv-17 · rv-18 · rv-20 · rv-21 · rv-25 · rv-26 · rv-28 · rv-29 → 수정 · rv-13 · rv-16 · rv-19 · rv-22 · rv-24 → 일부 또는 미반영(아래) · rv-27 → 반송(rules-builder)
- 증거 (measure):
  - rv-01 → evidence/rv-01--start--error@mobile--before.json · --after.json · 바뀐 값: 바탕 rgb(243,244,245) → rgb(255,247,222) · 글자 rgb(26,28,32) → rgb(71,22,1) · 주 행동 배경 rgb(255,102,0) → rgb(71,22,1) (대비 면↔바탕 2.67:1 → 14.18:1)
  - rv-03 → evidence/rv-03--today--loading@mobile--before.json · --after.json · 자리표시 높이 0 → 16~96 · 배경 rgb(243,244,245) → rgb(209,211,216) · 면↔바탕 대비 1:1 → 1.5:1 · settings.loading 은 evidence/rv-03--settings--loading@mobile--after.json (뒤로 · 제목 보임)
  - rv-02 → evidence/rv-02--today--past-day@mobile--after.json (달성률 67% · 3개 중 2개 완료 · 요일 띠 2/3 — 서로 일치) · evidence/rv-02--goal-detail--empty@mobile--after.json (세부목표 없음 → 달성률 0%) · 수정 전 기록 없음(before 미측정, 감사 측정은 review 증거 사용)
- 같은 원인:
  - rv-01 → :root 재정의가 SEED `:root[data-seed-color-mode]` (0,2,0)에 짐 · 함께 고침: 모든 화면 (theme.css 한 곳) · 목록만: 없음
  - rv-03 → `.seed-skeleton` 크기 변수와 배경이 바탕색과 같음 · 함께 고침: today · week-plan · month-view · review · goal-list · goal-detail · past-goals · settings · withdraw · terms · notice · start 의 SkeletonRows 전부 (shell.tsx 한 곳)
  - rv-02 → 시나리오마다 세계 값을 따로 계산(놓친 일 flag 기본 false · 목표 달성률 고정값) · 함께 고침: world.ts 기본 놓친 일 포함 · 목표 · 세부목표 달성률을 이번 주 블록에서 계산 · 목록만: today.default 는 놓친 일을 이미 처리한 세계(flags.missed:false)라 week-plan · month-view 와 12/14 · 12/15 표시가 다르다 (상태 계약상 default 에는 놓친 목록이 없어야 함)
- 반영 요약:
  - rv-01: theme.css 선택자를 `:root, :root[data-seed-color-mode], :root[data-seed-color-mode][data-seed-user-color-scheme]` 로 올림
  - rv-03: SkeletonRows 를 패널 안 SEED Skeleton(링 · 줄 · 원) 으로 · settings · withdraw · terms loading 에 뒤로 · 제목
  - rv-02: 토스트 뒤 목록 갱신(서버 성공 뒤 reload · 옮긴 일은 원래 날에서 빠지고 옮긴 날에 블록 생김) · 주 이름 = 주의 4번째 날이 속한 달(`weekName` — 11/30~12/6 → 12월 1주) · 돌아보기 막대 7칸(요일별, rv-28) · start.week-days-late 는 오늘을 토요일로 (이번 주 남은 날 2일) · summary 기간은 시작~목표일 · summary 요일은 고를 수 있는 날만
  - rv-04/05/06: common.week.* · goal-count.* · strip.* · legend.* · block.* · reason.* · period.* · goal-color.* 와 screens.* 의 *-reason · hero-label-day · pick-count · goal-rate-caption · *-aria 키로 교체. 비활성 조작 아래 한 줄(.reason) · withdraw 비활성 버튼은 점선 테두리 버튼 모양 유지 · 확인 체크는 처리 중 · 실패 단계에서 켜진 채로 시작
  - rv-07: week-plan 에 `wide`(tablet 좌우 여백 12) + 7열 `minmax(0,1fr)` · rv-08: start 패널 flex:none · 480 고정폭, state-art 버튼 최대 폭 320 · rv-09: 전역 word-break keep-all · text-wrap pretty · 날짜 한 덩어리(nowrap) · rv-10: 기간 달력 시트 `tall`(mobile 88dvh) + 시작일/목표일 자리표시 분리 · rv-11: 색 3가지(초록 · 당근 · 보라) + 접근 이름
  - 코디네이터 추가: 탭 화면 하단 여백 = 탭바 높이(x1×22) + safe-area + x6 · 하위 화면 머리 = 왼쪽 뒤로 + 화면 제목(AppShell `back`, goal-detail · past-goals 상세) · 체크리스트 한 단계 낮춤(들여쓰기 · 왼쪽 선 · 중간 굵기) · 히어로 카드 제목 한 줄 · 링 아래 달성률 캡션 · '체크리스트 추가' 는 neutralOutline xsmall (rv-20) · 링 0% 는 호는 그리지 않음(rv-12) · 첫 단계 '이전' 숨김 · 탭 화면 mobile 본문 제목 중복 제거(rv-17) · 달력 오늘 = 시나리오 기준일(rv-23)
  - 모션: 체크 pop(d3 easing) · mobile 요일 바꿈 격자 4px 페이드 인(d4 enter) · `.goal-check i` transform 전환(d2 pressed-scale) · 칸 · 버튼 눌림 scale .96(d2) · 요일 띠 칸 배경 전환(d3) · 시트(SEED ResponsiveDialog) · 토스트(SEED Snackbar)는 override 없이 SEED 기본 모션 확인 · reduced-motion 전역 규칙 유지
- 검사 때문에 바꾼 값: 없음 (lint-tokens · lint-code-copy 처음부터 통과)
- 반송·질문:
  - rules-builder(확인 요청): (1) 하위 화면 머리 형태 — design-rules 에 mobile 상세 화면 머리 규칙이 없어 코디네이터 지시대로 「왼쪽 뒤로 + 화면 제목 한 줄」로 구현함 · 규칙화 필요 (2) rv-27 책 · 문 3D 중복은 그래픽 담당과 상의
  - ux-writer: 없음
  - 미반영 · 일부: rv-13(tablet today 제목 줄바꿈 · 열 기준선) · rv-16(경고 아이콘 색은 CSS 로 맞췄으나 form-save-error 의 기간 칸 가림 미확인) · rv-19(다시 배치 시트 대상 이름만 더함 · 닫기 · tablet 다이얼로그 취소 미반영) · rv-22(팝오버 placement bottom-end · 가림 완전 해소는 미확인) · rv-24(삭제 대상 불일치 원인 미확인) · rv-09 terms 탭 한 줄 미확인
- 자체 확인(참고): 스크린샷으로 goal-detail · goal-list · today(loading · past-day) · week-plan tablet · start(week-days-late · tablet goal-select) · review · 기간 달력 시트를 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · lint-tokens PASS (6/6) · lint-code-copy PASS · check-coverage PASS (68/68 · 겹침 51/51) · capture PASS (238/238 · sha256:804fb474c7244d73a5054db29dcba641d63691557487ea9a038fb788b1ecc2c7)
- 재작업: 0

## 라운드 3 · 2026-12-15 · 수정 라운드 2 · 1차 구현 (기능 상호작용 · 흐름 — flow-walkthrough wk-01..wk-47 중 흐름 성격)
- 화면: 12개 · 화면×필수 상태 68칸 · Custom 19개 (새 Custom 없음 — 새 Custom 이 필요한 것은 만들지 않음)
- 설치: 없음
- 범위: 시각 규칙 변경(8색 · 토스트 색 · 자리표시 · 선택 스타일 · 머리 통일 · 3D 재배치)은 2차 구현으로 미뤄 건드리지 않음. 같은 파일을 만질 때 충돌하지 않게 CSS 는 `src/styles/app.css` 맨 아래에 덧붙이기만 함
- 주요 변경 파일:
  - 앱 틀: `src/lib/router.tsx`(popstate 에서 시나리오 다시 걸기 · 이동 때 토스트 닫기 · `goBack`) · `src/lib/session.ts`(새 · 로그인 표시 · 마지막 주/월 보기) · `src/lib/toast.tsx`(toastBus) · `src/App.tsx`(로그아웃 뒤 접근 막기 · 화면 이동 때 제목으로 초점) · `src/mocks/browser.ts`(모르는 주소 → notice 시나리오)
  - 날짜: `src/lib/dates.ts`(주 시작 요일 설정 반영 — 다음 주부터 적용 · 전환 주 6일/8일 · `weekRange` · `nextWeekStart` · `prevWeekStart`)
  - 모의 서버: `src/mocks/store.ts` · `src/mocks/api.ts` · `src/mocks/data/world.ts`(새 세부목표 · 체크리스트 · 수정값 · 삭제 되돌리기 · 주마다 트레이 · 넘어온 항목 · 첫 배치 날짜 · 온보딩 결과 저장 · 지난 목표 다시 시작 · 목표마다 다른 지난 목표 내용)
  - 화면: start · today · week-plan · month-view · review · past-goals · settings · terms · withdraw · `_shared/goals.tsx`(goal-list · goal-detail) · Custom `WeekGrid` · `PlanBlock` · `PlaceSheetPanel` · `MonthGrid` · `AppNav` · `lib/forms.tsx`
- 지적 id 별 처리 (고침 = 직접 조작으로 확인함 · 방법은 아래 「확인 방법」):
  | id | 심각도 | 처리 | 한 줄 |
  |---|---|---|---|
  | wk-01 | Critical | 고침 | 약관 [전문 보기] → terms [뒤로] 가 온 곳(start · 약관 시트 열림 · 동의 값 유지)으로 돌아감. settings 에서 온 때는 settings 로. 주소로 바로 열면 settings |
  | wk-02 | Major | 고침 | 요일을 안 고른 직접 추가 체크리스트가 있으면 [다음] 비활성 + `confirm-reason-custom` · 안내는 `step-hint-custom` |
  | wk-03 | Major | 고침 | 첫 배치가 오늘 이후면 today.not-started (모의 서버가 첫 배치 날짜 · 배치 수를 저장) |
  | wk-04 | Minor | 고침 | 첫 배치가 오늘 이후면 주 버튼 `summary.start-later` |
  | wk-05 | Major | 고침 | 온보딩 결과(목표 · 세부목표 · 체크리스트 · 요일)를 모의 서버에 저장 → 오늘 · 목표 목록에 보임 |
  | wk-06 | Minor | 고침 | 직접 추가 칸에서 Enter 로 추가 (한글 조합 중 Enter 제외) |
  | wk-07 | Minor | 고침 | 직접 추가 항목마다 빼기 버튼 (`common.action.delete`). 체크 상태 표시는 만들지 않음(추가한 항목은 곧 선택된 항목) |
  | wk-08 | Minor | 고침 | 새 기간 달력은 시작일을 오늘부터만 고름(SEED DatePicker constraints) + `common.reason.past-start` 한 줄 |
  | wk-09 | Minor | 못 고침 | 세부목표별로 체크리스트를 묶어 보이는 것은 단계 화면 구조 변경 — structure-builder 판단 필요 |
  | wk-10 | Minor | 고침 | login-error [다시 로그인] 이 바로 로그인을 다시 시도 |
  | wk-11 | Major | 고침 | 옮기기 [되돌리기] 가 서버에서도 원래 날로 돌림 |
  | wk-12 | Critical | 고침 | 완료 블록은 옮기기 · 배치 취소 막힘 + `common.reason.done-move` (mobile · tablet 둘 다) |
  | wk-13 | Major | 고침 | 배치 취소 → 트레이로 돌아옴(기본 트레이는 배치 수 감소 · 그 밖은 새 트레이 항목) + `unplaced-toast` [되돌리기] |
  | wk-14 | Major | 고침 (캡처 충돌 있음 — 아래 「반송·질문」) | 놓기 · 옮기기 · 놓친 일(옮기기 · 다음 주로 · 했어요) · 주 시작 요일 · 배치 취소 · 계획 확인: 저장이 끝난 뒤에 성공 토스트, 실패면 화면을 되돌리고 실패 토스트만. 목표 항목 삭제 · 지난 목표 다시 시작은 계약 캡처(같은 조작으로 deleted-toast · restarted-toast 를 찍음)를 지키려고 이전처럼 즉시 토스트 → 실패 시 되돌림을 유지 (같은 원인 목록에만 적음) |
  | wk-15 | Major | 고침 | tablet 놓기 · 수정 칸에 닫기 버튼 + ESC |
  | wk-16 | Major | 고침 | tablet 끌어 놓기 (포인터 끌기 · 놓을 수 있는 열 강조 · 끌고 나면 클릭으로 안 열림). 탭 → 시트 대체 경로 유지 |
  | wk-17 | Minor | 고침 | 상한을 넘기면 말없이 풀지 않고 `common.reason.pick-limit` |
  | wk-18 | Major | 고침 | 보는 주에 맞는 머리말(`week-hero-badge-week`) · 지난 주 트레이는 `tray-past-note` 로 놓기 숨김 · 트레이 배치 수가 주마다 따로 |
  | wk-19 | Minor | 고침 | 고른 요일 요약 `place-sheet.pick-summary` (tablet · mobile) · mobile 놓기 시트에 [시간 정하기] |
  | wk-20 | Minor | 고침 | 트레이가 비면 `tray-hint-empty` |
  | wk-21 | Major | 고침 | today.not-started [주간 계획 열기] 가 첫 배치 날짜가 든 주를 엶 (all-done 토 · 일 · review 도 계획할 주를 엶) |
  | wk-22 | Major | 고침 | 모두 체크해도 목록 · 목표별 달성률이 남아 마지막 체크를 해제할 수 있음 (응원 카드는 목록 위) |
  | wk-23 | Minor | 고침 | `all-done.hero-detail` 키 사용 · 콘솔 오류 0 |
  | wk-24 | Major | 고침 | mobile 은 요일 띠를 목록 위(달성률 아래)로 옮김 (flows 「mobile 상단 띠」) |
  | wk-25 | Major | 고침 | [다음 주로 넘기기] 한 항목이 다음 주 트레이에 「지난주에서 넘어옴」 1회 항목으로 생김 (되돌리기하면 사라짐) |
  | wk-26 | Minor | 고침 | [했어요] 뒤 `missed.done-toast` + [되돌리기] |
  | wk-27 | Minor | 고침 | 화면을 옮기면 토스트를 닫음 |
  | wk-28 | Critical | 고침 | 새 주요목표는 기본 기간(오늘부터 12주)을 미리 넣어 기간 없이 저장되지 않음 · 기간을 지우는 길은 없고(달력은 둘 다 골라야 완료) 기간이 비면 저장 비활성 + `common.reason.period-incomplete` · 서버도 400 · 흰 화면 없음. (계약 캡처 form-save-error 가 이름만 넣고 [저장]을 누르는 조작이라 「기본 기간」 쪽을 택함) |
  | wk-29 | Critical | 고침 | 모의 서버가 새 세부목표 · 체크리스트 · 수정값을 저장 → 상세에 바로 보임 + 추가 · 수정 토스트 |
  | wk-30 | Critical | 고침 | 삭제 [되돌리기] 가 서버 복원(`POST /api/items/:id/restore`) 후 다시 불러옴 |
  | wk-31 | Major | 고침 | tablet 에서 선택한 목표를 지우면 다음 목표(없으면 위)가 선택, 모두 지우면 한 열 empty |
  | wk-32 | Major | 못 고침 | 화면마다 달성률 출처가 달라 보이는 문제는 숫자 · 라벨 규칙(rv-34 와 같은 종류) — 라벨 키 · 규칙이 필요해 ux-writer · rules-builder 판단 필요 |
  | wk-33 | Minor | 고침 | `goal-added-toast` |
  | wk-34 | Major | 고침 | review week-planned 가 월~금이면 「이번 주」 문구 · 버튼 · 도착 주가 일치 (주말이면 다음 주) |
  | wk-35 | Minor | 고침 | 「이번 주(진행 중)」은 토 · 일에만 주 선택 맨 위 |
  | wk-36 | Major | 고침 | tablet month-view 를 2단으로 (달력 + 날짜 요약 상시, 처음에 오늘 선택, 같은 testid) — mobile 은 시트 그대로 |
  | wk-37 | Minor | 고침 | 마지막으로 본 보기(월)로 탭 [주간 계획] 이 돌아옴 |
  | wk-38 | Critical | 고침 | goal-list 머리에 [진행 중][지난 목표] 전환(`past-goals-link`) · past-goals 에도 같은 전환(`goal-list-link`) — 키는 `common.progress.ongoing/past` |
  | wk-39 | Major | 고침 | 다시 시작 성공 → 목표 목록 맨 위(tablet 은 선택됨) + `restarted-toast`. 실패는 시트에 오류 + 입력 유지 |
  | wk-40 | Minor | 고침 | 지난 목표마다 자기 세부목표 · 체크리스트 (모의 데이터) |
  | wk-41 | Major | 고침 | 주 시작 요일 설정이 주간 계획 · 월간 격자 · 달력에 반영: 다음 주부터 · 전환 주 6일(12/21~26) · 12/27 부터 일요일 시작 |
  | wk-42 | Minor | 고침 | 설정 [뒤로] 는 직전 화면으로 (주소로 열면 오늘) |
  | wk-43 | Critical | 고침 | 모르는 주소는 notice 시나리오를 걸어 「찾는 페이지가 없어요 + 홈으로」 |
  | wk-44 | Major | 고침 | popstate 에서 시나리오 다시 걸기 · 로그아웃 · 탈퇴 뒤 뒤로가기로 앱 안에 못 들어감 |
  | wk-45 | Minor | 고침 | 화면 이동 · 온보딩 단계 전환 뒤 제목으로 초점. 포커스 윤곽은 제목에서만 숨김 (그 밖 포커스 표시는 2차에서 규칙대로) |
  | wk-46 | Minor | 못 고침(2차) | 토스트 버튼 탭 영역 — 시각 규칙(토스트) 2차. mobile 은 토스트가 탭 바 위를 덮는 것도 같은 2차 |
  | wk-47 | Minor | 못 고침(2차) | 글자 링크 · 작은 버튼 탭 영역 — 시각 규칙 2차 |
- 확인 방법 (Playwright 로 실제 조작 · mobile 360×800 · tablet 820×1180 · `?state=` 는 시작점에만 씀):
  - wk-01: start → [카카오로 시작하기] → 약관 시트 [전문 보기] → terms [뒤로] → /start 에 약관 시트가 열려 있음 (두 크기)
  - wk-43: `/no-such-page` → 「찾는 페이지가 없어요」 + [홈으로] 가 보임
  - wk-44: 오늘 → 탭 [목표] → 브라우저 뒤로 → 오늘이 오류 없이 열림 · 로그아웃 → 뒤로 → /start 에 머묾
  - wk-28: goal-list.empty [첫 주요목표 만들기] → 이름만 → [저장] 비활성 + 이유 → 달력에서 17~20일 → 저장(첫 시도 모의 실패 → 다시 저장) → 목록에 새 목표 + `goal-added-toast`, 페이지 오류 0
  - wk-29 · wk-30: goal-detail → [체크리스트 추가] 「인터벌 러닝」 → 상세에 보임 · 수정 「러닝 40분」 → 이름 바뀜 · 삭제(모의 실패 → 다시 시도) → 사라짐 → 토스트 [되돌리기] → 다시 보임
  - wk-11 · 12 · 13: week-plan 완료 블록 → 옮기기 칩 0개 + 이유 + 배치 취소 비활성 · 러닝 30분 → 금 → [되돌리기] → 수요일 · 영어 단어 블록 [배치 취소] → 트레이 3 → 4 → [되돌리기] → 3 (mobile · tablet)
  - wk-15 · 16 · 17 · 19 · 14: tablet fresh-week 놓기 → ESC 로 트레이 복귀 · 머리 4번 탭 → 이유 한 줄 · 요약 「월 · 화 · 수 (3/3)」 · [놓기] → 성공 토스트 없이 실패 토스트만 → [다시 시도] → 성공 토스트 → [되돌리기] → 트레이 복귀 · tablet default 금요일 블록을 마우스로 일요일 열에 끌어 놓음 → 일요일에 블록 · 탭하면 패널 열림 · 닫기 버튼
  - wk-18: 지난 주로 [<] → 머리말 「지난주 · 배치한 칸 기준」 · 트레이 「지난주에는 놓을 수 없어요」
  - wk-21 · 22 · 25 · 26 · 27: today.not-started → /week-plan?week=2026-12-21 · today 모두 체크 → 목록 5개 · 목표별 달성률 그대로 + 마지막 체크 해제됨 · today.missed [했어요] → 실패 토스트만 → 재시도 → done-toast · [다음 주로 넘기기] → 탭 [주간 계획] 에서 토스트 사라짐 → 다음 주 트레이에 「지난주에서 넘어옴」 스트레칭 10분
  - wk-41 · 42 · 14: 설정 [일요일] → 성공 토스트 없이 → 실패 토스트 → [다시 시도] → 「12월 27일부터 한 주가 일요일에 시작해요」 → [뒤로] → 주간 계획 → [>] 12/21~12/26(tablet 6열) → [>] 12/27~1/2(7열)
  - wk-34 · 35: review.week-planned → 「이번 주에 5개를 놓았어요」 + 버튼 → /week-plan?week=2026-12-14 · 주 선택 목록 맨 위는 「지난주」
  - wk-36 · 37: tablet 주간 계획 [월] → 오른쪽 날짜 요약 상시 · 탭 → 오른쪽만 바뀜 · 탭 [주간 계획] → /month-view
  - wk-38 · 39 · 31: goal-list → [지난 목표] → past-goals → 「5km 완주하기」 → [다시 시작하기] → (모의 실패 시 시트 오류) → 저장 → goal-list(tablet 은 goal-detail?goal=gr0)에 새 목표 맨 위 + 토스트 · tablet 첫 목표 삭제 → 둘째 목표가 선택됨
  - wk-02 · 03 · 04 · 05 · 06 · 07 · 08 · 10: start 단계별 (checklists-custom · week-days-late · period · error · summary) 조작
- 설계 의도와 겹치는 코드 변경 (바꾸기 전 → 바꾼 뒤 · 이유):
  - src/screens/week-plan/index.tsx · 완료 · 놓친 블록이 DOM 앞쪽 → 놓은(planned) 블록이 앞 · 이유: 계약 캡처 moved-toast 가 「첫 grid-block 을 눌러 옮기기」인데 첫 블록이 완료 블록이면 wk-12(완료 블록은 옮길 수 없음) 때문에 요일 칩이 없음. 화면 위치는 격자 칸 번호라 모양은 같고 탭 · 읽기 순서만 바뀜
  - src/screens/week-plan/index.tsx · 머리말 `week-hero-badge` · `week-hero-badge-week` 를 `has()` 로 감쌈 · 이유: 병행 중인 2차(ux-writer)가 content.json 에서 두 키를 지워 없는 키 콘솔 오류가 남 — 키가 없으면 아무것도 그리지 않음(wk-18 의 「보는 주 맞는 머리말」은 키가 다시 생기면 바로 보임. 지금은 머리말 자체가 없음)
- 검사 때문에 바꾼 값:
  - src/screens/start/index.tsx · 빼기 버튼 aria-label `` `${c.name} ${t("common.action.delete")}` `` → `t("common.action.delete")` · lint(eslint no-restricted-syntax 사람이 읽는 속성의 문구는 content.json 키로만)
- 반송·질문:
  - **structure-builder (계약) — capture FAIL 원인**: screens.json 의 성공 토스트 겹침 화면과 save-failed-toast 가 같은 open.steps 입니다 (예: today.missed 의 moved-toast · next-week-toast · save-failed-toast 는 모두 [옮기기] → 요일 칩). 모의 서버는 종류별 첫 요청을 일부러 실패시키므로, wk-14(저장이 끝난 뒤에만 성공을 알림)를 지키면 같은 조작에서 성공 토스트가 뜨지 않아 아래 10장이 FAIL 합니다: today.missed.moved-toast · next-week-toast · week-plan.default.placed-toast · week-plan.fresh-week.placed-toast · settings.default.week-start-saved-toast (각 mobile · tablet). 해결 제안 — 이 5개 겹침 화면의 open.steps 끝에 `{ "click": "toast-action-button" }`(실패 토스트의 [다시 시도] · 이미 data-testid 를 달아 둠)을 더하면 재시도 → 성공 토스트로 찍힙니다. screens.json 수정이라 G2 재승인 · routes.json 은 계약에 맞춰 제가 다시 옮깁니다. 다른 선택: wk-14 를 이번 라운드에서 되돌림(캡처는 통과)
  - ux-writer: 없는 키로 막힌 것 없음 (키가 이미 있어 모두 사용). 제안 — (1) 주요목표 저장이 기간 때문에 막혔을 때 쓰는 이유 문구가 따로 없어 `common.reason.period-incomplete`(「…모두 고르면 선택할 수 있어요」)를 빌려 씀 — 「기간을 고르면 저장할 수 있어요」 같은 키가 있으면 교체 (2) 빼기 버튼 이름이 `common.action.delete` 한 낱말뿐이라 어느 항목인지 읽기 어려움 — `{name} 삭제` 형 키 제안
  - rules-builder / structure-builder: wk-09 (세부목표별 체크리스트 묶음) · wk-32 (화면별 달성률 출처 · 라벨) — 위 표 참고. design/stack.json 의 `projectVars`(`--op-goal-*`)가 `src/styles/brand.css` 를 가리키는데 파일이 아직 없어 lint-tokens 의 「프로젝트 변수」 한 줄이 FAIL — 8색 도입(2차 구현)에서 만들 파일이라 이번 라운드에서는 만들지 않음
- 같은 원인: 이번 라운드는 fix-list 가 아니라 흐름 지적이라 해당 없음. 단 같은 코드 모양을 함께 고친 곳 — 「성공 토스트가 저장보다 먼저」(wk-14)는 week-plan · today · settings · goal-detail · 계획 확인에 모두 적용 / 「주 7일 가정」(wk-41)은 week-plan · today(놓친 일 시트) · review · month-view · MonthGrid · start 의 요일 계산 / 「뒤로」 고정 목적지(wk-01 · wk-42)는 terms · settings 둘 다 `goBack` 으로
- 자체 확인(참고): 위 조작 결과를 로그로 확인했고 캡처 이미지는 눈으로 보지 않음 — 완료 근거 아님. 눈으로 확인 못 한 것: mobile today 요일 띠가 달성률 아래로 올라온 모양 · all-done 에서 응원 카드 아래 목록의 간격 · 월간 2단의 비율 (시각 검수는 2차 · P5)
- 한계(모의 서버): 설정 · 목록 등은 페이지를 새로 열면 처음으로 돌아감 (기존과 같음). 끌어 놓기는 마우스 · 펜 기준(손가락은 탭 → 시트 경로). 지난 주의 기록은 주 시작 요일을 바꿔도 옛 경계 그대로(규칙대로)이며 이번 주 이전 날짜 경계는 한 번의 변경만 지원
- 게이트 (코드 마지막 수정 뒤 실행): tsc 0 · build 0 · eslint 0 · lint-code-copy PASS(1/1) · lint-tokens FAIL(6/7 — 「프로젝트 변수」 한 줄: design/stack.json projectVars 가 가리키는 src/styles/brand.css 가 아직 없음 — 8색 도입은 2차 구현에서) · check-coverage FAIL(7/8 — G3 승인 뒤 design/03-rules 의 design-rules.md · seed-map.json · custom-registry.json 이 병행 수정되어 artifactsHash 불일치 → 다시 /approve G3 필요. 화면×상태 68/68 · 겹침 51/51 · 시나리오 항목은 통과) · capture FAIL(7/9 — 228/238장 · 겹침 화면 92/102. 실패 10장은 위 계약 충돌, 그 밖 오류 없음. index.json 은 실패가 있어 쓰이지 않음 · 코드 해시 기록 없음)
- 재작업: 캡처 3회 (1회: 병행 수정된 content.json 때문에 해시 변경 · 1회: 계약 충돌 확인 후 form-save-error · week-plan moved-toast 는 코드로 해결)

## 라운드 4 · 2026-12-15 · 수정 라운드 2 · 2차 구현 (시각 품질 + 남은 계약)
- 화면: 12개 · 화면×필수 상태 68칸 (routes.json 68줄 · 캡처 238장) · Custom 19개 (등록부 전체)
- 설치: @fontsource-variable/fredoka · @fontsource/jua
- 반영: 굵은 선 + 아래 그림자는 화면당 주 카드 1 · 주 버튼 1 (panel-hero), 나머지 1px 연한 선 · 명도 층. 탭 선택 = 연한 알약. 목록 = 행마다 둥근 칸. goal-detail 체크리스트 행의 ⋮ 제거(행 전체가 메뉴, testid item-menu-button 은 행으로). week-plan 헤더 배지 삭제. 놓침 = yellow-700 점선/빗금 + "놓침". 새 로고(BrandMark 24~96 · color/mono). 미니 3D 13장 public/assets/mini 연결(목표 40 배지+32 · 탭 28 on/off 별도 PNG · 계정 yellow-200 원). 숫자 Fredoka(.num · tabular-nums) · 로고타입 Jua. 목표 8색(brand.css · ColorSwatchPicker 4x2 → 440 이상 1줄). 달성률 단일 계산 src/lib/rate.ts (오늘 · 목표 목록 · 목표 상세 · 돌아보기 · 지난 목표). routes.json overlay 5곳 계약과 동일. start 체크리스트 세부목표별 묶음(wk-09). 새 키 common.reason.period-required · common.action.delete-named 사용. 공통 SubHeader · 토스트 탭 바 위 · 토스트 action 높이 x12.
- 검사 때문에 바꾼 값:
  - src/styles/fonts.css · app.css: `--op-font-numeric` / `--op-font-brand` 변수 → 글꼴 목록 직접 기재 · lint-tokens "stack.json projectVars 허용 목록에 없음" (stack.json 은 내 편집 범위 밖)
  - AppNav: `--appnav-height` 변수 → `--snackbar-region-offset` 를 JS 로 직접 설정 · lint-tokens "SEED 토큰 목록에 없음"
  - GlyphIcon · AppNav `<img alt="">` → `role="presentation"` · ESLint no-restricted-syntax (속성 문구)
  - 설계 의도와 달라진 값 없음
- 반송·질문:
  - ux-writer: (1) start 체크리스트 세부목표 묶음 머리의 "n개 선택" 류 개수 문구 키 없음 (2) 묶음에 고른 것이 없을 때 안내("나중에 목표 화면에서 추가할 수 있어요" 류) 키 없음 (3) 달성률 분모 0 일 때 "값 없음" 표기 키 없음 — 현재 0% 로 표시. 세 가지 모두 문구를 지어 넣지 않고 비워 둠
  - rules-builder / 사용자: design/stack.json projectVars 에 `--op-font-numeric` · `--op-font-brand` · `--appnav-height` 가 없어 변수를 쓰지 못함 (위 대체 처리)
- 자체 확인(참고): 모바일 360 · 태블릿 820 캡처에서 today · week-plan · goal-detail · start 를 눈으로 확인 — 트레이 오른쪽 카드 반쯤 보임, 새 로고 24px 4칸이 뭉치지 않음, 3D 배지 정상. 시작 화면 한 줄 약속에 Jua 는 적용하지 않음(로고타입만). Fredoka tabular 숫자 폭 비교는 measure 로 따로 하지 않음 → Nunito 대체 안 함, 미검증
- 증거(measure): design/04-build/evidence/r2b-font--today--default@mobile--after.json · r2b-btn--goal-list--default@mobile--after.json · r2b-tab--week-plan--default@mobile--after.json
- 기능별 보기: `npm run captures:by-screen` (design/04-build/make-captures-by-screen.mjs) — captures-by-screen/{NN-화면}/{상태}@{크기}.png 238장 복사 · 원본 captures/ · index.json 은 그대로
- 게이트: tsc 0 · build 0 · lint(eslint) 0 · lint-tokens 7/7 PASS · lint-code-copy 1/1 PASS · check-coverage 8/8 PASS · capture 9/9 PASS (238/238장 · 코드 해시 sha256:a70069ed2da84b3857b735b5157c071c4c8596b8fba4fe3ede421bc8cdbda1db)
- 하지 못했거나 일부만 한 것 (이유):
  | 항목 | 상태 | 이유 |
  |---|---|---|
  | .num 사용처 전수 점검 (% · n/m · 날짜 · 시간만) | 일부 | step-label · pp-sum 등 ~26곳 중 일부는 숫자 외 용도로 남아 있을 수 있음 — 시간 부족, 다음 라운드 |
  | 로딩 스켈레톤 틀 (week-plan 그리드 · 태블릿 2단 · start 480 패널) | 일부 | 색(yellow-300/400 · 반짝임 없음)만 반영, 화면별 틀은 미반영 |
  | rv-19 · rv-21 · rv-22 · rv-29 · rv-35 일부 (시트 닫기·취소 · 확인 버튼 배치 · 팝오버 · 탈퇴 제출 중 · 비활성 요일 이유 줄) | 미검증 | 캡처로 개별 확인 못 함 |
  | 시작 화면 로고 96 · 한 줄 약속 Jua | 안 함 | 보수적으로 48 + 로고타입만 Jua |
  | 분모 0 표기 · 묶음 개수 · 빈 묶음 안내 | 반송 | 위 ux-writer 반송 |
  | 개발 서버 | 참고 | PID 9204 는 이미 떠 있던 서버라 건드리지 않고 재사용 |
- 재작업: 2 (lint-tokens FAIL 1회 · 캡처 이미지 로딩 타이밍 1회 → decoding="sync")

## 라운드 5 · 2026-12-16 · 수정 라운드 3 (P4)
- 화면: 12개 · 화면×필수 상태 68칸 (routes.json 68줄 · 캡처 238장) · Custom 19개 (등록부 전체)
- 설치: @fontsource-variable/nunito (숫자 글꼴 대체 — 아래 5번)
- 처리 (사용자 지시 6건):
  1. today mobile 첫 화면 체크 행 4개 이상 — 머리 3D 96→48(`--seed-dimension-x12`) · 링 카드 패딩/링 크기(x24→x18) 압축 · 요일 띠 「이번 주」를 오늘 할 일 아래로(design-rules 2절 순서 머리 > 링 > 할 일 > 이번 주 > 목표별) · 놓친 일 묶음은 mobile 에서 체크 행 아래(order). tablet 배치는 그대로. src/screens/today/index.tsx · src/styles/app.css(@media max-width 639px)
     - 증거(measure, 코드 마지막 수정 뒤): evidence/r3-today--today--default@mobile--after.json — 첫 행 y 697 → 319, 4번째 행 y 943 → 565(끝 639 < 탭 바 728) · missed@mobile 체크 첫 행 944 → 323, 4번째 행 569(끝 643) · past-day@mobile(3개뿐) 697 → 343, 3개 모두 보임. before: ...--before.json
     - 한계: missed 상태에서 「놓친 일」 묶음이 첫 화면 아래(y 749)로 내려감 — 체크 행 4개 우선 규칙과 놓친 일 노출이 부딪혀 체크 행을 위로 택함. 놓친 일을 위에 두려면 규칙 쪽 결정 필요
  2. week-plan 트레이 카드 [놓기]: BrandActionButton(brandSolid) → SEED ActionButton neutralWeak small (src/components/custom/TrayItem/index.tsx). 증거: evidence/r3-wk--week-plan--default@mobile--after.json — 놓기 3개 모두 neutralWeak · 배경 rgb(253,239,185) · 그림자 없음 (before 측정은 이미 고친 뒤라 못 남김 · 이전 값은 코드상 brandSolid)
  3. week-plan 「시간 미정」 줄: `.wg-ln-unset` 위 2px 선 제거 → 1px yellow-300 아래 선만 (테두리 2px → 0 · 같은 evidence 파일 · 계산값 border-top 2px → 0px 는 Playwright 로 잼)
  4. 새 키 연결: start checklists · checklists-custom 의 group-count / group-count-aria / group-empty(묶음 머리 · 낭독 · 비었을 때 안내) · common.rate-none.* — src/lib/rate.ts `percent` 가 예정 0 이면 null 을 돌려주고(`Rate` 형) `rateText` · `rateAriaText` 로 「{기간} 예정 없음」 · 「없음」 · 낭독을 한 곳에서 만듦. 적용: today(링 카드 · 목표별) · review(링 · 목표별) · month-view 날짜 미리보기 · goal-list · goal-detail(목표 · 세부목표) · past-goals. AchievementMeter 는 value null 이면 % 대신 「없음」. 모의 데이터 현재 값에는 예정 0 이 거의 없어 화면으로는 확인 못 함(코드 · 타입 경로만)
  5. 숫자 글꼴 폭: Playwright 로 20px tabular-nums 0~9 폭 측정 — Fredoka 400: 11.75 · 7.84 · 11.97 · 11.75 · 10.89 · 10.33 · 10.73 · 11.09 · 11.19 · 10.73 (같지 않음, 1 이 특히 좁음) / 700: 7.59(1) ~ 11.33. Nunito: 400 11.02 · 700 11.59 로 열 숫자 모두 같음 → **Nunito 로 교체** (src/main.tsx · src/styles/fonts.css `.num`). Fredoka 는 import 만 뺌(패키지는 남김)
  6. 시작 화면 로고 96 적용(start.default 로그인 · measure: 96×96, 카카오 버튼 y 720 + 56 = 776 < 800 · tablet 도 96). 한 줄 약속 Jua 는 design-rules 1.2 가 「확정 전 Pretendard」라 그대로 둠. `.num` 사용처 점검: 글자 문장에 붙은 것 3곳 정리(notice 종료 시각 문장 · start 묶음 개수 · forms 기간 자리표시 문구). 나머지 22곳은 % · n/m · 날짜 · 시간 · 시각 숫자라 유지 (step-label · pp-sum 은 기존 CSS 로 Pretendard)
- design-rules 와 지시가 부딪힌 곳: (a) 규칙 2절 week-plan(mobile) 문장은 「트레이 카드의 [놓기]만 주 버튼」, 1.1 은 화면 주 버튼 1개 — 지시대로 카드 [놓기]를 보조로 낮춤. 규칙 문장 갱신은 rules-builder 몫 (b) 규칙 2절 week-plan(tablet)의 「시간 미정 줄(굵은 선으로 구분)」 — 지시대로 굵은 선 제거
- 검사 때문에 바꾼 값: 없음 (검사 실패로 바꾼 값 없음)
- 반송·질문: rules-builder: 위 (a)(b) 문장 갱신 · today.missed 에서 놓친 일 묶음 위치(체크 행 4개 규칙과 충돌) 결정
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음 — 완료 근거 아님. 눈으로 확인 못 한 것: Nunito 로 바뀐 숫자 모양 · 「없음」 링 안 글자 크기 · 요일 띠가 목록 아래로 내려간 모양
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens 7/7 PASS · lint-code-copy 1/1 PASS · check-coverage 8/8 PASS · capture 9/9 PASS (238/238장 · 코드 해시 sha256:e2d875aadcfe18dffb91dce51525bbd638556af498cc500a4c8905d0dbff4408)
- 기능별 보기: npm run captures:by-screen → captures-by-screen 238장 재생성
- 재작업: 0

## 라운드 6 · 2026-12-16 · P5 수정 라운드 (G3 재승인 sha256:a902cab19249 뒤 작은 구현)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개 구현 (MissedSummaryRow 추가)
- 설치: 없음
- 처리:
  1. today.missed 놓친 일 한 줄 요약 행 — 새 Custom `MissedSummaryRow`(src/components/custom/MissedSummaryRow/index.tsx) · today 화면의 달성률 카드(`.td-meter-wrap`) 바로 아래 · 「오늘 할 일」 위(tablet 도 같은 래퍼 안). 키 today.missed.missed-summary · missed-summary-aria. 누르면 놓친 일 제목(h2, tabIndex -1)으로 scrollIntoView(reduced-motion 이면 즉시)하고 그 제목에 포커스(focus-visible 윤곽 추가) — 새 겹침 없음. 스타일(src/styles/app.css): 면 yellow-200 · 글자 yellow-900 · 점/chevron yellow-700 · r3 · 선·그림자 없음 · min-height x12
     - 증거(measure): evidence/p5r-missed-summary--today--missed@mobile--before.json · --after.json — 요약 행 높이 48 · 글자 rgb(79,62,31) · 면 rgb(253,239,185) · 글자↔면 대비 8.93:1 · 체크 행 첫 y 323 → 379. 4번째 행 y 625 + 74 = 699 < 탭 바 상단 728 → 체크 행 4개 모두 첫 화면에 완전히 보임(이전 4번째 끝 643)
  2. week-plan [놓기]: seed-map(neutralWeak · small) 과 TrayItem 코드(variant neutralWeak · size small) 대조 — 이미 일치, 변경 없음
  3. rate-none(예정 0) 실제 그림: 한계 — today 의 기존 상태(default · past-day · past-week-day · future-day · missed)에서 목표별 예정 수가 모두 1 이상이라 「없음」이 나오지 않음(measure 로 확인). 요일 띠 · 목표 합계와 어긋나지 않게 만들려면 모의 데이터 구조를 바꿔야 해 이번에는 건드리지 않음. 코드 · 타입 경로는 그대로
- 같은 원인: 해당 없음 (fix-list 가 아닌 승인된 설계 반영)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음 — 완료 근거 아님. 눈으로 못 본 것: chevron 색 · 점 모양
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture 9/9 PASS (238/238장 · 코드 해시 sha256:07b9d480a4062f5e6126a47502ba226b1c7880f22d48a196f1f84a7534e1ce8b)
- 기능별 보기: npm run captures:by-screen → 238장 재생성
- 재작업: 0

## 라운드 7 · 2026-12-16 · fix-list 아닌 사용자 탐색 2회차(flow-walkthrough 회차 2) 수정 (G3 재승인 sha256:af4012f11ea9 뒤)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 새 문구 키 연결: week-plan tray-past-note-far(두 주 이상 지난 주) · month-view day-preview-sheet rate-future · count-future(앞날 미리 보기)
- wk 별 처리:
  | id | 처리 | 한 일 · 증거 |
  |---|---|---|
  | wk-24 | 수정 | 요일 띠에서 날짜를 고르면 바뀐 날짜 제목(h1)으로 scrollIntoView(reduced-motion 이면 즉시) + 초점. design-rules 2절 순서는 그대로. src/screens/today/index.tsx · app.css(h1 focus). 확인(Playwright · 참고): mobile 360×800 [past-day-tab] 클릭 뒤 scrollY 64 · h1 "12월 14일 월요일" 위쪽 16 · 초점 H1 |
  | wk-32 | 수정 | 목록 % 를 오늘 「이번 주 목표별」과 같은 기록(missed 없는 기본 세계 · world.goalSummaries(TODAY,{missed:false}))에서 계산. 예정 0 은 0 대신 null → 링 안 「없음」 · 「이번 주 예정 없음」. 목표 없음 시나리오 전용 0 고정(zeroRates) 제거. 확인(Playwright · 참고): 오늘 러닝 2/7 29% · 목록 러닝 29% · 영어 50% · 독서 29% 일치 · 새 목표 「없음」. 한계: week-plan · 월간은 놓친 칸이 보이는 세계(missed 기본 true)라 같은 날 오늘 default 와 완료 수가 다를 수 있음 |
  | wk-48 | 수정 | SEED 토스트 영역이 inline style 로 `--snackbar-region-offset` 을 덮어써 탭 바 높이가 반영되지 않았음 → AppNav 가 `.toast-region` 의 bottom 을 탭 바 높이 + x3 로 직접 올림. 증거: design/04-build/evidence/wk2-48--today--default--save-failed-toast@mobile--after.json — 토스트 y 724 → 640(끝 708) · 탭 바 위 끝 728 → 토스트 아래 끝 708 < 탭 바 위 끝 728 (before: wk2-48--…--audit.json) |
  | wk-49 | 수정(문구 반송) | 요일 지정 반복에서 요일 0개면 [저장] 비활성. 새 체크리스트는 오늘 요일을 미리 골라 둠(계약 form-save-error 열기 단계가 요일을 고르지 않아 필요). 사유 문구 키가 content.json 에 없어 지어 넣지 않음 — 키가 생기면 자동으로 보이게 `has()` 로만 연결. 확인(Playwright · 참고): 요일 해제 → 저장 비활성, 선택 → 활성 |
  | wk-50 | 수정 | 다시 시작 시 지난 목표 기록의 세부목표 · 체크리스트를 새 목표에 복사(모의 서버 src/mocks/api.ts restart). 반복은 지난 기록 총 횟수 ÷ 주 수의 주 횟수(요일 미정 → 주간 계획 트레이로). 확인(Playwright · 참고): 토익 다시 시작 → 상세에 세부목표 2개 · 체크리스트 3개 |
  | wk-14 | 반송(structure-builder) | 삭제 성공 토스트를 실제 성공 뒤로 옮기면 계약의 `deleted-toast` 열기 단계(item-menu → item-delete, 첫 요청은 모의 실패)에서 성공 토스트가 뜨지 않아 capture FAIL. screens.json deleted-toast 열기에 `toast-action-button`(다시 시도) 단계를 더해야 함(moved-toast 와 같은 방식). 계약 바뀌면 구현함. 코드는 그대로(옛 동작) |
  | wk-45 | 수정 | 화면이 바뀌면 보이는 제목(h1 · mobile 탭 화면은 머리 제목)으로 초점 — 눌렀던 탭 링크에 초점이 남아 있어도 이동. src/App.tsx. 확인(Playwright · 참고): 주간 계획 B:주간 계획 · 목표 B:주요목표 · 돌아보기 B:돌아보기 · 설정 H1:내 정보 |
  | wk-47 | 수정 | [체크리스트 추가] · [세부목표 추가] 높이 44. 증거: evidence/wk2-47--goal-detail--default@{mobile,tablet}--after.json — 32 → 44 · 36 → 44 |
  | wk-51 | 수정 | 놓친 일 행에서 버튼을 한 묶음(.missed-acts)으로 두고 이름 칸 기준 폭을 줄 바꿈 기준으로 — 이름이 먼저 꺾이지 않고 버튼이 아래 줄로. 증거: evidence/wk2-52--today--missed@mobile--after.json — 「스트레칭 10분」 한 줄(폭 90.9 · 높이 22) |
  | wk-52 | 수정 | [했어요] · [옮기기] SEED neutralWeak 유지 + small → 높이 44, 면 흰색(gray-00) · 1px yellow-700 테두리. 증거: 같은 파일 — 높이 32 → 44 · 면 rgb(253,239,185) → rgb(255,255,255) · 면↔행 바탕 1:1 → 1.15:1. 테두리 yellow-700(#9b7821) ↔ 행 바탕 약 3.6:1 은 계산값(measure 에 테두리 항목 없음 · 참고) |
  | wk-53 | 수정 | 두 주 이상 지난 주 트레이 안내에 새 키 tray-past-note-far 연결 (바로 앞 주는 tray-past-note) |
  | wk-54 | 수정 | 월간 미리 보기 앞날: rate-future · count-future(「예정 n개」)로 오늘 화면과 같은 표기 |
  | wk-55 | 수정(모의 데이터) | 지난 주 기록을 주마다 다르게(world.ts PAST_MISSED) · 목표 기간 밖 날짜에는 그 목표 블록 없음. 확인(Playwright · 참고): 12/7주 20/20 100% · 11/30주 12/19 63% · 11/23주 3/6 50% |
  | wk-56 | 수정(모의 데이터) | 목표 없음 시나리오로 시작했으면 샘플 목표를 보이지 않음(db.startedEmpty). 확인(Playwright · 참고): 목표 만든 뒤 목록에 「수영 배우기」 하나 |
  | wk-57 | 수정 | 놓기 시트 시간 입력에 보이는 라벨(기존 키 place-sheet.time-toggle). PlaceSheetPanel · week-plan 모바일 시트 |
- 같은 원인: wk-48 → 토스트 자리는 한 곳(AppNav)이라 모든 탭 화면 공통 · 함께 고침: 전 화면. wk-47 → 같은 원인(SEED xsmall/small 높이 < 44) 목록만: today · month-view · week-plan 의 `.today-chip`(xsmall 32) src/screens/today/index.tsx:183 · month-view/index.tsx:80 · week-plan/index.tsx:401 — 이번 지적 범위 밖이라 안 고침 · goal-list `[주요목표 추가]`(small 36) src/screens/_shared/goals.tsx:191 · review `[주 선택]`(small) review/index.tsx:89 — 같은 이유로 목록만. wk-24 → 같은 원인 없음 (날짜 고르는 다른 곳 month-view 는 시트 · 2단으로 제목이 같은 화면 안)
- 검사 때문에 바꾼 값: 없음 (검사 실패로 바꾼 설계 값 없음. 단, form-save-error 열기 단계 때문에 새 체크리스트에 오늘 요일을 미리 고름 — 위 wk-49)
- 반송·질문:
  - ux-writer: goal-detail checklist-form-sheet 요일 0개 비활성 사유 키 — 제안 `screens.goal-detail.default.checklist-form-sheet.days-required-reason` (예: 요일을 하나 이상 고르면 저장할 수 있어요 · 요일 지정일 때) · 추가되면 코드가 자동으로 보여 줌
  - structure-builder: wk-14 — screens.json goal-detail deleted-toast `open.steps` 에 `toast-action-button` 추가 (위 표)
  - rules-builder: 없음
- 자체 확인(참고): 위 Playwright 조작 확인은 참고 · 증거는 evidence/ 파일. 캡처 이미지는 눈으로 보지 않음. 못 본 것: 놓친 일 행 버튼 모양 · 토스트와 탭 바 사이 간격의 모양
- 증거(measure): evidence/wk2-48--today--default--save-failed-toast@mobile--after.json · wk2-52--today--missed@mobile--after.json · wk2-47--goal-detail--default@mobile--after.json · wk2-47--goal-detail--default@tablet--after.json (before 는 회차 2 의 wk2-*--audit.json 값 인용 · before 파일 이름 규칙이 달라 compare 항목 없음)
- 기능별 보기: npm run captures:by-screen → captures-by-screen 238장 재생성
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens 7/7 PASS · lint-code-copy 1/1 PASS · check-coverage 8/8 PASS · capture 9/9 PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:ac3c409e1f568bf2aa51ad529648a4d6285ff3036676e904286064f41e341499)
- 재작업: 1 (capture FAIL 1회 — wk-49 비활성이 form-save-error 열기를 막음 → 오늘 요일 미리 선택)

## 라운드 8 · 2026-12-16 · fix-list 아닌 P5 수정 라운드 마무리 (G2 재승인 sha256:23de38cb9642 · G3 재승인 sha256:c6262a868955 뒤)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | 항목 | 처리 | 한 일 · 증거 |
  |---|---|---|
  | 1 머리·탭 바 높이 | 수정 | app.css — `.app-head-top` min-height x11(44) · `.app-tabbar` 위아래 padding x1 · `.nav-tab` min-height x1*13(52) · mobile 아이콘 x6(24) · 라벨 t2 유지 · tablet(≥640) 레일은 min-height x14 · 아이콘 x7(28) 그대로 · `.app-page` 아래 여백 x1*22 → x1*15(탭 바 60) + safe-area + x6. 증거(after): evidence/r8-1--today--default--save-failed-toast@mobile--after.json — 머리 높이 56(전 68) · 탭 바 60(전 72) · 탭 터치 높이 52(≥44) · 토스트 y652 높이68 → 아래 끝 720 < 탭 바 위 끝 740 (AppNav 가 탭 바 높이를 그대로 내보내 토스트 bottom 이 새 높이를 따름). 오늘 첫 화면: evidence/r8-1c--today--default@mobile--after.json — 체크 행 5개가 탭 바 위 끝(740) 안에 완전히 보임(마지막 끝 713). before 는 앞 라운드 값(머리 68 · 탭 바 72 — wk2-48 audit 시점 CSS)을 인용 · 이번 라운드 before 측정 파일은 없음 |
  | 2 제목 초점 테두리 | 수정 | src/App.tsx — 마지막 입력이 키보드일 때만 초점 테두리가 보이게: 마우스·프로그램 이동이면 제목에 `data-pointer-focus` 를 달고 app.css 끝의 규칙이 outline 을 없앰(키보드 이동이면 속성 제거 → 기존 :focus-visible 테두리). 확인(Playwright · 참고): month-view?state=empty · today?state=default 에서 초점 B · H1 의 outline-style none |
  | 3 wk-14 | 수정 | goals.tsx removeItem — 삭제 요청이 성공한 뒤에만 deleted-toast (실패면 되돌리고 delete-failed-toast). 되돌리기는 복원 요청 뒤 다시 불러옴. routes.json goal-detail deleted-toast overlays 를 screens.json 계약 그대로(item-menu-button → item-delete-button → toast-action-button · waitFor deleted-toast). check-coverage PASS · capture 겹침 102/102 |
  | 4 wk-49 문구 | 확인 | days-required-reason 키가 content.json 에 들어와 있고 goals.tsx(체크리스트 시트 · `has()` 로 연결)에서 비활성 사유 줄로 이미 이어짐 — 코드 변경 없음 |
  | 5 버튼 44 | 수정 | app.css — `.app-shell .today-chip` · `.app-shell .touch-44` 높이 x1*11(44). today-chip(today · month-view · week-plan 공통 class) · 목록 [주요목표 추가](goals.tsx) · 돌아보기 [주 선택](review). 증거(after): evidence/r8-5a--today--past-day@mobile--after.json 높이 44(전 32) · r8-5d--goal-list--default@mobile--after.json 44(전 36) · r8-5e--review--default@mobile--after.json 44(전 36). 시각 높이도 44 로 커짐(터치만 확장하지 않음). month-view · week-plan 의 today-chip 은 같은 class 라 같은 규칙 — 그 두 화면은 chip 이 뜨는 상태(다른 달 · 지난 주)를 여는 routes 줄이 없어 직접 잰 파일 없음 |
- 같은 원인: 버튼 높이 → 함께 고침: today · month-view · week-plan today-chip · goal-list 주요목표 추가 · review 주 선택. 목록만: start `.back-btn`(small · src/screens/start/index.tsx:315) — 지적 범위 밖 · today [했어요]·[옮기기]는 앞 라운드에서 44 로 고침
- 검사 때문에 바꾼 값: 없음 (.touch-44 가 SEED 높이에 밀려 36 으로 측정돼 선택자를 `.app-shell` 아래로 올린 것은 검사가 아니라 측정 확인에 따른 구현 수정)
- 반송·질문: 없음
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음 — 완료 근거 아님. 못 본 것: 줄어든 탭 바 안 아이콘 24 · 라벨 모양
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture 9/9 PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:f5de991a470d4e21b12237dd6b9bd09d7e993e2406ab80a0290fe9bcd20e31ce)
- 기능별 보기: npm run captures:by-screen → 238장 재생성
- 재작업: 1 (capture 1회차는 창이 절전돼 ERR_NETWORK_IO_SUSPENDED 로 133/238 만 찍힘 — 코드 문제 아님 · 같은 코드로 다시 돌려 PASS)

## 라운드 9 · 2026-12-16 · P5 수정 라운드 (탐색 3회차 Minor 4건 wk-58 ~ wk-61 · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | 항목 | 처리 | 한 일 |
  |---|---|---|
  | wk-59 | 수정 | app.css `main h1:focus { outline: none }` 를 `main [tabindex="-1"]:focus-visible` 테두리 규칙으로 바꿈. 새 src/lib/focus.ts 가 keydown 때 모든 `data-pointer-focus` 를 지움 → 첫 진입(마우스·프로그램)에서 붙은 숨김이 키보드 이동에서 풀림. 마우스·프로그램 이동은 그대로 data-pointer-focus 로 테두리 없음(캡처에 테두리 안 남음). 확인(Playwright · 참고): 키보드로 탭 [목표] Enter → 제목 B outline solid · 마우스 이동 → H1 outline none |
  | wk-60 | 수정 | (1) mobile 목표 상세: 본문 h1 이 없으면 0.4초 뒤 머리 제목(.app-brand b)으로 초점(App.tsx → focus.ts focusHeadingSoon). (2) [오늘] 칩 — today · month-view · week-plan 세 곳 모두 누르면 focusHeadingSoon(제목으로). (3) tablet 주간 계획 칸 [닫기] · ESC — 연 트레이 항목(`data-tray-id`) · 블록(`data-block-id`)으로 복귀. (4) 탈퇴 3/3 도착 시 `.state-art-title` 로 초점. (5) 온보딩 직접 추가 [빼기] — 다음(없으면 이전) 항목 [빼기], 하나도 없으면 입력 칸. 확인(Playwright · 참고): 목표 상세 B · 칩 뒤 H1 · tray-item t1 · grid-block · 탈퇴 H2 로 초점. (5)는 코드만 · 조작 확인 못 함 |
  | wk-61 | 수정 | AppNav 를 `part="rail"`(본문 앞) · `part="bar"`(본문 뒤)로 나눠 AppShell 이 각각 놓음 — CSS order 는 그대로라 보이는 배치 변화 없음. 확인(Playwright · 참고): Tab 순서 본문 → 요일 띠 → 탭 바 4개 → 문서 끝(브라우저 밖 1회) → 머리 아바타 → 본문 |
  | wk-58 | 수정 | 시트(Sheet)가 열려 있는 동안 브라우저 기록 한 칸을 쌓고(router.tsx pushSheetEntry) 뒤로 가기는 맨 위 시트만 닫음. 버튼·ESC·딤으로 닫으면 쌓은 칸을 되감음(router 가 그 pop 은 무시). 시트 위에서 다른 화면으로 옮기면 그 칸을 목적지로 교체(replaceState). 계약 변경 없음. 확인(Playwright · 참고): mobile 목표 추가 시트 → 이름 입력 → 뒤로 → 시트만 닫히고 /goal-list 유지 · 초점 [주요목표 추가] · ESC 로 닫은 뒤 뒤로 → /today. **한계**: 닫힌 폼은 다시 열 때 값을 비우는 기존 동작(GoalForm 등 open 시 초기화)이라 뒤로로 닫은 뒤 다시 열면 입력값은 비어 있음 — ESC·딤 닫기와 같은 동작 · 값 보존은 폼마다 초기화 규칙을 바꿔야 해 이번엔 안 함 |
- 같은 원인: wk-60 → 눌린 자리가 사라져 초점이 body 로 떨어지는 모양 · 함께 고침: today · month-view · week-plan [오늘] 칩, 시트 닫기 복귀(week-plan tablet), 직접 추가 빼기, 탈퇴 done. 목록만: start 입력 단계의 다른 항목 삭제 버튼 — 없음(DirectRow 한 곳). wk-58 → 모든 시트는 lib/sheet.tsx 한 곳이라 12종 함께 처리. wk-61 → AppShell 한 곳이라 탭 화면 전체
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 위 Playwright 조작 확인은 참고 · 캡처 이미지는 눈으로 보지 않음. measure 증거 없음(수치 지적 아님)
- 기능별 보기: npm run captures:by-screen → captures-by-screen 재생성
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens 7/7 PASS · lint-code-copy 1/1 PASS · check-coverage 8/8 PASS · capture 9/9 PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:ef0ee97b19480d6f37e78288913c991c5f4ddf31798aaa2acf32d2e43331ccfd)
- 재작업: 0

## 라운드 10 · 2026-12-16 · P5 수정 라운드 4 (사용자가 「한 라운드 더」 선택 · review.json round 3 미해결 Major 6건 + 사용자 지적 1건 · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | 항목 | 처리 | 한 일 · 증거 |
  |---|---|---|
  | rv-16 | 수정 | app.css — 오류 상자 아이콘을 진한 원(--tint red-800) + 면색 !(red-200)로: 아이콘 ↔ 면 대비 1.14 → 4.8:1. 폼 시트(FormSheet → Sheet `form`)는 mobile 에서 min-height 76dvh 로 입력칸 · 오류 상자 · 저장 버튼이 겹치지 않게. 증거: evidence/rv-16--withdraw--withdraw-error@mobile--after.json (원 픽셀 rgb(202,29,19) ↔ 면 rgb(253,231,231) 4.8:1) · rv-16--goal-list--form-save-error@mobile--after.json (시트 높이 608 · 오류 상자 y599) |
  | rv-31 | 수정 | `.seed-skeleton::after` 를 !important 로 animation · background-image · content 모두 끔(SEED `--tone_neutral:after` 가 뒤에서 이겨 흐름이 남아 있었음). 틀: SkeletonRows 에 grid · text 패널 추가 → month-view(7열 격자) · week-plan(격자) · terms(글 줄). tablet 은 today · review 두 칸 · goal-list · goal-detail 2단(x1×96 + 나머지) · start 패널 폭 x1×120. 증거: rv-31--today--loading@mobile--after.json (면 rgb(251,220,101) · 흰 바탕 1.35:1). **못 한 것**: tablet 탭 화면 loading 에 화면 머리 제목 없음 · today tablet 은 두 칸 배치 근사(ring 줄 전폭 + 두 칸) · past-goals tablet 2단은 sk-goals 가 공유라 근사 — 목록으로 남김 |
  | rv-42 | 수정 | today toggle 실패 때 반대 계산 대신 낙관적 갱신 전 기록(`before`) 한 출처로 링 · 목록 · 요일 띠 · 목표별을 함께 되돌림. 확인은 코드만 — Playwright 로 실패 뒤 숫자 맞춤은 못 돌림(참고) |
  | rv-44 | 수정 | 링 값 100 이면 `lab-wide`(mobile): 숫자 t7 · % t3. 증거: rv-44--today--all-done@mobile--after.json — 라벨 폭 57.6 → 48.5 (링 안쪽 약 54 안) · 글자 24 → 20px |
  | rv-46 | 수정 | review.default: `.rv-cta` mobile sticky(탭 바 위) — 주 버튼 y 846 → 684(끝 740 < 800). week-planned: mobile 에서 요약 카드 바로 아래로 주 버튼 든 카드를 올림(order) — 버튼 y 1099 → 545. 증거: rv-46--review--{default,week-planned}@mobile--after.json |
  | rv-48 | 수정 | settings · terms · withdraw error 에 SubHeader(뒤로 + 제목) 추가. 증거: rv-48--{settings,terms,withdraw}--error@mobile--after.json (머리 y20 높이 48 · 제목 h1) |
  | 사용자 지적 | 수정 | goal-list `.gl-cards` 행 사이 간격 0 → x2. 증거: evidence/gap-gl--goal-list--default@{mobile,tablet}--{before,after}.json — mobile 카드 y 178/269/360 → 178/277/376 · tablet 150/241/332 → 150/249/348 (간격 0 → 8) |
  | Minor | 못 고침(목록) | rv-19 · 21 · 22 · 29 · 34 · 35 · 43 · 45 · 47 · 49 · 50 · 51 · 52 · 53 · 54 · 55 · 56 · 57 — 이번 라운드는 Major 6건 + 간격에 집중. 52 는 문구 키가 필요(ux-writer) · 34 · 51 는 모의 데이터 세계 통일 · 나머지는 코드 가능하나 시간상 미착수 |
- 같은 원인: rv-16 → 오류 상자 셋(form-error · wd-error · wd-warning) 공통 CSS 로 함께. rv-31 → 모든 SkeletonRows 사용처 공통. 간격 → 3절 적용 목록 확인: today `.rows` x2 · goal-rows x2 · gd-checks x2 · st-list x2 · rv-goals x2 · tray 해당 없음 — 0 인 곳은 `.gl-cards`(고침, goal-list · past-goals 공통) 한 곳뿐. 목록만: goal-detail 세부목표 카드 사이 `.gd-subs` gap x3(규칙 x2와 다름 · 0은 아님) src/styles/app.css:`.gd-subs` · month-view 날 목록 `.day-rows` gap x4(규칙 x2와 다름 · 0은 아님)
- 검사 때문에 바꾼 값: `.rv-cta` bottom `var(--snackbar-region-offset, …)` → `calc(var(--seed-dimension-x1) * 15 + env(safe-area-inset-bottom))` (lint-tokens: 런타임 변수가 SEED 토큰 목록에 없음)
- 반송·질문: 없음 (rv-52 는 ux-writer 확인 필요 — Minor)
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음. before 측정: 간격(gap-gl)만 수정 전 파일 있음 · 나머지는 auditor 의 `--audit` 파일(rv-*--audit.json)을 수정 전 값으로 인용(내 before 파일 없음)
- 기능별 보기: npm run captures:by-screen → 238장 재생성
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (238장 · 코드 해시 sha256:beb80e0f795e75d7fc6f95321a3440fce7c6447543087daab6428e412d9f1fee)
- 재작업: 2 (lint-tokens 1회 FAIL · build 타입 오류 1회)

## 라운드 10 추가 · 2026-12-16 · 행 사이 간격 x2 맞춤 (코디네이터 전수 측정 · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리: app.css `.gd-subs`(goal-detail · past-goals 세부목표) gap x3 → x2 · `.day-rows`(start 요일 고르기 단계 week-days 의 날 묶음 목록) gap x4 → x2
- 반송 · 확인 필요: 지시는 `.day-rows` 를 month-view 날 미리 보기 시트 안 목록이라 했으나 코드상 `.day-rows` 는 **start 화면 week-days 단계**(src/screens/start/index.tsx:498)에만 쓰임. month-view 시트 목록은 `.rows rows-plain`(gap x2)로 이미 8 — 재측정으로 확인. 따라서 month-view 는 바꾸지 않음 · start 의 `.day-rows` 를 x2 로 바꿈
- 증거(measure):
  - gap-gd → evidence/gap-gd--goal-detail--default@mobile--{before,after}.json · @tablet 도 동일: 세부목표 카드 사이 12 → 8 (둘째 카드 y 274 → 270 · 목록 높이 525 → 513 · tablet y 246 → 242)
  - gap-day → evidence/gap-day--start--week-days@mobile--{before,after}.json: 날 묶음 안 행 사이 16 → 8 (둘째 행 y 298 → 290 · 목록 높이 164 → 156)
  - gap-mv → evidence/gap-mv--month-view--default--day-preview-sheet@mobile--{before,after}.json: 바뀐 값 0 · 행 사이 8 그대로(y 538 · 600 · 높이 54)
- 같은 원인: `gap` 이 규칙(x2)과 다른 목록 — src/styles/app.css 의 gap x3 · x4 목록 전수는 이번 지시 두 곳만. 다른 화면(today 등) 영향: .gd-subs 는 goal-detail · past-goals 만, .day-rows 는 start 만 쓰므로 없음(Grep 으로 사용처 확인)
- 검사 때문에 바꾼 값: 없음
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음
- 기능별 보기: npm run captures:by-screen → 238장 재생성
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens 7/7 PASS · lint-code-copy 1/1 PASS · check-coverage 8/8 PASS · capture 9/9 PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:3faa57e008aa5be5edd5a9a3a2c29658e5dc2daeb01fa0f610181ef38cdae312)
- 재작업: 0

## 라운드 11 · 2026-12-16 · P5 수정 라운드 5 (사용자가 라운드 4 FAIL 뒤 「한 라운드 더」 선택 · review.json round 4 rv-58 · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- fix-list: rv-58 → 수정 (tablet goal-list · goal-detail 넘침 · mobile start 폭 · tablet 탭 화면 제목)
- 처리:
  | 항목 | 한 일 |
  |---|---|
  | rv-58-1 | app.css 의 `.sk-goals, .sk-detail` 2단 규칙을 지움 — 왼쪽 목록 · 오른쪽 상세가 각각 이미 `.gl-split`(x1×96 + 1fr) 안에 들어가는데 그 안 스켈레톤이 또 2단이 돼 오른쪽 패널이 폭 34 로 밀려 화면 밖으로 넘쳤음. 지금은 default 와 같은 2단 한 겹. past-goals tablet 로딩도 `.gl-split` 으로 감쌈(목록 스켈레톤 + 상세 스켈레톤) |
  | rv-58-2 (start) | `.start-loading .skeleton-rows { width: 100%; justify-self: stretch }` — mobile 에서 `justify-items: center` 때문에 폭 78 로 접히던 것 · tablet 은 기존대로 x1×120(규칙은 `.plain-shell.start .start-loading .skeleton-rows` 로 좁힘) |
  | rv-58-3 | shell.tsx 에 `SkeletonScreen`(default 와 같은 제목 h1) 추가 → today(날짜 제목 · mobile 도 default 가 본문 h1) · week-plan(+ `wide` 로 default 와 같은 좌우 여백) · review · month-view · goal-list · past-goals 의 loading 에 사용. tablet 은 `h1-tab`, mobile 은 머리가 제목이라 숨김 |
- 증거:
  - rv-58 goal-list.loading@tablet → evidence/rv-58--goal-list--loading@tablet--before.json · --after.json : 오른쪽 패널 x 504 폭 34 → x 504 폭 284 (오른쪽 끝 788 ≤ 820 · 왼쪽 패널 x 96 폭 384 · y 44 → 100 = 제목 아래) · h1 "주요목표" 새로 y 40
  - rv-58 goal-detail.loading@tablet → --before.json · --after.json : 세 패널 폭 384/34/(밖 x 912) → 284/284/284 (x 504) · 높이 첫 패널 274 → 130
  - rv-59 start.loading@mobile → evidence/rv-59--start--loading@mobile--before.json · --after.json : 패널 폭 78 → 320 · x 141 → 20
  - 탭 화면 제목(수정 후만 · 수정 전은 audit 기록에 h1 없음): evidence/rv-58t--{today,week-plan,review,month-view,past-goals}--loading@tablet--after.json — h1 "12월 16일 수요일" · "주간 계획" · "돌아보기" · "월간 보기" · "지난 목표" 각 높이 32 · 글자 24px · 대비 14.18:1 안팎. 과거목표 목록 패널: evidence/rv-58p--past-goals--loading@tablet--after.json (x 96 폭 384 · 오른쪽 x 504 폭 284)
- 같은 원인: 2단 규칙 중복 → goal-list · goal-detail · past-goals 의 tablet 로딩 모두 함께 고침. 전수 확인(Playwright · 모든 화면 loading · documentElement.scrollWidth): mobile 360 / tablet 820 에서 start · today · week-plan · goal-list · goal-detail · month-view · review · past-goals · settings · withdraw · terms 11화면 × 2 = 22칸 전부 scrollWidth = 화면 폭(넘침 0) · 높이는 tablet 전부 1180(1946 아님) · mobile today 1002 · goal-list 874 · goal-detail 946 · review 946 · past-goals 874 · 나머지 800. 목록만: 없음. (notice 는 routes.json 에 loading 상태 없음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: today 로딩 제목은 `dateLong(TODAY)`(앱 상수) — 사용자가 날짜를 골라 들어온 뒤 새로 불러오는 경우 제목이 오늘 날짜로 보임(default 의 선택 날짜와 다를 수 있음)
- 자체 확인(참고): 캡처 이미지는 눈으로 보지 않음. 남은 Minor 17건은 범위 아님(손대지 않음)
- 기능별 보기: npm run captures:by-screen → 238장 재생성
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture 9/9 PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:29f11f7546abee48b3432bd381514fc8fc71ecbfb64a0964c5723d8086311894)
- 재작업: 0

## 라운드 12 · 2026-12-16 · G5 승인 뒤 다듬기 (review.json round 5 open Minor · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | rv | 처리 | 한 일 · 증거 |
  |---|---|---|
  | rv-19 | 수정 | `useDraftKeep`(lib/forms.tsx) — 주요목표 · 세부목표 · 체크리스트 폼은 뒤로 가기 · ESC · 바깥 누름으로 닫아도 같은 대상을 다시 열면 입력값 유지, 저장 성공 때만 초기화. week-plan 놓기 시트(mobile 시트 · tablet 패널)는 같은 트레이 칸을 다시 열면 고른 날 · 시간 유지(시간 입력은 부모 상태로 올림), 「닫기」 · 놓기 성공 때 초기화. 직접 확인: goal-list 폼에 이름 입력 → ESC → 다시 열기 「임시 목표」 유지 · 저장 성공 뒤 다시 열면 빈 값. past-goals restart-form 은 상태가 부모에 있어 이미 유지됨. today 다시 배치 시트 · settings week-start 는 입력값이 없는 고르기 시트라 해당 없음. 취소 버튼이 없어 「명시적 취소」는 tablet 놓기 패널 닫기만 |
  | rv-21 | 수정 | `.sheet-actions` 가 SEED Dialog 푸터(flex column)에 밀려 세로로 쌓이던 것을 `.seed-dialog__footer.sheet-actions` 로 가로 두 칸 고정 · 로그아웃 다이얼로그 버튼 크기 medium → large. 삭제 확인과 같은 배치 |
  | rv-22 | 수정 | 더보기 메뉴 폭 240 → 112(`.seed-menu__content.more-pop`, 글자 폭 · 최소 x1×28). goal-list 메뉴가 다음 카드 이름을 더는 가리지 않음(직접 캡처 확인 · 링 일부는 겹침). 증거 evidence/rv-22--goal-list--default@mobile--after.json. 팝오버는 본래 위에 뜨는 것이라 완전히 안 가리게는 못 함 |
  | rv-29 | 수정 | 처리 중 버튼 앞 돌림 고리(CSS `[data-loading]::before`) · 탈퇴 확인 체크박스는 disabled 대신 값 유지(처리 중엔 누름 무시 · pointer-events 없음)라 체크 표시가 남음 · 누르지 못함은 기존 aria-busy 유지. 증거 evidence/rv-29--withdraw--submitting@mobile--after.json |
  | rv-54 | 수정 | 위험 버튼 면 한 가지(`--seed-color-bg-critical-solid`) — SEED 가 loading · hover 에 깔던 pressed 면(rgb(202,29,19))을 막음(누르는 순간 :active 만 pressed). 증거 submitting after: 면 rgb(202,29,19) → rgb(250,52,44) · withdraw-error rgb(250,52,44) (evidence/rv-54--withdraw--withdraw-error@mobile--after.json) |
  | rv-34 | 수정 | mocks/data/world.ts 기본 세계를 「놓친 일 처리 뒤」로(`flags.missed === true` 일 때만 14 · 15일 놓침 · today.missed 만 true). today.default · all-done · past-day · week-plan · month-view · review 모두 월 · 화 3/3. 증거: evidence/rv-45--today--all-done@mobile--after.png 의 주 띠 3/3 3/3. today.missed 는 상태 자체가 「놓친 일 있음」이라 2/3 (의도) |
  | rv-35 | 수정 | today reschedule-sheet 날짜 칸 아래 이유 줄(기존 키 `screens.today.missed.reschedule-sheet.past-day-reason`) · tablet 놓기 패널에 항상 보이는 안내(`common.reason.past-day-place`, PlaceSheetPanel `note`). 「오늘이 비활성일 때 사유 문구」는 새 키가 필요해 하지 않음 |
  | rv-43 | 수정 | focus.ts 전역 `focusin` — 마지막 입력이 키보드가 아니면 `data-pointer-focus` 를 달고 CSS 가 초점 테두리를 숨김(시작 단계 제목 · withdraw.done · 첫 진입). 키보드 입력 뒤엔 보임 |
  | rv-45 | 수정 | `.row-tx` block + `strong` inline(slice)로 취소선 배경이 줄마다 그어짐(애니메이션 0→100% 유지). 증거 evidence/rv-45--today--all-done@mobile--after.json · png: 「영어 단어 20개 외우기」 두 줄 모두 취소선 |
  | rv-47 | 수정 | `.brand-btn` hover · loading 때도 `--seed-color-bg-brand-solid` 유지(눌림만 pressed) — 오류 뒤 올리브빛 평면 제거 |
  | rv-49 | 수정 | WeekGrid: 같은 요일 · 같은 시각 칸의 둘째 이후 블록을 비스듬히 겹쳐 쌓음(PlanBlock `stack` · `data-stack` 1~3) |
  | rv-50 | 수정 | theme.css: 선택 원 · 굵은 글자는 시작 · 끝(`data-range-start/end`)에만, 사이 날짜는 SEED 범위 면만. 직접 캡처 확인 |
  | rv-51 | 수정 | `goalListApi({ blank })` — goal-detail.empty 에서 목록의 g1 달성률도 null |
  | rv-53 | 일부 | `.state-art-desc/title` word-break keep-all · text-wrap balance. **못 한 것**: 「없음」 앞 라벨은 문구 키가 필요 → 반송(ux-writer) |
  | rv-56 | 수정 | tablet `.td-missed` order -1 — 「오늘 할 일」 제목 위 별도 구역. 측정: 놓친 일 y 296 · 오늘 할 일 제목 y 647 |
  | rv-57 | 수정 | rv-43 의 전역 focusin 규칙으로 시트를 닫은 뒤 복귀 초점도 마우스 · 프로그램 이동이면 테두리 없음 |
  | rv-60 | 수정 | tablet 탭 화면 empty · error 를 SkeletonScreen(h1-tab) 으로 감쌈: today(not-started · empty · error) · week-plan · goal-list · month-view.error · review · past-goals. 측정(820): today · week-plan · goal-list · review · past-goals 의 empty · error 10칸 모두 main h1 y40 높이 32 |
  | rv-52 | 제외 | 지시대로 ux-writer 키 추가 뒤 연결 |
- 같은 원인: 위험 버튼 pressed 면 → 모든 criticalSolid(삭제 · 로그아웃 아님 · withdraw · 삭제 확인) 공통 CSS. 폼 초안 → 세 폼(goal · sub · checklist) 함께. 선택 원 → 모든 period-calendar 공통. 목록만: 없음
- 이전 라운드 회귀 확인(직접 Playwright): 모바일 머리 56 · 행 간격 8 · 오늘 첫 화면 체크 행 5개 · 로딩 가로 넘침 0(11화면 × 2 크기) · 탭 바 항목 52(바 60 CSS 미변경)
- 검사 때문에 바꾼 값: app.css 플레이스 블록 쌓기 `var(--stack)` → `data-stack` 속성별 규칙 (lint-tokens: SEED 토큰 목록에 없는 변수)
- 반송·질문: ux-writer: rv-53 「없음」 앞 라벨(무엇이 없는지) 키 · rv-35 오늘이 비활성일 때 사유 문구 키 · rv-52(제외)
- 자체 확인(참고): 메뉴 · 달력 · 취소선 캡처를 눈으로 확인. 증거는 evidence/ 파일
- 기능별 보기: npm run captures:by-screen → 238장
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(7/7) · lint-code-copy PASS · check-coverage FAIL(7/8 — 내 변경이 아니라 ux-writer 의 content.json 키 추가 2개 `today.past-week-day.goal-summary-label-day` 로 G3 artifactsHash 불일치 · 재승인 필요) · capture PASS (238장 · 겹침 102/102 · 코드 해시 sha256:1495fea7a7dd4c687ac59ec699790816b5ec878256b028ef067c89f78db16b8c)
- 재작업: 1 (lint-tokens 1회 FAIL)

## 라운드 13 · 2026-12-16 · G5 뒤 다듬기 — 새 문구 연결 (G3 재승인 sha256:2d6010b6eaee · 설계 파일 변경 없음)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | rv | 처리 | 한 일 |
  |---|---|---|
  | rv-52 | 수정 | today 목표별 달성률 구역 제목 — past-week-day 에서 바로 앞 주면 `screens.today.past-week-day.goal-summary-label-day`, 2주 이상 지난 주면 `…goal-summary-label-range`({range} = `weekRangeText` — 같은 달 `common.week.range-same-month` · 다른 달 `common.week.range`). 보이는 글 · 낭독 제목 모두 같은 h2. 새 helper `weekRangeText`(lib/dates.ts) |
  | rv-53 | 수정 | GoalCard 링 아래 설명(rateCaption)이 예정 없음(rate null)일 때 `common.rate-none.label-plain` 「예정된 일 없음」으로 바뀜(링 안 「없음」 + 아래 라벨). 직접 측정(goal-list · 설명 폭 63): mobile 360 카드 337 안 · 이름 폭 116 · tablet 820 · scrollWidth 넘침 0. 낱말 꺾임(keep-all · balance)은 라운드 12 처리 그대로 확인 |
  | rv-35 | 반송 | 키 3개 연결 안 함 — 실제 비활성 조건이 가정과 다름. today reschedule-sheet 「오늘」 칸 비활성 = 없음(`ok = d >= data.today` 라 오늘은 항상 선택 가능, 비활성은 지난 날뿐) · week-plan 놓기 시트(place 모드)도 `selectable = d >= today` 뿐이라 오늘 칸은 비활성이 되지 않음. 「오늘」이 이미 놓인 일 때문에 비활성이 되는 곳은 week-plan 수정(edit 모드: `d !== block.date`)뿐이고 거기는 기존 키 `item-edit-sheet.move-current-reason` 이 있음. 사용자 · ux-writer 결정 필요: ① 키 3개 삭제 ② 놓기 시트에 「이미 놓인 요일 비활성」 규칙을 새로 넣는 것은 계약 변경이라 structure-builder |
- 확인(measure · 직접 Playwright):
  - rv-49: week-plan.default@tablet 기본 데이터엔 같은 요일 · 같은 시각 블록 없음(evidence/rv-49--week-plan--default@tablet--after.json · data-stack 0개). 직접 조작: 수요일 07:30 에 트레이 2개를 놓아 같은 칸 만들기 → 두 블록 모두 보임(첫 블록 y386 · 둘째 data-stack=1 · y402 · x +4 · 높이 56 — 첫 블록 위 16px 보임). 겹침 캡처는 사용자 조작 결과라 captures 에 없음
  - mobile 탭 바 높이: evidence/tabbar60--today--default@mobile--after.json · `.app-tabbar` 폭 360 · 높이 60 (좌표 y740)
- 같은 원인: rv-53 — 링 설명이 null 인데 기간만 있는 자리 = GoalCard 한 곳(goal-list 카드) 함께 고침: goal-list. 목록만: goal-detail sub-goal 행 `_shared/goals.tsx:312` 「없음」만 보이는 숫자(링 아님 · 낭독은 기간 포함) — 범위 밖이라 안 고침. rv-52: 같은 제목이 있는 다른 화면 없음(Grep goal-summary-label)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 사용자 / ux-writer: rv-35 키 3개 — 위 설명
- 자체 확인(참고): rv-49 겹침 캡처를 눈으로 봄
- 기능별 보기: npm run captures:by-screen → 238장
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(7/7) · lint-code-copy PASS · check-coverage PASS(8/8) · capture PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:8de5e862d6d82df5d978fc953e198b892eac9517e0039ec6b69c4742f05cf761)
- 재작업: 0

## 라운드 13 · 2026-12-16 · 캡처만 다시 (코드 변경 없음)
- 사유: content.json 에서 쓰이지 않던 키 3개(today-reason)와 notes 삭제로 코드 해시가 바뀜. G3 재승인 sha256:aa01cdc37f8e 뒤 새로 캡처. src 는 고치지 않음
- 기능별 보기: npm run captures:by-screen → 238장
- 게이트: tsc 0 · build 0 · lint-code-copy PASS · check-coverage PASS(8/8) · capture PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:0a7884a429860c03413444bf62e81c3dbcef143cc37833d3cf750e388036b638). 첫 실행은 past-goals.detail.restarted-toast@mobile 겹침 클릭 시간 초과로 237/238 FAIL, 코드 변경 없이 재실행해 PASS
- 재작업: 1 (캡처 재실행)

## 라운드 14 · 2026-12-16 · G5 뒤 다듬기 (설계 파일 변경 없음 · rv-62 제외)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- 처리:
  | rv | 처리 | 한 일 · 측정(evidence/) |
  |---|---|---|
  | rv-19 | 수정 | settings week-start 시트 footer 에 닫기 버튼(`common.action.close` · neutralWeak large · testid week-start-close-button). mobile 시트 y494 높이 306(바닥 800) · 닫기 y732~784 → 시트 아래 여백 16. rv19--settings--default--week-start-sheet@mobile--after.json |
  | rv-22 | 수정 | `.more-pop` min-width x28 → x16 (항목이 「삭제」뿐이라 폭만 줄임). tablet 메뉴 x659 폭112 → x707 폭64 · 「최종 달성률 88%」 오른쪽 끝 x689 → 겹침 30 → 0. rv22--past-goals--detail--past-goal-menu@tablet--after.json |
  | rv-43 | 수정 | app.css `main [tabindex="-1"]:focus-visible` 에 `:not([data-pointer-focus])` — 명시도 싸움 제거. 직접 Playwright: 첫 진입 settings h1 data-pointer-focus=true · outline none. 키보드 Tab 뒤엔 data-pointer-focus 없음 · outline auto |
  | rv-61 | 수정 | `.goal-card .ring-col .ring-cap` 폭을 링 폭(x12)으로 고정 · flex 가운데(글자는 양옆으로 번짐). mobile 카드 폭 337.5 → 322.9 (goal-list.default 322.3). rv61--past-goals--detail--restarted-toast@mobile--after.json · rv61def--goal-list--default@mobile--after.json. 0.6 차이 남음(원인 미확인) |
  | rv-63 | 수정 | goals.tsx 세부목표 행 값을 `rateText(s.rate, common.rate-period.total, …)` 로 — 「없음」 → 「전체 기간 예정 없음」. tablet 측정 텍스트 확인 rv63--past-goals--detail--restarted-toast@tablet--after.json |
  | rv-62 | 제외 | 지시대로 |
- 같은 원인: rv-61/63 목록만: 없음 (Grep GoalCard · ring-cap · sub-goal-rate 사용처 — 같은 컴포넌트 공유라 CSS 한 곳). rv-22 min-width 는 모든 더보기 메뉴 공통 적용
- 회귀 확인(measure): 머리 56 · 탭 바 60(y740) · 행 간격 8 · 오늘 첫 화면 체크 행 5개 (evidence/rv14reg--today--default@mobile--after.json). 토스트 · 로딩 가로 넘침은 관련 CSS 변경 없음(직접 재측정 안 함)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 기능별 보기: npm run captures:by-screen → 238장
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS(7/7) · lint-code-copy PASS · check-coverage FAIL(7/8 — G3 artifactsHash: rules-builder 가 design-rules.md · seed-map.json 을 고치는 중이라 해시 불일치, 내 변경 아님 · 재승인 필요) · capture PASS (238/238장 · 겹침 102/102 · 코드 해시 sha256:12c2dc8fd5b9bc48456e50a4695560130cf4260c5fb0cd70cac92cbc0f082943) — capture 는 실수로 tail 파이프로 실행, 결과는 gate-results/capture.json 의 PASS 줄
- 재작업: 0

## 라운드 14(이어서) · 2026-12-16 · rv-62 연결 (G3 재승인 sha256:c4927eec1e57 뒤)
- 화면: 12개 · 화면×필수 상태 68칸 (캡처 238장) · Custom 20개
- 설치: 없음
- rv-62 수정: `src/styles/theme.css` 끝에 `.seed-action-button--variant_criticalSolid { --seed-color-bg-critical-solid: red-800; --seed-color-bg-critical-solid-pressed: red-900 }` 추가 (기존 :root 블록 · app.css 708행 · 사용처 파일은 그대로)
- 증거(evidence/ · 모두 mobile):
  - 삭제 확인(goal-list.default 겹침 delete-confirm-sheet) rv62a--…--before/after.json: 면 rgb(250,52,44) → rgb(202,29,19) · 흰 글자 대비 3.76 → 5.68
  - 삭제 확인(past-goals.detail 겹침) rv62b: 같은 값 3.76 → 5.68
  - 탈퇴하기(withdraw.default 계속 버튼) rv62c: 3.76 → 5.68
  - 다시 탈퇴 시도(withdraw.withdraw-error) rv62e: 3.76 → 5.68
  - 오류 상자(withdraw-error-banner) rv62f: 면 rgb(253,231,231) · 글자 rgb(202,29,19) · 대비 4.8 — before = after (다른 부품 critical 색 안 바뀜)
  - 탈퇴 확인 버튼(withdraw.confirm) rv62d: 처음엔 비활성이라 SEED 비활성 색 그대로(before = after, 대비 기준 밖)
  - 눌림색 red-900 은 측정하지 않음(눌린 순간 상태라 재지 못함)
- 같은 원인: 없음 (Grep criticalSolid — goals.tsx · past-goals · withdraw 3곳 모두 같은 변수 재연결 한 곳으로 해결)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 기능별 보기: npm run captures:by-screen → 238장
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (238/238장 · 코드 해시 sha256:bf510c956e9a2242a285ce44c00db4d19ecc1a1fe9aea4bcd817533b46504824)
- 재작업: 0

## 라운드 14(재촬영) · 2026-12-17 · 캡처만 다시 (src 변경 없음)
- 사유: goal-detail--empty@mobile · past-goals--detail@mobile 이 한 색으로 찍힌 것으로 보고됨 (로드 전 촬영 추정) — capture 재실행(파이프 없이)
- 결과: 238/238장 · 겹침 102/102 · 한 색(최소=최대) 이미지 0장(PIL 검사) · index 코드 해시 sha256:bf510c956e9a2242a285ce44c00db4d19ecc1a1fe9aea4bcd817533b46504824 (현재 코드와 같음)
- 게이트: check-coverage PASS(8/8) · capture PASS · npm run captures:by-screen 238장

## 라운드 15 · 2026-12-17 · rv-61 (승인 뒤 다듬기)
- 화면: 12개 · 화면×필수 상태 68칸(routes.json 기준) · Custom 20개
- 설치: 없음
- rv-61 수정: 원인 = `.gl-cards`(grid) 의 열이 내용 최소 폭을 따라 늘어나 mobile 카드가 320 → 322.3 로 넘침. `src/styles/app.css` 388행 `.gl-cards` 에 `grid-template-columns: minmax(0, 1fr)` 추가
- 증거(mobile · 오른쪽 여백 = 360 − x − 폭): 고치기 전 x20 폭 322.3(goal-list.default)·322.9(past-goals.detail.restarted-toast) → 여백 17.7·17.1 (evidence/rv7-61--*--audit.json) / 고친 뒤 x20 폭 320 → 여백 20 (evidence/rv8-61--goal-list--default@mobile--after.json · rv8-61--past-goals--detail--restarted-toast@mobile--after.json)
- 회귀: tablet 두 상태 카드 x96 폭384 그대로 (rv8-61--*@tablet--after.json) · 오늘 mobile 체크 행 5개 x20 폭320 (rv8-61reg--today--default@mobile--after.json)
- 같은 원인: 함께 고침 없음 · `.gl-cards` 를 쓰는 goals.tsx:207 · past-goals/index.tsx:208 은 같은 CSS 한 곳으로 해결 (Grep gl-cards)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (참고: screens.json 에 start.goal-select-filtered 상태가 새로 생겨 routes.json 과 1칸 차이 — 계약 갱신 건, structure-builder 몫)
- 자체 확인(참고): 없음
- 게이트: capture PASS (9/9 · 238장 · 한 색 이미지 0장) · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(68/69칸 · start.goal-select-filtered 주소 없음 — screens.json 이 00:47 에 바뀐 것, 내 변경 아님)
- 재작업: 0

## 라운드 15 (이어서) · 2026-12-17 · start 재설계 (승인 뒤 다듬기)
- 화면: 12개 · 화면×필수 상태 69칸 (캡처 240장) · Custom 21개 (SplitToWeekArt 추가)
- 설치: 없음
- 바뀐 것: start 전 상태 3단 틀(머리 고정 / 본문 스크롤 / 발 고정, 모바일 하단 sticky + safe area, 태블릿 카드 하단) · start.default 재설계(SplitToWeekArt, 진입 모션 1회 약 1.6초, reduced-motion 은 끝 그림) · StepProgress 3구역(고르기/쪼개기/놓기 + n/6) · goal-select 분류 칩(ControlChip) + 카드 2열/3열 + 고정 발(직접 입력 → 고른 목표 줄 → 다음) · `?state=goal-select-filtered` 추가(routes.json 69줄) · 예시 목표 8개(msw) · 2D 듀오톤 글리프 21종(`src/assets/icon/`, 생성기 `design/04-build/_gen-icons.mjs`) · AppNav 탭 PNG → SVG · 3D hero 11장 `public/assets/3d/` 복사 · 40px 이하 미니 3D(`public/assets/mini/`) 삭제 · viewport meta `interactive-widget=resizes-content`
- 바뀐 파일 묶음: src/screens/start/{index.tsx,StartFrame.tsx} · src/styles/{start.css,app.css} · src/components/custom/{SplitToWeekArt,GlyphIcon,StepProgress,AppNav} · src/lib/{goalColor.ts,forms.tsx} · src/mocks/{api.ts,scenarios.ts,data/onboarding.ts} · src/main.tsx · index.html · design/04-build/routes.json
- 검사 때문에 바꾼 값:
  - start.css · `var(--sp/--edge/--fx/--fy/--fs/--i/--sw-move)` → 구간별 SEED 토큰 직접 지정 + nth-child 지연 + JS WAAPI FLIP · lint-tokens FAIL(SEED 토큰 아님). 설계 값은 그대로.
  - start/index.tsx · ControlChip `type="button"` 제거 · `npm run build` TS2322
- 반송·질문:
  - ux-writer/rules-builder: content.json `art-chunk-1`=「발음」, design-rules §18.2 는 「회화」 — content.json 을 따름
  - rules-builder: seed-map `sample-goal-tile` 은 `--seed-radius-r4`, §18.6/§19.1 은 카드 r3 — r3 로 구현. `.panel-hero` 공용은 r4, §19.1 은 r5 — start 카드·그림에만 r5
  - ux-writer: 안 쓰는 키 — art-placed(체크는 글자 없는 도형) · similar-title · goal-select.step-hint · goal-select.confirm-reason · sub-goals-custom.similar-title
  - 규칙에 없어 내가 정한 것: 직접 입력 목표 아이콘 target·색 2번 / goal-select 는 선택 없이 시작 / sub-goals-custom 시나리오 분류 study / week-days-late 안내를 목록 위로 / start.default 경로에 reducedMotion:true(캡처는 끝 그림) / 진입 모션 1회는 페이지 로드 단위(새로고침하면 다시 재생) / week 아이콘은 3×2 칸 간격 2 가 선 1.75 로 불가해 구분선으로 그림
- 증거(measure · evidence/rv15-*): 
  - 버튼 아래 끝 y: default 모바일 754/800 · 태블릿 1006/1180 · goal-select 모바일 784/800(발 아래 여백 16) · 태블릿 960/1180(카드 끝 960) · filtered 모바일 784 · 태블릿 876
  - 본문 끝~발 위 빈 공간: goal-select 모바일 grid 끝 700 → 발 619~ (스크롤 영역, 카드 516 높이로 발에 가려져 스크롤) · filtered 모바일 grid 끝 304 → 발 620 = 316 · 태블릿 596 → 708 = 112 · default 모바일 sd-mid 끝 670 → 발 686 = 16 · 태블릿 918 → 934 = 16
  - 칩 높이 36 (행 터치 영역은 .gs-chip 44) · 카드 폭: 모바일 154×2열 / 태블릿 129.3×3열(캡처로 확인, goal-select) · 카드 높이 120
  - 블록 제목 글자: 모바일 13px · 태블릿 14px · 약속 문장 28/40px · 브랜드명 26/32px · goal-select h1 24px
- 자체 확인(참고): 모션 프레임 150~1700ms 로 떨어짐 → 날아감 → 놓음 체크 → 새싹 흐름 확인 · 흐름 시험(약관 → 로그인 → 목표 고르기 → 기간): 칩 바꿔도 선택 유지, 고른 목표 줄 탭 시 분야 칩 이동, 직접 입력 포커스 정상
- 게이트: build 0 · eslint 0 · lint-tokens PASS 7/7 · lint-code-copy PASS · check-coverage PASS 8/8 (69/69, overlays 51/51) · capture PASS 9/9 · 240/240 · overlays 102/102 · 단색 이미지 0 · 코드 해시 sha256:3b3ab5196f602ce75795de0ff5ba3f75b543592dbcf2c08f021d88cca02a8c01
- 재작업: lint-tokens 1회

## 라운드 16 · 2026-12-17 · rv-64 · rv-65 · rv-66 · rv-67 · rv-68 (이전 실행이 끊겨 이어서 마무리)
- 화면: 12개 · 화면×필수 상태 69칸 (캡처 240장) · Custom 21개
- 설치: 없음
- 이어받은 상태: 끊기기 전 `src/screens/start/{index.tsx,StartFrame.tsx}` · `src/styles/start.css` · SplitToWeekArt 에 rv-64/66/67/68 반영이 이미 들어 있었다. 이번 실행에서는 코드를 더 고치지 않고 규칙(design-rules 18.2-1 · 18.3 · 18.4 · 18.6)과 대조한 뒤 게이트·측정만 돌렸다
- rv-64: tablet 카드 바닥 = 화면 바닥 위 x1*28(`.start-shell` padding-bottom · align-items flex-end) · 카드 높이 고정 640(단계) / 960(default·loading·error) · 본문만 `.start-scroll` 안 스크롤
- rv-65: public/assets/3d 11장 교체 (이전 실행에서 완료)
- rv-66: `.gs-card` 최소 높이 x1*29 · `.gs-card-in` space-between · 격자 `grid-auto-rows: 1fr`
- rv-67: `selected-elsewhere-note` + `go-to-category-button` (index.tsx 456행~) · 키 screens.start.goal-select-filtered.selected-elsewhere / go-to-category · {category} = 고른 목표가 속한 분야 · 누르면 칩 전환 + 선택 유지
- rv-68: `.sw-goal` 면 yellow-200 + 1px carrot-1000 선 · 높이 mobile 36 / tablet 40 · 그림 안 진갈색 채움 면 없음
- 증거(measure · tablet · evidence/rv16--start--{상태}@tablet--after.json):
  - [다음]/[카카오로 시작하기] 아래 끝 y = 1034 (위 y 978 · 높이 56) — default · goal-select · goal-select-filtered · period · sub-goals · sub-goals-custom · checklists · checklists-custom · week-days · week-days-late · summary · save-error · error 13개 모두 같음(오차 0). 카드 y 428~1068(높이 640, 바닥 1068 = 1180 − 112) · default·error 카드 y 108~1068(높이 960)
  - 본문 끝 ~ 발 위(foot top 865~962) 빈 줄: checklists-custom 165 · period 289(짧은 목록 · 18.4 허용 예외) · error 272.5(상태 그림 가운데) · sub-goals −5 · goal-select −141 · goal-select-filtered −4(안내 블록이 채움 · 본문이 발 뒤로 조금 스크롤) · 나머지 넘침(스크롤 본문)
  - 직접 입력 전환은 별도 주소가 없어 측정하지 못함(발 구조가 같은 `.start-foot` 라 [다음] 위치는 같은 규칙) — 참고
  - start.loading 은 발이 없는 스켈레톤이라 측정 대상 아님(측정 FAIL 이 아니라 선택자 없음)
- 같은 원인: 없음 (이번 실행은 코드 변경 없음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 기능별 보기: npm run captures:by-screen
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 7/7 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 · capture PASS 9/9 (240/240장 · 겹침 102/102 · 코드 해시 sha256:5ce2e8f9213a3af20bfcebbd3b211e64c2584b7478c33619c6a25b6e3123c53f)
- 재작업: 0

### 라운드 16 추가 수정 · 2026-12-17 · 소개 연출 속도 + 제목 초점 테두리
- 소개 연출 속도(design-rules 10절 예외 표 · visual-spec SplitToWeekArt motion): `src/styles/start.css` · `src/components/custom/SplitToWeekArt/index.tsx` — 칸 떨어짐 지속 d6 → `d5*2`(500) · 지연 `d2*1.75*k`(175·350·525·700) · FLIP 지속 d6 → `d5*2` · 시작 `d6*4 + d2*2 + d2*1.75*n`(1400·1575·1750·1925) · 칸 사라짐 지연 같은 값 · 새싹 지연 `d6*4+d3` → `d6*8 + d2*0.5`(2450) · 지속 d5 → `d5*1.5`(375). 카카오 버튼 처음부터 눌림 · reduced-motion 최종 그림 · 끝난 뒤 정지 그림은 그대로
- 증거(참고 아님 · 애니메이션 타임라인 값): `design/04-build/evidence/r16-intro/timings.txt` — 칸 drop 175/350/525/700 지속 500 · FLIP 1400/1575/1750/1925 지속 500 · 새싹 2450 지속 375 · 끝 2825ms. 프레임 캡처 0·700·1400·2000·2900ms: `evidence/r16-intro/intro-t{0,700,1400,2000,2900}.png` (애니메이션 currentTime 고정으로 찍음)
- 제목 초점 테두리 버그: 원인 = 프로그램이 옮긴 초점(`h.focus()`)이 입력 방식 추적(`data-pointer-focus`)에 기대어 있어, 마지막 입력이 키보드이거나 `.td-head h1:focus-visible` 같은 더 센 규칙(특이도 우위)이 있으면 테두리가 그려졌다. 고침 = `src/lib/focus.ts` 에 `focusQuiet(el)`(tabindex -1 + `data-prog-focus` + focus · blur 때 속성 제거) 추가, `app.css` 맨 아래에 `[data-prog-focus][data-prog-focus]:focus(-visible)`(및 data-pointer-focus 도 같은 세기로) `outline: none`. 스크린 리더용 초점 이동은 유지
- 같은 원인 함께 고침: `src/screens/start/index.tsx:135`(단계 제목) · `src/screens/today/index.tsx` goDateTitle(`h1`) · goMissed(`td-missed-title`). 목록만: 없음 (grep `.focus()` · `tabIndex` 로 src 전체 확인 — 나머지는 입력 칸 · 삭제 버튼 초점이라 대상 아님, `focusWithRing`(App 의 제목 이동)은 키보드 입력일 때만 보이는 기존 wk-59 동작 그대로)
- 검수 필요(참고): 키보드로 이동했을 때도 프로그램 이동 초점은 테두리가 없다 — 사용자 지시(프로그램 이동엔 그리지 않음) 따름. Tab 으로 직접 닿은 초점은 그대로 보인다
- 검사 때문에 바꾼 값: 없음 · 반송: 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 7/7 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (69/69칸) · capture PASS 9/9 (240/240장 · 겹침 102/102 · 코드 해시 sha256:29cc73f3a0751be4b6dd47f5da4893a3c4becbc308a10be9aa7435486ed6203f)

## 라운드 17 · 2026-12-17 · fix-list (최종 검수 회차 9) rv-65 · rv-70 · rv-71 · rv-72 · rv-73
- 화면: 12개 · 화면×필수 상태 69칸 (캡처 240장) · Custom 21개
- 설치: 없음
- fix-list: rv-65 → 수정(파일 교체) · rv-70 → 수정 · rv-71 → 수정 · rv-72 → 수정 · rv-73 → 수정
- rv-65: design/assets/2-gpt-codex/3d-graphic/hero-*.png 11장을 public/assets/3d 로 다시 복사(파일 이름 동일). 그림 내용 후처리는 소재 담당 몫이라 코드는 복사만
- rv-70: tablet 단계 카드 높이를 default 와 같은 min(x1*240, 100dvh - x1*38) 로 통일(start.css 에서 옛 x1*160 규칙 삭제) + `picked-summary` 블록(src/screens/start/index.tsx frame() · start.css) — tablet 전용, mobile display:none, 본문 바닥(margin-top:auto · 발과 x4), 줄은 단계별 규칙(period 목표 / sub-goals 목표·기간 / checklists +세부목표 n개 / week-days +체크리스트 n개 · goal-select · summary · save-error 는 안 그림). 키 common.start-stage.picked.* 는 '라벨 · 값' 한 줄이라 첫 가운뎃점으로 라벨/값을 나눠 dt/dd 에 둠
- rv-72: app.css 622행 `main [tabindex="-1"]:focus-visible:not([data-pointer-focus])` 에 `:not([data-prog-focus])` 추가 — 원인은 선택자 세기(0,3,1) > [data-prog-focus][data-prog-focus](0,3,0)
- rv-73: app.css 끝에 키보드 초점 표시 규칙(진갈색 2px · 안쪽 offset · 마우스 data-pointer-focus 제외) — 분야 칩 · 고르기 행(.pick) · 요일 칩 · 시작 주 선택(.week-opt) · 직접 입력 링크 · 고른 목표 줄 · 안내 블록 버튼 · 예시 카드(:has(input:focus-visible))
- rv-71: `.gs-elsewhere-go` 의 padding-inline:0 이 SEED ActionButton 규칙에 져서 안 먹었음 → `.gs-elsewhere .gs-elsewhere-go` 로 특이도를 올림. 터치 높이 44 유지
- 증거(measure · evidence/rv17-*):
  - rv-70 tablet 시작 13개 상태(default · error · goal-select · goal-select-filtered · period · sub-goals · sub-goals-custom · checklists · checklists-custom · week-days · week-days-late · summary · save-error) 카드 위 끝 y 108 · 폭 480 · 높이 960 · 바닥 1068 · 주 버튼 y 978(높이 56 → 아래 끝 1034) — 모두 같음(오차 0). loading 도 카드 y 108 · 높이 960(발 없음). 파일 evidence/rv17-70--start--{상태}@tablet--after.json
  - 카드 위 끝 428 → 108 · 단계 카드 높이 640 → 960 (이전값 evidence/rv16--start--period@tablet--after.json 대비)
  - picked-summary 높이/위 y: period 62/884 · sub-goals 89/857 · sub-goals-custom 89/857 · checklists-custom 116/804 · checklists 116(본문 스크롤 안, y 1367) · week-days 143(y 1148) · week-days-late 143(y 1074). 길어서 본문이 스크롤되는 단계는 요약이 스크롤 끝에 있다(고정 아님 · 18.4a)
  - rv-71: 문장 글자 시작 x 36 = [운동·건강 보기] 글자 시작 x 36 (mobile · Range 로 잰 값, 이전엔 버튼 안쪽 여백만큼 안쪽) · 버튼 높이 44 · evidence/rv17-71--start--goal-select-filtered@mobile--after.json · tablet 은 rv17-70--start--goal-select-filtered@tablet--after.json (note x 220 · 버튼 x 220)
  - rv-72/73: 직접 조작 스크립트로 확인(참고) — Tab 3번 모두 칩에 outline solid 2px rgb(71,22,1) · sub-goals 에서 키보드 Enter 로 [다음] 뒤 제목 h1 outline none(data-prog-focus 있음)
- 같은 원인: rv-72 → 선택자 세기로 [data-prog-focus] 규칙이 짐 · 함께 고침: 같은 규칙 한 줄이라 start · today(goDateTitle · goMissed) 모두 한 번에 해결 · 목록만: 없음 / rv-73 → 칩 외에 같은 모양의 키보드 초점이 없던 .pick · .chip-day · .week-opt · 카드 · 링크류도 같은 규칙에 넣음 · SEED 컴포넌트(Checkbox · TextInput 등)는 SEED 제공 초점이라 건드리지 않음 / rv-71 → 같은 SEED ghost 버튼 padding 이기는 형태: Grep `padding-inline: 0` 로 .back-btn 등 확인, 이번 한 곳만 해당
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (참고: 지난 빈 캡처 goal-list--empty@mobile · goal-detail--default@mobile 는 이번 캡처에서 정상(73969 · 85249 바이트). 캡처 스크립트가 config.capture.settleMs(기본 1000ms)만 기다려 느린 순간 빈 이미지가 날 수 있다 — 스크립트·config 는 내 편집 범위 밖이라 안 고침. 필요하면 사용자가 design/config.json 의 capture.settleMs 를 올린다)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS 7/7 · lint-code-copy PASS 1/1 · check-coverage PASS 8/8 (69/69칸) · capture PASS 9/9 (240/240장 · 겹침 102/102 · 코드 해시 sha256:fa48284c72ce2e59185861653a47572fd20a340414cebb33120413316c18b05f)
- 재작업: 0

## 라운드 18 · 2026-12-17 · fix-list (최종 검수 회차 10) rv-74 · rv-75 · rv-76 · rv-77
- 화면: 12개 · 화면×필수 상태 69칸 (캡처 240장) · Custom 21개
- 설치: 없음
- fix-list: rv-74 → 수정 · rv-75 → 수정 · rv-76 → 수정(파일 교체) · rv-77 → 수정
- rv-74 · rv-75: tablet start 단계 본문을 `stage-group`(testid stage-group · 질문 제목 + 선택 영역 + 보강 + 지금까지 고른 것) 한 묶음으로 감쌌다 — `src/screens/start/index.tsx` frame() · `src/styles/start.css`. tablet 은 `margin-block: auto`(세로 가운데) · 묶음 안 간격 제목~선택 x4 · 선택~보강~요약 x8(gap x4 + margin-top x4) · 옛 요약 `margin-top: auto`(바닥 붙임) 삭제. mobile 은 묶음이 옛 본문 gap(x5)을 그대로 이어받아 바뀐 것 없음
  - ⓒ 키우기(tablet 만 · `.start-frame` 아래 규칙): 질문 제목 t10(26) · 기간 칸 min-height x1*14(56) · 목록 행 사이 `.picks` x5 · checklists-custom 입력 줄 `.check-groups .direct-input input` 높이 x1*14(56). goal-select-filtered 예시 카드는 그대로
  - period-facts: `period` 에만 · 기간 칸에서 이미 계산되는 값(총 날수 = 시작~목표일 포함, 주 수 = ceil(일수 ÷ 7))을 타일 2개로 · 키 `screens.start.period.facts.*` · testid period-facts · period-facts-weeks · period-facts-days · mobile display:none · 기간이 비면 안 그림
  - 기간이 비는 순간 확인: period 단계에서 기간이 비는 실제 경로는 없다 — msw 가 기본 기간(12/16 ~ 3/16)을 채워서 내려주고, 기간 칸의 시트는 [확인] 이 두 날짜가 모두 있을 때만 켜져 draft 를 적용한다(PeriodField). 그래서 화면이 보이는 동안 period 는 늘 둘 다 차 있다. 코드에는 빈 기간이면 블록을 그리지 않는 방어만 둠
- rv-77: `src/mocks/api.ts` startApi — 직접 입력 목표 「수영 배우기」의 분류를 life → health, sub-goals-custom 의 분야 칩 값을 study → health. 이제 「운동·건강 목표의 추천」 아래에 직접 입력 목표가 놓인다(tablet · mobile 모두 같은 제목 · measure 로 확인)
- rv-76: design/assets/2-gpt-codex/3d-graphic/hero-*.png 11장을 public/assets/3d 로 다시 복사. md5 11/11 일치(hero-door 2d301e52… · hero-sprout c9b90cae… 포함)
- 증거(measure · tablet 820×1180 · evidence/rv18-gap--start--{상태}@tablet--after.json · 요약 evidence/rv18-gap-summary.txt):
  - 모든 흐름 단계 카드 위 끝 y 108 · 높이 960 · 바닥 1068 · 주 버튼 y 978(끝 1034) — 11단계 모두 같음(오차 0)
  - 위 = 아래 빈 줄(묶음 높이 / 본문 높이): goal-select 83 · 83 (483/680) · goal-select-filtered 147 · 147 (354/680) · period 184 · 184 (376/776) · sub-goals 72 · 72 (600/776) · sub-goals-custom 25 · 25 (695/776) · checklists-custom 159 · 159 (400/750) · summary 58 · 58 (628/776) · save-error 106 · 106 (532/776) — 모두 ≤ 200, 위·아래 차이 0
  - 본문이 넘쳐 스크롤하는 단계(checklists 묶음 1372 · week-days 1096 · week-days-late 1018 / 본문 775)는 묶음이 위에서 시작(위 빈 줄 0) · 아래는 스크롤 끝
  - 묶음 안 사이 빈 줄: 제목~선택 16(x4) · 선택~보강 32 · 보강~요약 32 · 모두 ≤ 200. period 는 제목~기간 칸 16 · 기간 칸~period-facts 32 · period-facts~요약 32 (week-days-late 의 167 은 제목~선택 사이에 있는 안내 블록 높이라 빈 줄 아님)
  - period: 제목 글자 26 · 기간 칸 높이 56(evidence/rv18-74--start--period@tablet--after.json) · period-facts 높이 92 · 타일 폭 200 · 면 rgb(255,247,222)
  - 옛 빈 줄(rv-74 측정) 대비: period 위·아래 531 → 184 · goal-select-filtered 아래 309 → 147 · checklists-custom 353 → 159 · save-error 227 → 106
- 같은 원인: rv-74 · rv-75 → 원인 = 요약 블록이 본문 바닥에 붙고(`margin-top: auto`) 선택 영역이 가운데로 묶이지 않았음 · 함께 고침: 모든 start 흐름 단계가 같은 frame() 를 쓰므로 11단계 한꺼번에 · 목록만: 없음 (Grep `margin-top: auto` · `picked-summary` 로 src 전체 확인 — start 밖에는 같은 모양 없음) / rv-77 → 원인 = msw 의 직접 입력 목표 분류가 추천 제목 분야와 다름 · 함께 고침: checklists-custom 은 칩 「전체」라 추천 제목이 없어 해당 없음 · 목록만: 없음 (Grep `수영 배우기` · `category` 로 확인)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (content 키는 이미 있음)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (240장 · 코드 해시 sha256:d148c575843ad5b493522c602f80b97ac6710e70d3f84c00400b95d280284b23)
- 재작업: 0

## 라운드 19 · 2026-12-17 · fix-list (최종 검수 회차 11) rv-76 · rv-78 · rv-79 · rv-80 · rv-81
- 화면: 12개 · 화면×필수 상태 69칸 (캡처 240장) · Custom 21개
- 설치: 없음
- fix-list: rv-76 → 수정(파일 교체) · rv-78 → 수정 · rv-79 → 수정 · rv-80 → 수정 · rv-81 → 수정
- rv-78 · rv-79 (design-rules 18.4 ⓐ · ⓐ-2 · ⓑ · ⓒ · 18.4a): `src/styles/start.css` 에서 tablet `.stage-group` 의 `margin-block: auto`(세로 가운데) 삭제 → 본문 맨 위(머리 아래 x4)에서 시작, 묶음 안 gap x4. `picked-summary` 를 `src/screens/start/index.tsx` frame() 에서 `stage-group` 밖(본문 마지막 요소)으로 옮기고 `margin-top: auto`(발 바로 위). save-error 의 「고른 내용 요약」(`.sum-list-fail`)은 줄 간격 x2→x3 · 줄 안쪽 위아래 x1 추가(tablet 만 · 실패 때만 클래스)
- rv-80 (18.4b): period-facts 타일 2개(`dl.pf-list`) 폐기 → 기간 칸 아래 x3 한 줄 글자 `<p testid=period-facts>` · t4 regular muted · 면/선/아이콘 없음 · 키 `screens.start.period.facts.summary`({weeks}). 옛 `weeks-label` 등 4개 키는 코드가 더 읽지 않음(삭제는 ux-writer · 코디네이터 몫)
- rv-81 (18.4 ⓒ): 직접 추가 [+] 버튼을 입력 줄과 같은 높이로(`.direct-input` align-items stretch · 버튼 height auto) · 최소 높이 · 폭 44, checklists-custom 은 최소 56
- rv-76: design/assets/2-gpt-codex/3d-graphic/hero-*.png 11장을 public/assets/3d 로 다시 복사. md5 11/11 일치(hero-door 7e876210… 포함)
- 증거(measure · tablet 820×1180 · evidence/rv19--start--{상태}@tablet--after.json · 요약 evidence/rv19-start-summary.txt):
  - 모든 흐름 단계 11개: 카드 위 끝 y 108 · 높이 960 · 질문 제목 y 202(오차 0) · 묶음 위 y 202 · 주 버튼 y 978(높이 56) — 같음. 이전 제목 y 는 단계마다 202~386(rv-79 지적)
  - 빈 줄(선택 끝 ~ 요약/발 위): sub-goals 176 · sub-goals-custom 81 · checklists 20 · week-days 20 · week-days-late 20 · summary 116 · save-error 180(옛 207) → 모두 ≤ 200. 예외 단계: goal-select 165 · goal-select-filtered 294 · period 493 · checklists-custom 350
  - 칩 줄 y: goal-select 253 → goal-select-filtered(칩을 바꾼 뒤 상태) 253, 변화 0 (이전 335.5 → 400)
  - period-facts: 높이 19 · y 372 (기간 칸 아래 12 = x3), 면 없음
  - [+] 버튼: sub-goals-custom 52×52(입력 52) · checklists-custom 52×56(입력 56) — 모두 ≥ 44, 입력과 같은 높이
- 같은 원인: rv-78 · rv-79 → 원인 = 묶음 세로 가운데(`margin-block: auto`) · 함께 고침: 11개 start 단계가 같은 frame() 라 한꺼번에 · 목록만: 없음 (Grep `margin-block: auto` · `stage-group` 로 src 전체 확인 — 남은 `.start-scroll > .state-art` 가운데는 loading · error 상태용이라 대상 아님) / rv-81 → 원인 = SEED ActionButton medium 고정 높이 · 함께 고침: sub-goals-custom · checklists-custom 두 곳(같은 DirectRow) · 목록만: 없음 (Grep `direct-add-button`)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (참고: period.facts 옛 키 4개 정리는 ux-writer 몫)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (240장 · 코드 해시 sha256:2342e24086deab716668d97966ebb9f2b467ea17aa03e975d2df9d77693b2eea)
- 재작업: 0

## 라운드 20 · 2026-12-17 · fix-list r20 (rv-81)
- 화면: 변경 없음 (start 한 화면의 스타일만) · Custom 변경 없음
- 설치: 없음
- fix-list: rv-81 → 수정 (mobile 직접 추가 [+] 높이 40 → 입력 줄과 같게)
- 증거: rv20-81--start--sub-goals-custom@mobile--after.json · rv20-81--start--checklists-custom@mobile--after.json · 각 @tablet--after.json (design/04-build/evidence/). mobile 입력 52 · [+] 52 (같은 y: 188 / 227) · 폭 52 · tablet sub-goals-custom 52/52 · checklists-custom 56/56 (변화 없음). 수정 전(before) 기록은 이번 라운드에 따로 뜨지 않음 (지적 값: 높이 40)
- 같은 원인: rv-81 → tablet 에만 걸린 .direct-input 규칙이 media(≥640) 안에 있었음 · 함께 고침: DirectRow 를 쓰는 start 의 모든 직접 추가 줄(공통 클래스) · 목록만: 없음 (src/ 에서 direct-input 사용처 Grep — DirectRow 한 곳)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. period.facts 삭제 키 4개는 코드가 쓰지 않음 (summary 키만 사용 · start/index.tsx:534)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (코드 해시 sha256:a4e73196e7cb…, 캡처 목록 기록 240건 — 측정 해시와 같음)
- 재작업: 0
- 바꾼 파일: src/styles/start.css (직접 추가 [+] 규칙 2줄을 @media (min-width: 640px) 밖으로 이동 · 크기 공통)

## 라운드 21 · 2026-12-17 · 문구 변경 반영 (G3 재승인 23:32 · content.json 26곳)
- 화면: 변경 없음 · 코드 변경 없음 (content.json 직접 읽기) · Custom 변경 없음
- 설치: 없음
- 문구 길이 확인(참고 · 눈으로 본 것): captures/ 의 goal-list--default--delete-confirm-sheet @mobile · @tablet(두 줄 · 넘침 없음) · goal-list--default--delete-failed-toast@mobile(한 줄) · withdraw--default @mobile(경고 두 줄) · @tablet(한 줄) · review--default@mobile(목표별 줄 「완료 6개 · 예정 6개」 한 줄) · goal-list--default--period-calendar@mobile(「선택」 버튼) · week-plan--default--item-edit-sheet@mobile(unplace-hint 한 줄) · settings--default--week-start-saved-toast@mobile(한 줄) · month-view--empty@mobile. 넘침 · 어색한 줄바꿈 없음 → 레이아웃 수정 없음. 안 본 것: past-goals · goal-detail 의 같은 문구 캡처 · withdraw.submitting · tablet 나머지
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS (69/69) · capture PASS 9/9 (240장 · 코드 해시 sha256:1c6b7c8c49fa971c59099d4d1949236676c20dd70fcc0f135484404fed84e87f)
- 재작업: 0

## 라운드 22 · 2026-12-18 · fix-list r22 (최종 검수 회차 14 후속)
- 화면: 변경 화면 goal-list · past-goals · settings(시트 안내) · 화면×필수 상태 240칸 재캡처 · Custom 0개 구현
- 설치: 없음
- fix-list: rv-86 → 수정 · rv-82 → 수정 · rv-84 → 수정 · rv-85 → 확인만(start.save-error summary-title 「이렇게 시작해요」 키 사용 · src/screens/start/index.tsx:684) · rv-83 → 확인만(withdraw submitting 코드가 쓰는 키 back · step · submitting-text 가 content.json 에 모두 있음 · tsc · build 오류 없음)
- 증거: evidence/rv-82-86--goal-list--default--delete-confirm-sheet@mobile--after.json (설명 줄 22px · 수치 줄 44px 두 줄 · 「세부목표 2개 · 체크리스트 2개」 / 「기록 16건이 함께 삭제돼요」 · 가운뎃점은 줄 사이에서 숨김) · @tablet--after.json (수치 한 줄 22px) · rv-82-86--past-goals--detail--delete-confirm-sheet@mobile/@tablet--after.json (세부목표 2 · 체크리스트 3 · 기록 88) · rv-84--settings--default--week-start-sheet@mobile--after.json (안내 두 줄 22px씩 「바꾼 요일은 다음 주부터 적용돼요.」 / 「이번 주는 그대로예요」). before 측정은 하지 못함(수정 뒤 측정 · 이전 증거 rv-82--*--audit.json 만 있음)
- 같은 원인: rv-84 → 시트 안내 문단이 한 덩어리라 공백에서 줄바꿈 · 함께 고침: Sheet 공통(src/lib/sheet.tsx)이 안내를 문장(마침표)별 줄로 나눔 → 모든 시트 안내에 적용 · 목록만: 없음 / rv-82 → 삭제 확인 두 곳 모두 수치를 별도 줄 CountsLine 으로 렌더
- 변경: goals.tsx 삭제 확인 개수를 고정값 {2,3,41} 에서 `/api/goals/:id` 응답 counts 로 계산(모의 api.ts 의 goal-detail 응답에 counts{sub,check,log} 추가 · 세부목표·체크리스트는 상세에 보이는 데이터에서 셈 · 기록은 완료 블록 수). 영어 회화 늘리기 = 세부목표 2 · 체크리스트 2 · 기록 16
- 바꾼 파일: src/lib/sheet.tsx · src/styles/app.css · src/screens/_shared/goals.tsx · src/screens/past-goals/index.tsx · src/mocks/api.ts
- 검사 때문에 바꾼 값: sheet.tsx 가운뎃점 JSX 리터럴 → 상수 DOT (lint-tokens react/jsx-no-literals) · 설계 의도 변화 없음
- 반송·질문: 없음
- 자체 확인(참고): mobile 삭제 시트 캡처에서 가운뎃점이 줄 끝에 남지 않음 확인
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (240/240 · 코드 해시 sha256:410dcf3c3cbe1cb30ea7101c55115693964a381a677dbde507b65d515deb2eac)
- 재작업: 1 (lint-tokens 1회 FAIL 뒤 수정)

## 라운드 23 · 2026-12-18 · fix-list r15 (최종 검수 회차 15 후속 · G3 재승인 뒤)
- 화면: 변경 화면 week-plan · month-view · withdraw · start(약관 시트) · goal-list/goal-detail/past-goals(⋮) · 화면×필수 상태 240칸 재캡처 · Custom 0개 신규 (DayChip 은 등록부에 새로 올랐지만 이번 지적 목록에 없어 구현하지 않음 — 아래 반송·질문)
- 설치: 없음
- fix-list: rv-87 → 수정 · rv-88 → 수정 · rv-89 → 수정 · rv-90 → 수정 · rv-92 → 수정 · rv-93 → 수정 · rv-94 → 수정 · rv-95 → 수정 · rv-96 → 수정 (rv-91 문구 키는 월간 범례 · 날짜 칸에 반영)
- 증거 (before 는 뜨지 못함 — 수정 뒤 측정. 수정 전 값은 지적 때의 *--audit.json 참고):
  - rv-87·89: evidence/rv-87-89--week-plan--default--place-sheet@mobile--after.json · @tablet--after.json — 시간 줄 높이 52 (전 18) · 시트 제목 h2 y 그대로(펼쳐도 제목 y 146 · 직접 확인) · input[type=time] 0개 · TimePicker 휠 minuteStep 10 · 처음 펼치면 09:00 · 「시간 미정」 글자 버튼으로 되돌림
  - rv-88·92: evidence/rv-88-92--week-plan--default@mobile--after.json — .tray-list x 0 폭 360(풀블리드) · padding/scroll-padding 20 · scroll-snap-type x mandatory · 카드 scroll-snap-align start · 카드 안 포커스 가능 1개(전 2) · [놓기] 높이 44(전 36)
  - rv-95: evidence/rv-95--week-plan--default@mobile--after.json · rv-95-90--month-view--default@mobile--after.json — 보기 전환 x 160 ↔ 160 (전 주 160 · 월 20) · @tablet--after.json 두 화면 x 628 ↔ 628 (전 628 ↔ 608) · 머리 x 76 폭 732 ↔ 76 · 732
  - rv-90: evidence/rv-95-90--month-view--default@mobile--after.json — 점 12×12 둥근 사각(전 10 원) · 놓침 점 실선 + 빗금 · 범례 견본 중립 carrot-1000 · 범례 「색 = 목표」 · 「+n = 더 있는 할 일」 · 칸 안 「+{n}」(aria-label more-aria)
  - rv-93: 월간 미리보기 시트에서 지난 날 미완료 행 = 놓침 면 + 점선 + 「놓침」(common.block.status-missed) — 12월 2일 직접 확인(높이 70 · data-missed=true). measure 로는 그 날짜를 여는 겹침 지시가 없어 재지 못함
  - rv-94: evidence/rv-94--withdraw--submitting@mobile--after.json (체크 상자 안 svg 표시)
  - rv-96: evidence/rv-96--goal-list--default--goal-menu@mobile--after.json — ⋮ 버튼 44×44 (전 40)
- 같은 원인: rv-94 → Checkbox.Control 에 Indicator 없음 · 함께 고침: withdraw(confirm · submitting · withdraw-error) · start 약관 시트 3칸 · 목록만: 없음 (src/ 에서 Checkbox.Control Grep — 두 파일뿐) / rv-96 → .more-btn 공통 클래스 하나로 goal-list · goal-detail · past-goals 함께 / rv-92 → TrayItem 한 곳 / rv-88 → .tray-list 공통(tablet 은 세로 목록이라 풀블리드 · 스냅 해제)
- 변경 메모: TrayItem 의 data-testid="tray-item" 을 [놓기] 버튼으로 옮김(캡처 겹침 지시가 눌러야 하는 것이 그 이름) · 카드 div 는 tray-card · 시트 닫힌 뒤 포커스는 그 카드의 [놓기]로
- 검사 때문에 바꾼 값: timeField aria-label 템플릿 → aria-labelledby (lint-tokens no-restricted-syntax) · --tray-gutter 변수 → SEED x5 토큰 직접 (lint-tokens var 참조) · 설계 의도 변화 없음
- 반송·질문: rules-builder: rv-97 DayChip(custom-registry 에 등록 · seed-map 이 custom 으로 바뀜)을 쓰는 요일 칸(start · today · week-plan · 목표 편집)은 아직 `button.chip-day` 로 둠 — 이번 지시 목록에 없어 구현 보류 · 필요하면 다음 라운드에 지시
- 자체 확인(참고): 시간 펼침 · 월간 미리보기 시트 캡처를 눈으로 봄 — 제목이 가려지지 않고 놓침 행이 구분됨
- 바꾼 파일: src/lib/timeField.tsx(신규) · src/lib/checkIcon.tsx(신규) · src/lib/legend.tsx · src/components/custom/{PlaceSheetPanel,TrayItem,MonthGrid}/index.tsx · src/screens/{week-plan,month-view,start,withdraw}/index.tsx · src/styles/app.css · src/styles/goals.css
- 게이트(라운드 23): tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 9/9 (코드 해시 sha256:b37e142092815fdac06b29c0374bbd1a110a296fb4037af8d25e11c7a9c07c05) · 재작업: 3 (lint 2회 · 레이아웃 1회)

## 라운드 24 · 2026-12-18 · fix-list r16
- 화면: 기존 그대로 · 화면×필수 상태 칸 변동 없음 · Custom 변동 없음
- 설치: 없음
- fix-list: rv-99 → 수정 · rv-101 → 수정 · rv-103 → 수정 · rv-102 → 수정(G3 반영) · rv-97 → 확인 후 testid 보강
- 증거: rv-99 → evidence/rv-99--week-plan--default--place-sheet@tablet--after.json — 패널 폭 176 그대로 · 내용 91~237(패널 76~252 안 · 넘침 0) · 시간 줄 폭 146(전 208.3) 높이 60 · 닫기 × 44×44 x193(보임) · 놓기 버튼 폭 146 · 안내 줄 폭 146. 시간 휠 펼침(직접 측정, 파일 아님): 휠 폭 146 x91~237 · 시트 scrollWidth 174 = clientWidth 174(tablet) · mobile 360 폭에서 휠 x16~344 · 시트 넘침 0
- 같은 원인: rv-99 → 시트 칸이 내용 최소 폭보다 좁은데 grid 자식 min-width 가 풀려 있지 않음 · 함께 고침: place-sheet · fresh-week place-sheet(같은 PlaceSheetPanel) · 목록만: 없음 (PlaceSheetPanel 사용처 Grep) / rv-101 → .tray-item 의 공통 눌림·커서 규칙 · 함께 고침: 트레이 카드 전부(모바일 가로 카드 포함)
- rv-101: .tray-item cursor default · :active transform 없음([놓기] 버튼 눌림은 그대로)
- rv-103: Checkbox.Root 에 .tap-row(min-height x1*11=44) — withdraw 확인 체크 · start 약관 3줄. 실측 파일은 만들지 않음(자체 확인 없음 · CSS 값으로만)
- rv-102: src/lib/timeFormat.ts fmtTime("HH:MM") → common.time.format-am/pm(0·12시 → 12, 앞자리 0 없음, 분 두 자리). 적용: 놓기·수정 시트 시간 줄(timeField) · 배치 블록 aria-label(2곳) · 오늘 행 시간 줄. 내부 값 HH:MM 유지. 격자 왼쪽 시간 축 라벨(07:00 · 폭 40)은 지시 목록에 없고 12시간제로 바꾸면 칸에 안 들어가 그대로 둠 — rules-builder 확인 필요
- rv-97: edit-day-option · repeat-day-chip · repeat-count-chip 모두 이미 .chip-day(DayChip) 규칙 사용 확인 · 반복 요일/횟수 칸에 data-testid 추가(repeat-day-chip · repeat-count-chip) · 칸 높이 x1*11 · 한 글자 b 만
- 검사 때문에 바꾼 값: 없음
- 반송·질문: rules-builder: 시간 축 라벨(wg-lbl)의 12시간제 적용 여부
- 자체 확인(참고): 놓기 패널 tablet 캡처를 눈으로 봄 — 제목·시간 줄·안내·[놓기]·× 가 패널 안에 들어옴
- 바꾼 파일: src/lib/timeFormat.ts(신규) · src/lib/timeField.tsx · src/styles/app.css · src/screens/{week-plan,today,start,withdraw,_shared/goals}
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (240 항목 · 코드 해시 sha256:aed741c447eb9913fa36b6ca336ed2f38317b303394096b1761314d30e3e6855) · 재작업: 0

## 라운드 25 · 2026-12-18 · fix-list r17 (rv-103 · rv-105 · rv-106 · rv-107)
- 화면: 기존 그대로 · Custom 변경 없음 (WeekGrid 라벨 표기만)
- 설치: 없음
- fix-list: rv-103 → 수정 · rv-105 → 수정 · rv-106 → 수정 · rv-107 → 수정
- 증거: rv-103 → evidence/rv-103--withdraw--confirm@{mobile,tablet}--after.json (label.tap-row 높이 32 → 44) · evidence/rv-103--start--default--terms-sheet@{mobile,tablet}--after.json (3줄 모두 44) · rv-105 → evidence/rv-105--week-plan--default--place-sheet@tablet--after.json ([놓기] 146×40 → 146×44) · rv-106 → evidence/rv-106--week-plan--default@{mobile,tablet}--after.json (라벨 폭 40 · scrollWidth 40 이하 · 줄바꿈 없음, 「오전 7」 … 「오후 10」) · rv-107 → 코드 변경(fmtTime) · before 기록은 수정 전 지적 실측값(review.json)으로 대신함
- 같은 원인: rv-103 → .tap-row min-height 가 SEED .seed-checkbox__root--size_medium(32)에 우선순위로 짐 · 함께 고침: withdraw.confirm · start.default.terms-sheet 3줄(같은 .tap-row 사용처 전부) · rv-105 → 같은 원인 없음 (.place-panel 안 brand-btn-medium 사용처 Grep) · rv-106 · rv-107 → 없음 (hourLabel · endTime 사용처 Grep)
- 검사 때문에 바꾼 값: 없음 (rv-106 라벨 왼쪽 안쪽 여백 x1_5 → x0_5 는 칸 폭 40 넘침(scrollWidth 44) 실측 때문 · 설계 값 변경 아님, 규칙 §21 칸 폭 40 유지)
- 반송·질문: 없음
- 자체 확인(참고): 체크 줄 라벨/컨트롤 margin-top 0 으로 글자가 줄 가운데에 오게 함
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS ("codeHash": "sha256:f5e362e840e7069543cb9a3d7386cf3a7d8e4518c423a2b7ac8f74c8f15a7525")
- 재작업: 1 (라벨 nowrap 으로 넘침 → 여백 조정)

## 라운드 26 · 2026-12-18 · fix-list r18 (rv-108 · rv-109)
- 화면: 기존 그대로 · Custom 변경 없음 (WeekGrid 는 CSS 만 — 시간 축 칸 폭)
- 설치: 없음
- fix-list: rv-108 → 수정 · rv-109 → 수정
- 증거: rv-109 → evidence/rv-109--week-plan--default@{mobile,tablet}--after.json (축 칸 폭 40 → 44 · 라벨 「오후 10」 칸 안 정렬 · 오른쪽 안쪽 여백 4 · 격자 시작 x 66 → 70 · mobile 7칸 격자 폭 264 → 260 = 칸당 약 37 ≥ 36) · rv-108 → evidence/rv-108--withdraw--confirm@mobile--after.json (줄 y191 h44 · 상자 y203 h20 → 가운데 213 · 글자 y203.5 h19 → 가운데 213 = 줄 가운데 213) · evidence/rv-108--start--default--terms-sheet@mobile--after.json (줄 y534 h44 가운데 556 · 상자 y546 h20 가운데 556 · 글자 가운데 556)
- 같은 원인: rv-108 → SEED .seed-checkmark__root 가 --checkmark-margin-top(medium 6)으로 내려감 · 함께 고침: withdraw.confirm · start.default.terms-sheet 3줄(.seed-checkbox__root.tap-row 전부) · 목록만: 없음 · rv-109 → 축 칸 폭이 app.css 에 4곳(335·336·337·597·647 줄 grid-template-columns)으로 흩어져 있어 모두 x10 → 44 로 · 함께 고침: week-plan 7열/8열/6열/태블릿
- 검사 때문에 바꾼 값: 없음 (rv-106 의 왼쪽 여백 x0_5 → 0 · 오른쪽 여백 x1 은 rv-109 규칙 §21 새 값 반영)
- 반송·질문: 없음
- 회귀 확인(측정): tablet 블록 폭 65.1 · 트레이 카드 176 × 174 · 놓기 패널 그대로(캡처 240장 · 줄바꿈·잘림 확인은 audit 몫) / mobile 블록 폭 256 (격자 좁아져 4 감소)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (240장 · 겹침 102/102 · 코드 해시 sha256:ff6c9c3d35531696adb69aaf89ee28ecf7dd7985d73fb306ab114191d1ff7e9b)
- 재작업: 0

## 라운드 27 · 2026-12-21 · 수정 요청 (코드만 · 온보딩 직접 추가 영역 mobile 여백)
- 화면: 기존 그대로 · start CSS 만 (src/styles/start.css `@media (max-width: 639px) .start-frame .direct`)
- 설치: 없음
- 증거: evidence/rv-direct-{sub-goals-custom,checklists-custom}--start--{…}@{mobile,tablet}--{before,after}.json · mobile after: 제목 · .direct 내용(라벨) · 하단 버튼 왼쪽 끝 x 모두 20 (before: .direct 상자 20 · 내용 32) · tablet after: 제목 x204 · .direct 상자 x204 · 라벨 x216 (노란 상자 · 안쪽 12 그대로)
- 같은 원인: .direct 사용처는 start 의 DirectRow 한 곳(Grep) · 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (241 파일 · 코드 해시 sha256:c43152d3978538d6cfd4714b3b4828ccf9653eb8add15c084ad5398f72f4fdc0)
- 재작업: 0

## 라운드 28 · 2026-12-21 · G3 재승인 반영 (design-rules 22절 · 코드 구현)
- 화면: 기존 그대로 · 화면×필수 상태 69칸 · Custom 1개 추가(DayTag) · StepProgress · DayChip 명세 변경 반영
- 설치: 없음
- 구현: ① 뒤로 버튼 아이콘만 — src/lib/shell.tsx BackButton(SEED ActionButton ghost small iconOnly + Icon + GlyphIcon prev 24 · back 키 = aria-label · 44×44) 하나로 start 머리 · settings · terms · withdraw · goal-detail(mobile) · past-goals.detail(mobile) 통일 ② StepProgress — 이름 옆 n/6 · 구간 간격 x3 · 남은 칸 yellow-300 · 세로 가운데 ③ 5/6 — 머리띠 · 이름 medium · 간격 8/20/12/32 · 지난 요일 점선 yellow-500 · 안내를 힌트 아래로 · 미리보기 면 · 목표 색 .cell 은 손대지 않음 ④ 6/6 — 새싹 80 제목 옆 · 요약 면 · 구분선 yellow-600 · 라벨 t3/값 t5 · 세부목표 한 줄씩 · 이름 + DayTag 칩 줄 · 첫 배치 띠 ⑤ 22.5 — store.ts localStorage 저장·복원(Map/Set 직렬화 · ?state= 이면 저장·복원 안 함 · ?reset=1 이면 지움 · mocked 응답과 pagehide 때 저장)
- 증거(measure, 처음 구현이라 after 만): evidence/r28--{start--week-days,start--summary,settings--error,terms--default,withdraw--default,goal-detail--error}@mobile--after.json · 뒤로 아이콘 svg x=12 (잉크 왼쪽 끝 ≈ 12+7.6 = 19.6 = 본문 선 20 ±1) · 버튼 44×44 · start 진행 덩어리 y 18~50(높이 32) = 머리 줄 12~56 가운데 · 오른쪽 끝 x340 = 본문 선 · 5/6 이름→요일 줄 8 · 줄→다음 이름 20 · 머리띠→첫 이름 12 · 묶음→다음 머리띠 32 · 요일 칸 40.6×44 · 6/6 제목 줄 80 · 제목 줄→요약 면 20 · 요약 면→첫 배치 띠 16 · 라벨 글자 대비 6.41 · 값 10.29 · 칩 8.93 · tablet 은 evidence/r28t--* 
- 같은 원인(뒤로 아이콘): BackButton · back-btn 사용처 전부(shell.tsx 한 곳 + start) 함께 고침 · 목록만: 없음(Grep BackButton · back-btn · `.back` 키)
- 검사 때문에 바꾼 값: 없음. 구현 중 보정 2건(설계값 변경 아님): 뒤로 버튼 margin-left 설계 시작값 x2_5 → x4+x0_5(-18) — iconOnly 44 박스에서 잉크 왼쪽 끝이 본문 선 ±1 이 되도록 측정으로 보정(22.1 「측정한 잉크 끝이 ±1 안이 되게 보정」) · SEED 규칙에 눌려 margin 이 안 먹어 `button.back-btn` 로 우선순위만 올림
- 22.5 확인: 처음엔 온보딩을 마쳐도 /today 에 샘플 목표 · 기본 배치가 남았다. 원인: startedEmpty 가 목표 목록 빈 시나리오에서만 켜지고, world.ts 의 샘플 목표 · 세부목표 · 체크리스트 · 기본 배치(PLAN)가 그 값을 보지 않음. 고침: 온보딩 완료 핸들러가 startedEmpty=true · allGoals/allSubs/allChecklists · blocksOn 기본 틀 · 주간 계획 트레이 샘플이 startedEmpty 면 빠짐. 확인(playwright): 온보딩 완료 → 새로 열기(/today) = 사용자 목표 1개 · 체크 1개만 · /goal-list = 사용자 목표만 · /week-plan 트레이 샘플 없음(고친 뒤) · ?state=default 는 샘플 시나리오 · ?reset=1 은 처음 값. 온보딩 화면을 끝까지 손으로 누른 것이 아니라 완료 API 를 직접 호출해 확인함(참고)
- 반송·질문: 없음 (문구 변경 없음 · 새 키 없음)
- 자체 확인(참고): start week-days · summary mobile/tablet 캡처를 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (240장 · 겹침 102/102 · 코드 해시 sha256:8c3d277d26d15b7d5ad0ec72e319660772f2a87dded359eb227063f45fe14029)
- 재작업: 2 (SEED iconOnly 가 Icon 자식을 요구 → Icon 으로 감쌈 · 요약 새싹 padding 제거) · 도구 메모: capture/measure 가 개발 서버를 직접 띄울 때 첫 요청이 느려 표시 검사에서 실패 → 서버를 먼저 띄워 두고 돌림(내가 띄운 서버는 종료함)

## 라운드 29 · 2026-12-21 · 처음 구현 (G2 · G3 재승인 반영 — fix-list 아님)
- 화면: 12개 · 화면×필수 상태 71칸 (routes.json 71줄 · review 7칸 = default · loading · empty · gap-week · error · week-planned · long-history) · Custom 1개 구현 (WeekPickerRow)
- 설치: 없음
- 바꾼 곳: `src/mocks/api.ts`(기록 주 색인 · `/api/review/weeks` 8주씩 · long/gap 모드) · `scenarios.ts`(review.gap-week · long-history) · `src/screens/review/index.tsx`(머리 [‹][›] · 시트 월 묶음 · 불러오기 · gap-week 본문) · `src/components/custom/WeekPickerRow/` · `src/lib/sheet.tsx`(picker 속성) · `src/styles/app.css`(`.wk-step` `.rv-step` `.wpk-*` `.wpr*` `.rv-gap*`) · `design/04-build/routes.json`
- 구현 요점: [‹][›] = SEED ActionButton neutralOutline small iconOnly(+Icon) 44×44, 기록 없는 주 건너뜀 · 기본 주는 끝 · 양 끝 disabled. 시트 [선택] 푸터 삭제 → 줄을 누르면 적용 · 닫힘 · 칩으로 포커스 복귀. 시트 70dvh 상한 · 목록만 스크롤 · sticky 월 제목 · 연도 구분 · 열 때 지금 주까지 불러와 가운데 스크롤 · 더 보기(불러오는 중 ProgressCircle) · 실패 InlineBanner + 다시 시도 · 끝 표시. gap-week = 사실 카드 + [마지막 기록 주 보기] + CTA(계획함이면 open-planned-week + planned-note), 그림 없음. mock: long-history 52주(연·월 경계 · 예정 0 주 포함 · 첫 더 보기 요청 실패 → 재시도 성공) · gap-week 는 기본 주만 비고 앞 9주 기록. `week-picker-sheet.done` 참조 0(content.json 은 그대로).
- 같은 원인(수평 확장): week-plan · month-view 의 [<][>] 가 seed-map(ActionButton neutralOutline small iconOnly)과 달리 `.icon-btn` 로 그려져 있어 같은 부품(`.wk-step`)으로 맞춤 — 함께 고침: week-plan.default(week-prev/next) · month-view.default(month-prev/next). 목록만: settings · start 의 `.week-opt` 라디오(시트 아님 · 이번 범위 밖 — 줄 모양이 옛 값 그대로)
- 증거(measure): [‹][›] 44×44 · 칩 높이 44 · 세 요소 상단 좌표 같음 → `evidence/r29-nav-mobile--review--default@mobile--after.json` · `r29-nav-tablet--review--default@tablet--after.json`. ›잉크 오른쪽 끝 = 본문 선: mobile 340=340 · tablet 788=788 (박스 margin-right −17 로 보정, 별도 픽셀 측정) · 시트: `evidence/r29-sheet-mobile--review--long-history--week-picker-sheet@mobile--after.json`(높이 555.8 ≤ 560=70%) · `…@tablet--after.json`(724 ≤ 826) · 줄 높이 48 · 더 보기 44 · 월 제목 32. 별도 playwright 확인(참고): 높이 상한 0.70, sticky 월 제목, 열 때 지금 주 줄이 목록 가운데, 줄 선택 → 닫힘 + 칩 포커스, 더 보기 실패 → 배너(더 보기 버튼 숨김) → 다시 시도 성공 → 새 줄 9번에 포커스
- 검사 때문에 바꾼 값: 없음
- 반송·질문 (막지 않음):
  - ux-writer: ① 연도 구분 줄에 쓸 「{year}년」 단독 키 없음 — 연도 구분은 글자 없이 선만 그림(월 제목 「2025년 12월」에 연도가 있음) ② 「불러오는 중」 글자 키 없음 — 더 보기 버튼은 진행 표시 + 「이전 주 더 보기」 글자 유지, aria-label 에 more-loading-aria ③ 줄 이름이 달을 넘는 주(예 「10월 4주 · 10월 26일 ~ 11월 1일」)는 360 폭에서 말줄임으로 끝 날짜가 잘림 — 범위에서 달을 반복하지 않는 표기 등 검토 필요(같은 달 주는 common.week.range-same-month 로 줄여 맞음)
  - rules-builder: 23.1 의 › 잉크 정렬 — 바깥 테두리가 있는 neutralOutline 박스가 본문 선보다 17px 오른쪽으로 나와 360 폭에서 화면 가장자리에서 3px 거리 · 줄 이름 기준을 「그 주 시작일이 든 달」로 통일하려고 chip · 줄 모두 시작일 기준 월·주차로 계산(week-plan 등의 weekName 목요일 기준과 다름)
- 자체 확인(참고): gap-week mobile/tablet · long-history 시트 캡처를 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (252장 · 겹침 110/110 · 코드 해시 sha256:39aef13735d1063c412ae3aaddbf6ef24ef06a528a96b846e6ee1ed027becfab)
- 재작업: 3 (iconOnly 는 Icon 자식 필요 · 행 폭 minmax(0,1fr) · gap-week CTA 하단 배치) · 내가 띄운 개발 서버는 종료

## 라운드 30 · 2026-12-21 · fix-list r20 (수정 라운드 30 · 이 묶음 2/3 회차 · G2 · G3 재승인 반영)
- 화면: 12개 · 화면×필수 상태 71칸 (routes.json 71줄) · Custom 변경 없음(WeekPickerRow 그대로)
- 설치: 없음
- fix-list: rv-112 → 수정 · rv-114 → 수정 · rv-113 → 수정 · (남은 open) rv-111 · rv-115 · rv-116 · rv-117 · rv-118 · rv-119 → 모두 이번 라운드에 함께 수정/확인 · 반송 없음
- 원인과 고친 곳
  - rv-112 (겹침 캡처에서 시트 잘림): ① 페이지가 화면보다 길면(예: 오늘 화면 · 놓친 일 근처로 스크롤) 전체 페이지 캡처가 창 크기를 늘려 고정 위치 시트 · 70dvh 가 다시 계산되고 시트 안쪽이 다시 칠해지지 않음 ② SEED 시트의 `::after`(아래 채움 200vh)가 안쪽 목록이 커진 뒤에도 시트 안쪽 칠을 막음(주 고르기 시트 더 불러오기 · 실패 줄 캡처에서 일관되게 재현 — 이 `::after` 만 끄면 사라짐). 고침: `src/lib/sheet.tsx` 시트가 열려 있는 동안 페이지 고정(`lockPage`: body fixed · 높이 100dvh · #root 잘라냄 · 보던 자리는 앱을 위로 밀어 유지 · 닫으면 스크롤 위치 복귀 — 직접 확인: scrollY 600 에서 열고 Esc 로 닫아도 600 · 버튼 위치 317 그대로) + `src/styles/app.css` `.sheet::after { display: none }` + 주 고르기 시트는 줄을 먼저 불러온 뒤 열도록(`openPicker` — 열린 뒤 높이가 바뀌지 않게). 캡처 파일 크기 = 모든 mobile 겹침 시트 1600(=800×2) 확인.
  - rv-114: 줄 이름 · 월 묶음 · 연도 구분 모두 `weekParts`(4번째 날 기준 · lib/dates.ts · content common.week.name 과 같은 값). 11/30 ~ 12/6 = 12월 묶음 「1주」. 읽기 이름(aria)은 `week-option` 풀 이름(「12월 1주 · …」) 유지.
  - rv-113: 줄 이름 `row-name`(「{week}주 · {range}」) · `row-range`(「{startMonth}.{startDay} ~ {endMonth}.{endDay}」). 이번 주 · 지난주 줄은 기존 이름 유지. 360 폭 52줄 전부 말줄임 0 (name.scrollWidth ≤ clientWidth · 칸 194), 820 폭 306 칸에서도 0.
  - rv-111: `.rv-step` 의 `margin-right: -17` 삭제 → 상자 오른쪽 끝 = 본문 선.
  - rv-115: `.wpk-year` 안에 `year-title` 글자(t6 bold · fg-neutral · 아래 간격 x1). rv-116: SEED InlineBanner `Content > Description + InlineBanner.Link`(아이콘 없음 · 세로 쌓기 · 링크 높이 44). rv-117: `ResponsiveDialog.CloseButton`(GlyphIcon close 24 · 44×44 · `common.action.close` · testid `week-picker-close`) — picker 시트만. rv-118: `.week-opt` 왼쪽 20 칸 + 체크 앞자리(설정 · 시작 화면 같은 클래스라 함께 바뀜 · 오른쪽 체크 자리 삭제).
- 증거(measure · 이번 라운드는 코드를 먼저 고치고 잰 것이라 before 기록 없음 — after 만):
  - rv-111: evidence/rv-111--review--default@mobile--after.json (›·‹ 박스 44×44 · › right 340 = 본문 선 340) · evidence/rv-111--review--default@tablet--after.json (› right 788 = 콘텐츠 끝 788) · evidence/rv-111--week-plan--default@mobile--after.json (week-next right 340 · .wp-head right 340) · evidence/rv-111--month-view--default@mobile--after.json (month-next right 340)
  - rv-112: evidence/rv-112--review--long-history--week-picker-more@mobile--after.json (시트 y240 h560 · row-9 y898 · 닫기 306~350) · evidence/rv-112--review--long-history--week-picker-load-error@mobile--after.json (실패 줄 20~340 h91) · evidence/rv-112--today--missed--reschedule-sheet@mobile--after.json (시트 y530 h270 · 일 칸 sun 302~344 보임)
  - rv-113: evidence/rv-113--review--gap-week--week-picker-sheet@mobile--after.json (「1주 · 11.30 ~ 12.6」 칸 194 안에 한 줄)
  - rv-114: evidence/rv-114--review--default--week-picker-sheet@mobile--after.json (월 제목 「12월」 「11월」)
  - rv-116: evidence/rv-116--review--long-history--week-picker-load-error@mobile--after.json · @tablet--after.json ([다시 시도] 44.5×44 · 아이콘 없음 · 배너 면 rgb(253,240,240))
  - rv-117: evidence/rv-117--review--default--week-picker-sheet@mobile--after.json (닫기 44×44 · right 350 → 아이콘 잉크 오른쪽 끝 340 = 목록 안쪽 오른쪽 선 · 제목 세로 가운데와 같음: mobile 279 = 279 · tablet 267 = 267 별도 측정)
- 같은 원인: rv-112(겹침 시트 잘림) → 모든 `Sheet` 가 같은 `lib/sheet.tsx` 라 한 곳에서 함께 고침 · 확인: 모든 mobile 겹침 시트 캡처 64장의 파일 크기 · 안쪽 칠 검사. rv-118 → `.week-opt` 쓰는 settings `week-start-sheet` · start `week-days-late` 함께 고침(settings 시트 직접 확인). rv-111 → week-plan · month-view 의 `.wk-step` 은 같은 부품이고 별도 margin 이 없어 이미 본문 선(340)에 맞음 — 측정만. 목록만: 없음(Grep `margin-right: calc(var(--seed-dimension-x1) * -4.25)` · `.week-opt` · `wpk-year`).
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (새 키 모두 content.json 에 있었음 · 문구 지어 넣지 않음). 참고(막지 않음): 칩 글자(week-option, 「n월 m주 · 11월 30일 ~ 12월 6일」)는 두 달 걸친 주에서 360 폭에서 말줄임이 날 수 있음(칩은 23.1 규칙상 말줄임 허용) — 필요하면 칩용 짧은 키를 ux-writer 가 정할 것. capture 의 overlaySettleMs 기본 300ms 가 SEED 시트 슬라이드 약 300ms 와 비슷해 슬라이드 막바지에 찍힐 수 있음(config.capture.overlaySettleMs 500 으로 올리면 안전 — config 는 사용자 몫).
- F6 흐름 확인(rv-119 · Playwright 로 실제 조작, 360 폭 · long-history/gap-week 시나리오): ① 돌아보기 열림 칩 「지난주」 ② 칩 누름 → 시트 열림 8줄 · 선택 줄 「지난주」 · 닫기 × 1개 ③ [이전 주 더 보기] → 실패 줄 「이전 주를 더 불러오지 못했어요」 + [다시 시도] · 더 보기 버튼 사라짐 ④ [다시 시도] → 16줄 · 실패 줄 0 · 포커스 week-picker-row-9 ⑤ 계속 불러오면 52줄 · 「여기까지가 처음 기록이에요」 · 연도 구분 「2025년」 ⑥ 줄 탭 → 시트 닫힘 · 칩 「11월 3주 · 11월 16일 ~ 22일」 · 포커스 칩 ⑦ ‹ → 「10월 5주 · 10월 26일 ~ 11월 1일」 · › → 다시 「11월 3주」 ⑧ gap-week: 사실 카드 「이 주는 놓은 일이 없었어요」 + [마지막 기록 주 보기] → 「12월 1주 · 11월 30일 ~ 12월 6일」 링 보임 ⑨ 시트 닫기 × → 닫힘 · 포커스 칩. 페이지 오류 0. 막힘 없음.
- 자체 확인(참고): 주 고르기 시트 mobile · tablet · 실패 줄 · reschedule-sheet · 설정 주 시작 요일 시트를 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (252장 · 겹침 110/110 · 코드 해시 sha256:ac856d066b8123797f9a8a2115d437919de1ad8fc851662ca206b0ac2db31ddb)
- 재작업: 4 (잘림 원인 추적 — 열기 전 불러오기 → 페이지 고정 → 스크롤 위치 보존 → `::after` 끄기 · SEED CloseButton 의 margin/padding 덮기 · 링크 세로 쌓기) · 내가 띄운 개발 서버는 종료

## 라운드 31 · 2026-12-21 · fix-list r21 (최종 검수 라운드 21 FAIL)
- 화면: 13개 · 화면×필수 상태 71칸 · Custom 24개 (신규 구현 없음 · 설계 파일 변경 없음)
- 설치: 없음
- fix-list: rv-120 → 수정 · rv-121 → 수정 · rv-119 → 수정(조작 기록)
- 증거(measure · before 는 같은 라운드 검수 측정 `rv-120--…--audit.json` 이 대신함):
  - rv-120 load-error@mobile: evidence/rv-120--review--long-history--week-picker-load-error@mobile--after.json — [다시 시도] y 730 h 44 → 아래 끝 774 ≤ 목록 아래 끝 800 (전: 777~821 · 반쯤 잘림) · 실패 줄 693~784(91) 전체가 목록 안. @tablet--after.json 도 같이 잼(회귀 없음)
  - rv-120 more@mobile: evidence/rv-120--review--long-history--week-picker-more@mobile--after.json — row-9 y 687~735 (목록 칸 310~800 안 · 전: y 898 밖) · 포커스 = week-picker-row-9(조작 확인) · 스크롤 위치 0 → 195 유지(전: 164 → 0 으로 점프). @tablet--after.json 같이 잼
  - 캡처: design/04-build/captures/review--long-history--week-picker-more@mobile.png · …load-error@mobile.png 를 직접 열어 새 줄 · [다시 시도]가 보임 확인
  - rv-121: tablet start terms-sheet 딤 뒤 [카카오로 시작하기] 가 딤 아래로 내려감(백드롭 z-index auto → 10 · 직접 연 캡처로 확인 · 참고)
- 원인과 고친 곳
  - rv-120 ② 맨 위로 돌아감: `src/screens/review/index.tsx` 의 「처음 스크롤」 대기표시(scrollPending)가 시트가 열린 뒤 목록이 붙는 순간에 소비되지 않고 남아 있다가, 더 불러오기로 rows 가 바뀔 때 layout effect 가 「지금 보는 주를 가운데로」 스크롤을 다시 실행해 맨 위로 되돌렸다(scrollTop 에 쓰는 줄을 호출 기록으로 확인). → 목록 콜백 ref(`attachList`)가 붙는 순간에 한 번만 가운데 스크롤하도록 옮기고 effect 에서는 뺌. 부수 효과: 깊은 주를 보고 있을 때 처음 가운데 스크롤도 이제 열릴 때 실제로 적용됨.
  - rv-120 ① · ② 새 줄/실패 줄: layout effect 가 (a) 더 불러온 뒤 첫 새 줄에 포커스(preventScroll) + 안 보이면 필요한 만큼만 스크롤, (b) `more === "error"` 이면 실패 줄 전체(본문 아래 안쪽 여백 `padding-bottom` 제외)가 보이게 스크롤(애니메이션 없음).
  - rv-121: SEED 딤(`.seed-content-dialog__backdrop`)은 z-index 가 비어(`--dialog-z-index` 가 positioner 에만 있음) DOM 순서로만 쌓여, 뒤에 오는 `position: relative`/`sticky` 하단 버튼(`.start-foot` · `.rv-cta` · `.app-tabbar`)이 딤 위로 비쳤다 → `src/styles/app.css` 끝에 딤 z-index 10 · positioner 11 (`body …` 로 SEED 중복 규칙보다 우선). 한 규칙이라 같은 원인의 다른 고정 하단 버튼(review `.rv-cta` · 탭바 · 목표 입력 `.start-foot`)도 함께 해결.
- 같은 원인: rv-120 → 목록 대기표시가 effect 로 소비되던 곳은 이 화면 한 곳(`scrollPending` 사용처 grep: review 만) · 없음. rv-121 → 함께 고침: 모든 시트·다이얼로그 화면의 하단 고정 버튼(딤 규칙 한 곳) · 목록만: 없음.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (문구 키 추가 없음)
- rv-119 F6 흐름 조작 기록 (Playwright · 360×800 · long-history / gap-week · 고친 코드로 실제 조작):
  1) 돌아보기 열림 칩 「지난주」 → 2) [‹] 칩 「12월 1주 · 11월 30일 ~ 12월 6일」 → [›] 칩 「지난주」 복귀
  3) 칩 누름 → 시트 열림(8줄 · 맨 위) → 맨 아래로 스크롤 → [이전 주 더 보기] → 첫 시도 실패: 실패 줄 전체 보임 · [다시 시도] 보임
  4) [다시 시도] → 성공: 스크롤 위치 유지(195) · 첫 새 줄 row-9 가 목록 안 · 포커스 = week-picker-row-9
  5) 계속 더 보기 → 끝 표시(week-picker-end) 보임 · 포커스 = 마지막 새 줄(row-49)
  6) 줄 탭(row-3) → 바로 적용 · 시트 닫힘 · 칩 「11월 4주 · 11월 23일 ~ 29일」 · 포커스 = week-select-button
  7) 다시 열기 → 시트 8줄로 새로 시작 · 닫기 × → 시트 닫힘 · 포커스 = week-select-button
  8) long-history 에서 [‹] 44번 → 가장 오래된 주(12월 3주 · 12월 15일 ~ 21일)에서 멈춤(쉬었던 주 없음 — 데이터에 쉬었던 주는 gap-week 시나리오에만 있음)
  9) gap-week: 시작 칩 「지난주」 · 쉬었던 주 카드 · [마지막 기록 주 보기] 있음 → 시트 열고 닫기 × → [마지막 기록 주 보기] → 칩 「12월 1주 · 11월 30일 ~ 12월 6일」 · 시트 안 열림 · 쉬었던 주 카드 사라짐
  tablet 은 목록이 짧아 스크롤 없이 같은 흐름이 통과(실패 줄 · 새 줄 보임 · 포커스 row-9). 확인 안 한 것: 시트 열린 채 [‹ ›] 는 딤 때문에 누를 수 없음(정상).
- 캡처 안정성: 캡처는 config 의 settleMs 2000 뒤에 찍어 슬라이드가 끝난 모습이 찍힘(more · load-error 캡처를 열어 확인). design/config.json 은 건드리지 않음.
- 자체 확인(참고): 실패 줄 배너 모서리가 각져 보임(SEED InlineBanner 기본 · 이번 지적 아님) — 반송 안 함, 검수 판단 몫.
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS (71/71) · capture PASS (252장 · 겹침 110/110 · 코드 해시 sha256:5d73d94fa2e80133794e677b59437ebcc97636e9fa56c0c1ceea685c4df03f37)
- 재작업: 1 (실패 줄 아래 안쪽 여백까지 포함하도록 스크롤 목표를 고치고 다시 캡처)

## 라운드 32 · 2026-12-22 · 승인된 설계 변경 반영 (G2·G3 재승인 뒤)
- 화면: 13개 · 화면×필수 상태 76칸 (routes.json 76줄) · Custom 3개 신규 구현(CategoryChip · WeekCell · WeekMonthCard), WeekPickerRow 삭제
- 설치: 없음
- 구현 A (분야 아이콘): 목 데이터 category · sampleId 추가(분야 바꾸면 sampleId 비움 · "매일 글쓰기" = life) · 아이콘 결정 함수 `src/lib/goalIcon.ts` 하나(`iconFor`) · start 의 target 고정과 mocks/api.ts 의 goal 고정 제거 · GlyphIcon 에 health · study · life 추가 · 추가·수정 폼에 CategoryChip 5개(높이 52) + category-required-note · 온보딩 직접 입력 "분야 [바꾸기]" 줄 + SEED Menu + 노란 300ms 깜빡임 · 목표 상세 분야 라벨.
- 구현 B (주 고르기 화면): `src/screens/week-picker/` — default · loading · year-loading · error · long-history. 모바일 전체 화면 · 태블릿 가운데 대화상자(640 · 높이 85% · 2열). 선택하면 `replaceBack('/review?week=…')`(뒤로 가기가 이 화면을 거치지 않음). 옛 review 주 고르기 시트 코드 · CSS · review.long-history 상태 · `/api/review/weeks` 제거. 목: 3년(112주) 긴 기록 · 오래된 해는 첫 요청 실패(flaky) · error 는 첫 months 요청 실패.
- 구현 C: rv-123 실패 배너 모서리 r3(`.wpick-error`) · 제목 프로그램 포커스 링은 `:focus-visible` 일 때만(`src/lib/focus.ts` focusVisible 옵션 · 입력 수단 판별에서 보조키 제외 · 전역 `main :is(h1,h2,[tabindex="-1"]):focus:not(:focus-visible){outline:none}`). 마우스·터치 = 링 없음, 키보드 = 2px 실선 링.
- fix-list: 해당 없음 (설계 변경 반영 라운드)
- 증거 (`design/04-build/evidence/` · 모두 after · before 없음 = 신규):
  - r32-wp-cells--week-picker--long-history@mobile: 칸 67.5×(64~69) · 한 줄 4칸 · 글자/바탕 대비 레벨1~5 = 8.93 / 7.61 / 6.19 / 4.73 / 6.41 · 점선(기록 없음) 4.12(spec 예외) · 잠김 5.99 · aria-current 1개
  - r32-wp-dialog--week-picker--long-history@tablet: 대화상자 640×1003(화면 1180 의 85%) · 칸 61폭 · 카드 294폭 · 닫기 44×44 · 2열
  - r32-wp-default-gapdata--week-picker--default@mobile · @tablet: 기준 칸 67.5×69 · 메모 53.1×15(잘림 없음). 주의: week-picker default 는 기본 주 칸이 나오는 실제 시나리오가 없어, 임시로 gap 모드로 바꿔 잰 뒤 원복함(백업과 대조 확인). 이 측정은 이전 코드 해시 기준.
  - [이번 주로] 44 · 뒤로 44×44 · 연도 탭 44
  - r32-chips--goal-list--default--goal-form-sheet@mobile · @tablet: 칩 5개 한 줄 · 62.4×60 · 83.2×60
  - r32-direct--start--goal-select-direct@mobile: 분야 줄 44 · [바꾸기] 44(처음 36 → min-height 44 로 수정)
  - r32-picker--start--goal-select-direct--category-picker@mobile: 항목 240×46 · 팝업 240×230
- 같은 원인: 해당 없음 (fix 라운드 아님)
- 검사 때문에 바꾼 값: `tsc -b` 오류 5건 수정(미사용 PAGE 제거 · null 가드 · other→전체 매핑 · Menu.Item value 제거) — 설계 값 변경 없음. [바꾸기] 높이 36 → 44(design-rules 터치 44 기준).
- 반송·질문: 없음. 아래 content 키는 코드가 안 쓰므로 ux-writer 정리 대상(고치지 않음):
  - `screens.review.{default,week-planned,gap-week}.week-picker-sheet.*` 전부(title · year-title · month-title(-year) · row-* · more* · load-error · retry · end 등)
  - `screens.week-picker.{loading,year-loading,error,long-history}.*` 중 쓰는 것(loading.label · year-loading.label · error.title-error · error.title-error-year · error.retry) 외 전부(error.description 포함)
  - `screens.week-picker.default.cell-aria-this-week`
  - `screens.start.goal-select-direct.category-picker-title`
  - `common.category.icon-aria`
  - 확인 못 함(동적 키 조합이라 정적 검색 불확실): `screens.review.*.week-bars-legend` · `screens.goal-detail.default.goal-week-line`
- 자체 확인(참고): 새 아이콘 3종은 40/28/24/20 에서 구분되나 life 의 해 광선이 작음. 흐름(review→week-picker→칸 선택→뒤로=today · 닫기·ESC · 폼 분야 필수 안내 · 분야 라벨)은 Playwright 로 직접 확인. 눈 확인은 완료 근거 아님.
- 게이트: tsc(-b) 0 · build 0 · eslint 0 · lint-tokens PASS(7/7) · lint-code-copy PASS(1/1) · check-coverage PASS (76/76 · 겹침 52/52) · capture PASS (256장 · 겹침 104/104 · 코드 해시 sha256:076d477151a994f2f8aa53e148ef1a10422cb0c0cdd19f0252be97fe7a5a6708)
- 재작업: 1 (tsc -b 오류 · [바꾸기] 높이 수정 뒤 재실행)

## 라운드 33 · 2026-12-22 · fix-list r23 (최종 검수 라운드 23 · 규칙 24.4 변경 반영)
- 화면: 12개 · 화면×필수 상태 76칸(routes.json 76줄 · 256장) · Custom 변경 1개(WeekCell 스타일)
- 설치: 없음
- fix-list: rv-125 → 수정 · rv-127 → 수정 · rv-124 → 수정 · rv-128 → 수정 · rv-126 → 수정 · rv-129 → 수정(mock 보강). 반송 없음
- 증거(after 만 — 수정 전 측정은 하지 못함, 코드를 먼저 고친 뒤 측정):
  - rv-127: evidence/rv-127-124-128--week-picker--long-history@mobile--after.json — 점선 칸 글자 rgb(117,91,34)(fg-neutral-muted) · 흰 면 대비 6.41 : 1 (이전 yellow-700 4.12 : 1)
  - rv-128: 같은 파일 + evidence/rv-128-t--week-picker--long-history@tablet--after.json — 이유 줄 높이 20(t2 한 줄 유지) · 글자 rgb(117,91,34) · 바탕 rgb(255,247,222) 대비 5.99 : 1 (tablet 다이얼로그 흰 바탕 6.41 : 1) · 폭 123.1
  - rv-125: evidence/rv-125--week-picker--loading@mobile--after.json — Skeleton 배경 rgb(251,220,101)(yellow-300) · 이전 rgb(243,244,245). year-loading: evidence/rv-125-y--week-picker--year-loading@mobile--after.json(칸 yellow-300 · 연도 탭 막대는 이 상태에 없어 선택자 없음 처리 → measure 22/24)
  - rv-124: 지금 보는 주 outline-offset = var(--seed-dimension-x1)(4px) · 포커스 시 calc(x1 * 2)(8px) — CSS 값 확인, 틈 4px 픽셀 측정은 남기지 못함(참고)
- 같은 원인: rv-125 → 원인 = SEED Skeleton 색을 .skeleton-rows 안에서만 yellow-300 으로 덮어 week-picker 는 SEED 기본 회색 · 함께 고침: week-picker.loading · week-picker.year-loading · 목록만: 없음(src/screens 의 Skeleton 사용처는 모두 .skeleton-rows 아래)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고(rules-builder): rv-129 모양은 long-history 에서 2026년(기본 주가 든 해)을 「기본 주만 있는 해」로 그려 구현했다 — 그 대가로 long-history 의 지금 보는 주는 기본 주 칸(실선 · 「놓은 일 없음」)이 되어 80~100% 칸 위 지금 보는 주 모양은 이 캡처에 나오지 않는다(2025 · 2024 탭 칸은 그대로). 필요하면 별도 상태 없이 보일 방법을 정해 달라
- 변경 파일: src/styles/app.css(점선 칸 글자 · outline-offset · 이유 줄 · Skeleton 색) · src/screens/week-picker/index.tsx(보이는 이유 줄 · aria-describedby · loading/year-loading/error 에서 숨김) · src/assets/icon/life.svg(광선 제거 · 해 r3) · src/mocks/api.ts · src/mocks/scenarios.ts(baseOnlyYear · long-history)
- 자체 확인(참고): 이유 줄은 mobile · tablet 모두 한 줄로 [이번 주로] 아래 오른쪽
- 게이트: tsc 0 · build 0 · lint-tokens PASS(7/7) · lint-code-copy PASS(1/1) · check-coverage PASS(76/76 · 겹침 52/52) · capture PASS(256/256 · 겹침 104/104 · 코드 해시 sha256:e56cbc49b436171000f018acb52f04752445aaf362274e98de9b36b9b6c13dce)
- 재작업: 1 (rv-129 mock 에서 기본 주 칸이 기록 칸으로 나와 수정 후 재캡처)

## 라운드 34 · 2026-12-22 · fix-list 없음(최종 검수 라운드 24 Minor rv-130 · rv-131 · rv-132 · G3 재승인 반영)
- 화면: 14개 · 화면×필수 상태 76칸 (변경 없음) · Custom 변경 1개(WeekMonthCard 값 없음 머리)
- 설치: 없음
- 증거(after — 이 라운드는 before 측정 없이 코드 먼저 고침):
  - rv-124: evidence/rv-124--week-picker--long-history@mobile--after.json · @tablet--after.json — 지금 보는 주 칸 `2주 100%`(지난주 12월 2주)가 aria-current 로 잡히고 이웃 칸 1주 63% · 3주 진행 중 등 같은 진하기 칸 사이에 있음(25/25 통과). 틈 4px 는 CSS(outline-offset x1) 확인
  - rv-131: evidence/rv-131--week-picker--year-loading@mobile · @tablet--after.json, rv-131--week-picker--error@mobile · @tablet--after.json — `week-picker-current-reason` 이 두 상태 모두 잡힘(16/16 통과 · 비활성 [지난주로] 와 함께). loading(연도 목록 대기) · 연도 목록 실패는 기본 주를 몰라 안 그림
  - rv-132: evidence/rv-132--week-picker--default@mobile · @tablet--after.json (평균 있는 머리 .wmc-head · .wmc-rate) + 평균 없는 머리: evidence/rv-132--week-picker--default-week-gap--after.json · 스크린샷 rv-132--week-picker--default-week-gap@mobile · @tablet--after.png (`/week-picker?state=default&week=2026-12-07`, measure 가 ?week 변형을 못 열어 Playwright 임시 스크립트로 같은 값을 잼 — measure 산출물 아님, 참고 증거) — 머리 높이 32 · 값 줄 높이 19 한 줄 · 360 폭 머리 오른쪽 끝 = 머리 오른쪽 끝(잘림 없음) · 라벨 「평균 달성률」(12px) + 「끝난 주 없음」(14px regular fg-neutral-muted) · 가로 넘침 없음(scrollWidth 360) · tablet 다이얼로그 2열 폭에서도 한 줄 · 이유 줄 「이미 지난주를 보고 있어요」 · 연도 탭 2026 · 2025
- 변경 내용:
  - rv-131: week-picker `showReasonId = isDefaultWeek`(상태 이름 · 로딩 분기 제거). 문구는 해당 상태 키가 없어 default `current-reason-same` 사용
  - rv-132: WeekMonthCard 에 `rateValueSr` 추가 · 값 없음이면 보이는 글자 `month-rate-none`(.wmc-rate-none t4 regular fg-neutral-muted, aria-hidden) + 낭독 전용 `month-rate-none-label`(visually-hidden) · 라벨은 항상 `month-rate-label`
  - rv-130: long-history 에서 baseOnlyYear 제거(옵션 자체 삭제) · 칸이 전부 점선인 달은 카드를 그리지 않는 규칙을 모든 모드의 공통 규칙으로 일반화
  - 「기본 주만 있는 해」: mock gap 모드를 기본 주 앞 50주를 쉬고 그 앞 9주(지난해 12월 4주까지)에만 기록이 있게 바꿈(GAP_REST=50) — review.gap-week 와 week-picker 가 같은 데이터. 주 고르기 mock 은 mode "auto": 직전 돌아보기가 gap 이었으면 gap · 돌아보기를 안 거치고 `?week=` 가 기본 주 id 면 gap · 그 밖에는 real(기본 default 는 지난주 100% 그대로)
- 같은 원인: rv-131 → 원인 = 이유 줄 조건이 상태 이름·로딩 분기라 기본 주를 아는 상태까지 숨김 · 함께 고침: week-picker.year-loading · week-picker.error · 목록만: 없음(다른 화면의 비활성 이유 줄은 `src/screens` Grep 결과 week-picker 뿐)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: review.gap-week 캡처 데이터가 바뀜(마지막 기록 주 = 지난해 12월 4주) — 계약 칸·화면은 그대로
- 자체 확인(참고): gap 변형 스크린샷에서 12월 카드 한 장 · 점선/실선(놓은 일 없음)/진행 중 칸 3개
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(코드 해시 sha256:3ff79c42cc662f6ec0bcdca7b4d79beeff18b46362ab5afd147b3dc291153c4b · 캡처 파일 257개 incl. index.json)
- 재작업: 0

## 라운드 35 · 2026-12-22 · fix-list 없음(최종 검수 라운드 25 Minor rv-133 · G3 재승인 반영)
- 화면: 14개 · 화면×필수 상태 76칸 (변경 없음) · Custom 변경 0개
- 설치: 없음
- 확인 결과(코드 변경 없음): week-picker 월 평균은 src/mocks/api.ts pickerMonths 가 「끝난(recorded · 예정 1개 이상) 주」의 완료 합 ÷ 예정 합으로 내고 src/lib/rate.ts percent 가 예정 합 0 이면 null → 화면(src/screens/week-picker/index.tsx:227 · 235~237)이 null 이면 `month-rate-none` · `month-rate-none-label`(낭독) · `month-none-aria` 를 쓴다. 끝난 주 0개와 끝난 주가 모두 예정 0개인 두 경우 모두 같은 null 경로 = 24.3 조건과 일치. 모든 주가 점선(none)인 달은 api.ts:532 `list.some(kind !== "none")` 필터로 카드를 그리지 않음 — 그대로 남아 있음. 문구는 content.json 키로만(코드에 직접 문구 없음)
- 증거(참고): evidence/rv-133--week-picker--default-week-gap@mobile--after.png · @tablet--after.png (`/week-picker?state=default&week=2026-12-07` · 12월 카드 머리 「평균 달성률 / 계산할 주 없음」 · 이유 문구 낭독 전용 「평균을 낼 끝난 주가 없음」 · 칸 1주 없음 · 2주 놓은 일 없음 · 3주 진행 중). Playwright 임시 스크립트로 캡처(measure 산출물 아님)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 두 크기 모두 카드 머리 값 자리에 「계산할 주 없음」 한 줄로 보임(텍스트 추출 확인)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(256/256 · 겹침 104/104 · 코드 해시 sha256:dce38e7337b54e10fbf50081ce95feea9a59a1e797140e7033d41d2f0727fc2b)
- 재작업: 0

## 라운드 36 · 2026-12-22 · fix-list 없음(최종 검수 라운드 26 Minor rv-134 · 설계 파일 변경 없음)
- 화면: 14개 · 화면×필수 상태 76칸 (변경 없음) · Custom 변경 0개
- 설치: 없음
- 원인: 지난 목표 「다시 시작」 성공 뒤 이동한 화면(태블릿 /goal-detail?goal=새 id · 모바일 /goal-list)이 목록 · 새 목표 상세를 처음 불러오는 동안(데이터 null) Skeleton 을 그리고, 토스트는 이동 즉시 떠서 두 번째 캡처가 뼈대 상태로 찍힘. 실제 사용자도 같은 순간 뼈대를 볼 수 있음
- 수정: src/lib/api.ts 에 prime()(이동 전에 받아 둔 응답을 4초간 보관) · useFetch 초깃값이 보관된 응답을 쓰고 뒤에서 다시 불러와 맞춤. src/screens/past-goals/index.tsx doRestart 가 이동 · 토스트 전에 /api/goals(태블릿은 /api/goals/{새 id} 포함)를 prime 한 뒤 이동. routes.json 은 계약(overlays) 그대로라 건드리지 않음
- 증거: evidence/rv-134--past-goals--restarted-toast@mobile--after.png · @tablet--after.png (captures 의 같은 이름 캡처 복사 · measure 산출물 아님)
- 같은 패턴 확인(고치지 않음): 토스트 + 목록 재조회는 goals.tsx 삭제 되돌리기(q.reload — 데이터 유지된 채 다시 불러오므로 뼈대 안 뜸) · 삭제 뒤 q.reload() 도 data 유지라 뼈대 없음. 이동 + 토스트 패턴(past-goals 외 month-view · review · settings · start · today · week-plan · withdraw · notice)은 이동 대상 화면이 처음 불러오는 경로이나 이번 지적 범위 밖이라 코드 변경 없음 — 같은 증상이 보이면 prime() 로 같은 방식 적용 가능
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 두 크기 모두 토스트 「다시 시작했어요」 뒤에 목록 카드 4장이 그려져 있음(태블릿은 새 목표 선택 · 오른쪽 상세 그려짐)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS(코드 해시 sha256:3567fbb99b096ab2b9103e211bd6fbbb976308b8d16dee886d5a66a078004c20)
- 재작업: 0

## 라운드 37 · 2026-12-22 · 수정 라운드 (G2 · G3 재승인 반영 + rv-135)
- 화면: 변경 3개(week-picker · start · past-goals) · 필수 상태 칸 +1(week-picker.gap-year, 두 크기) · 겹침 화면 +1(start.goal-select-direct.category-required-picker, 두 크기) · routes.json 77줄 · Custom 0개 추가
- 설치: 없음
- fix-list: rv-135 → 수정(제품 쪽 — 시트를 먼저 닫음)
- 증거: rv-135 → evidence/rv-135--past-goals--detail--restarted-toast@mobile--after.json (캡처 이미지 720×1748 → 720×1600, `file` 로 확인) · gap-year → evidence/r37-gap-year--week-picker--gap-year@{mobile,tablet}--after.json · category-required-picker → evidence/r37-required-picker--start--goal-select-direct--category-required-picker@{mobile,tablet}--after.json
- 같은 원인: rv-135 → 원인 = 성공 응답 뒤 시트 닫힘이 prime 대기 뒤 이동과 같은 순간에 일어남 · 같은 코드 모양을 src/screens 에서 `prime(` 호출 뒤 `set…(false)` 로 찾음 → past-goals 외 없음 (Grep)
- 구현: scenarios.ts week-picker.gap-year = weekPickerApi({mode:"gap"}) + reviewApi({mode:"gap"}) (두 함수 모두 gap 모드를 이미 받음) · routes.json gap-year 줄 + category-required-picker 겹침 화면(screens.json overlays 와 같음)
- flows 1g 확인: 연도 탭 = 카드가 하나라도 생기는 해 — 코드(/api/week-picker/years: 점선 아닌 칸이 든 달이 있는 해)와 같음, 수정 없음 · pc-85 복귀 = replaceBack(한 칸 뒤로 + 그 review 항목 ?week= 바꿔치기)으로 이미 구현돼 있음, 수정 없음 · [이번 주로]도 같은 함수
- rv-135 수정: src/screens/past-goals/index.tsx doRestart — setSaving(false)·setRestart(false)를 prime 앞으로 옮기고 prime 뒤 두 프레임 기다린 뒤 이동·토스트
- category-required-picker 를 열기 위한 수정(캡처가 waitFor 를 못 찾음): goal-select-direct 목업 draft 의 직접 입력 목표에 분야를 넣지 않음(src/mocks/api.ts · 필터 「건강」을 따라 정해진 모습은 그대로) · start/index.tsx `g.category ?? null` · elseCat 를 elsewhere 일 때만 계산(분야 미선택 때 없는 키 `category.other` 콘솔 오류 방지)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): gap-year 두 크기 — 2026 · 2025 탭, 12월 카드 하나(1주 점선 · 2주 기본 주 굵은 선 · 3주 진행 중), [지난주로] 비활성 · 필수 분야 안내 팝오버에 「분야를 골라 주세요」와 분야 목록이 보임
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (260/260장 · 겹침 106/106 · 코드 해시 sha256:fed827b3a843afef368498be8b68888c944d1d4557bdff6d914c97b0de667a58)
- 재작업: 1회 (category-required-picker 첫 캡처 실패 → 목업 draft 수정)

## 라운드 38 · 2026-12-22 · fix-list r38 (최종 검수 라운드 28 · rv-136)
- 화면: 변경 1곳 (start 선택 창 안내) · 설계 파일 변경 없음
- 설치: 없음
- fix-list: rv-136 → 수정 (design-rules 24.3 ② · 24.3 ④: 안내 글자 `--seed-color-fg-critical`)
- 증거: evidence/rv-136--start--goal-select-direct--category-required-picker@mobile--after.json · @tablet--after.json (글자색 rgb(117,91,34) → rgb(202,29,19) · 대비 5.68:1) · evidence/rv-136--goal-list--default--category-required-note@mobile--after.json (rgb(202,29,19) 유지 · 두 곳 같음)
- 같은 원인: rv-136 → SEED Menu.GroupLabel 이 글자색을 덮어씀 · 함께 고침: 없음 · 다른 GroupLabel 사용처 없음 (Grep `Menu.GroupLabel`)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS
- 재작업: 0

## 라운드 39 · 2026-12-22 · 실제 서버 연결 1차 (로그인 · 온보딩)
- 화면: 변경 1곳 (start — 모양 · 문구 · 상태 변경 없음) · 설계 파일 변경 없음 · 화면×필수 상태 260칸 그대로
- 설치: 없음
- 구현: `src/lib/env.ts`(VITE_API_MODE · Supabase 값) · `src/lib/session.ts`(주소 # 토큰 저장 후 주소에서 지움 · localStorage · live 에서 isLoggedIn = 세션 유무) · `src/lib/api.ts`(모든 /api 요청에 Authorization Bearer · 만료 1분 전 갱신 · 401 no-session/session-expired/bad-token 이면 갱신 1회 시도 뒤 세션 삭제 + `/start?login=error&reason=…` · 오류 본문 `{error:code}` 를 ApiError.code 로) · `src/main.tsx`·`src/mocks/browser.ts`(live 면 msw 끔) · `vite.config.ts`(live 일 때만 /api → VITE_WORKER_ORIGIN 프록시) · `.env.example`
- start 화면(live 만): [카카오로 시작하기] → 기존 약관 시트 동의 → 동의 값 sessionStorage 보관 → `/api/auth/kakao/start?next=/start` · 돌아오면(토큰 있음) POST /api/auth/kakao {terms, privacy} → next(terms → 약관 시트 다시 · goal-select → 온보딩 · today → /today) · `?login=error` 는 기존 로그인 오류 상태 · 로그인 전에는 /api/onboarding 을 부르지 않고 로그인 첫 화면 최소 값 사용 · 이미 로그인된 채 열어도 같은 확인을 한다
- mock 모드: 동작 그대로(분기는 API_LIVE 뿐)
- 세션 만료 안내는 start 의 기존 로그인 오류 상태(`login=error&reason=session-expired`)를 씀 — 별도 화면 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (새 문구 키 없음)
- 자체 확인(참고): mock 캡처 260장 중 257장 파일 동일 · 달라진 3장(past-goals--detail--restarted-toast@tablet · week-plan--default--placed-toast@tablet · withdraw--submitting@{mobile,tablet})은 토스트 · 진행 중 애니메이션 시점 차이로 보이며 이번 변경 범위 밖(live 연결 코드는 mock 에서 실행되지 않음). live 실서버 동작은 이번에 실행해 확인하지 못함(Worker · 카카오 환경 필요)
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (260/260장 · 겹침 106/106 · 코드 해시 sha256:b79a2fe62592fe3e412fcf926a30d8d73ca286d8bf7d67371ca305e626bdf0b0)
- 재작업: 0

## 라운드 39 보완 · 2026-12-22 · live 시작 화면 흰 화면 수정
- 화면: 변경 없음 · Custom 0개 추가
- 설치: 없음
- 원인: live 로그인 전 최소 값 `loginOnly()` 의 `today: ""` 가 `weekDates(d.today)` (start/index.tsx 의 화면 본문 공통 계산)에서 "Invalid time value" 를 던짐. start·end 의 빈 문자열은 `period.start && period.end` 로 막혀 있고 samples 빈 배열은 find/map 만 써서 안전함을 코드로 확인
- 고친 것: src/screens/start/index.tsx — `today` 를 한국 시간(UTC+9) 오늘로 채움 (`iso` · dates.ts 유틸). mock 경로는 손대지 않음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (live 확인은 코디네이터가 Worker 로)
- 자체 확인(참고): 첫 캡처 때 start--default@mobile 이 빈 화면으로 찍혔다가(개발 서버 갱신 직후 일시 현상) 재캡처에서 HEAD 와 같은 바이트(87181)로 돌아옴. 그 밖의 캡처 차이는 토스트·달력 겹침의 타이밍 흔들림(수정 전에도 있던 변경)
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (260/260 · sha256:b1dba3e57e555376675b1f7dc53a827a0725ad65aa9da41112ad69ba4cbe2aea)
- 재작업: 1 (캡처 재실행)

## 라운드 39 보완 2 · 2026-12-23 · 수정
- 화면: 변경 1개(start) · 화면×필수 상태 칸 수 변화 없음 · Custom 0개
- 설치: 없음
- 원인: live·세션 없음에서 login() 이 setTerms(false) 로 시트를 먼저 닫아 pushSheetEntry 정리 함수의 history.back() 이 location.assign 이동을 취소함
- 수정: src/screens/start/index.tsx login() — live·세션 없음 분기에서는 시트를 닫지 않고 동의 값 보관 후 location.assign 만 호출(버튼 loading 은 새 상태 redirecting). setTerms(false)·busy 처리는 mock/그 외 분기로 이동. mock 동작·문구·모양 변화 없음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (live 이동 확인은 코디네이터가 Worker 로)
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS (9/9, 첫 시도는 today tablet 겹침 클릭 타임아웃 2장으로 FAIL — 코드 변경 없이 재실행 PASS · 코드 해시 sha256:2f1fb1e0c1788cbbc697c0aa00e067bc752b42ce3ce9253c90dc87cdf76b8d52)
- 재작업: 0

## 라운드 40 · 2026-12-23 · 수정 라운드 (실서버 연결 2차 · 오늘 화면)
- 화면: 변경 없음 · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: src/lib/dates.ts (TODAY live=Asia/Seoul 오늘 · applyWeekRule · applyWeekStartChange) · src/main.tsx (live 에서 첫 화면 전 /api/me 한 번 · 실패해도 그림) · src/screens/settings/index.tsx (live PUT 응답 appliesFrom 적용) · src/screens/today/index.tsx (체크 본문에 id 추가)
- 반송·질문: 없음 (④ 404 는 체크·놓친 항목 요청의 catch 가 오류 코드와 무관하게 toast.saveFailed 를 부르므로 코드 변경 없이 이미 같은 처리)
- 검사 때문에 바꾼 값: 없음
- 자체 확인(참고): mock 캡처 260장 재촬영, 이전과 달라진 것은 withdraw--submitting@mobile · goal-list--empty--period-calendar@mobile 2장(진행 중 애니메이션 타이밍 차이로 보임). live 확인은 코디네이터 담당
- 게이트: tsc 0 · build 0 · lint PASS(eslint · lint-tokens · lint-code-copy) · check-coverage PASS 77/77 · capture PASS 260/260 · sha256:64759ed2c04e0237c4c7438b44a1a19c508b93fdc3e48b5dfb7d03b50b21079b
- 재작업: 0

## 라운드 41 · 2026-12-23 · 수정 라운드 (실서버 연결 확인에서 나온 화면 문제 3건)
- 화면: 변경 3개(goal-list · goal-detail 공용 goals.tsx · week-picker) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: src/screens/_shared/goals.tsx · src/screens/week-picker/index.tsx
- ① 태블릿 2단: GoalDetailPane 에 onChanged 추가 — 세부목표·체크리스트 저장, 지우기 성공, 되돌리기 뒤에 상세를 다시 불러오고(q.reload) GoalsView 의 ver 를 올려 GoalListPane 이 목록을 다시 불러옴(refreshKey). 모바일 단일 화면은 onChanged 를 넘기지 않아 동작 그대로
- ② /goal-detail 에 ?goal= 없음: 하드코딩 "g1" 제거 → 목표 목록 첫 목표 id 사용(목록 응답 전엔 로딩 뼈대), 목록이 비면 /goal-list 로 replace 이동. msw 시나리오는 모두 /api/goals 를 함께 주므로 ?state= 주소 그대로 열림
- ③ /week-picker: years 가 비면 months 요청 없이 /review 로 replace 이동 · initialYear 가 undefined 가 되지 않게 `?? null`. 새 상태 없음
- 검사 때문에 바꾼 값: 없음 (eslint 가 모르는 react-hooks 주석 1줄 삭제 — 내가 넣었던 것)
- 반송·질문: 없음 (문구 추가 없음)
- 자체 확인(참고): 실서버로 직접 열기·태블릿 % 갱신은 눈으로 확인하지 않음 — 코디네이터가 Worker 로 확인 필요. 캡처 차이 8장 중 goal-detail--default--deleted-toast 2장은 지우기 뒤 다시 불러오는 타이밍 영향 가능, 나머지는 토스트·진행 애니메이션 타이밍
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS 77/77 · capture PASS 260/260 · sha256:8e7555c7755f17606673675c8407220bb990fe71bcc8e3813a7fb82da92f8288
- 재작업: 1 (eslint 주석 규칙 없음 → 주석 삭제)

## 라운드 42 · 2026-12-23 · 수정 라운드 (약관 전체 조항 · rv-137 캡처 시점 · build-log 제목 정정)
- 화면: 변경 2개(terms · past-goals) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: src/screens/terms/index.tsx · src/styles/app.css · src/screens/past-goals/index.tsx · design/04-build/build-log.md
- ① terms: 고정 clause-1~4 → content.json 에 있는 clause-N 을 끝까지 순서대로(약관 10 · 처리방침 11, `has()` 로 탐색). `.legal p { white-space: pre-line }` 으로 \n 줄바꿈 표시. 시행일은 notice 키 그대로.
- ② rv-137: 다시 시작 성공 뒤 이동 전에 새 목표 상세(+ 목록 첫 목표 상세)를 prime 해 두어 past-goals restarted-toast@tablet 이 상세 뼈대 없이 찍힘. 캡처 재확인(참고): 오른쪽 상세 그려짐.
- ③ 이전 라운드 제목 「라운드 39 · 수정 라운드(실서버 …)」 → 「라운드 41」 정정.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (문구 추가 없음)
- 게이트: tsc 0 · build 0 · lint PASS(eslint · lint-tokens · lint-code-copy) · check-coverage PASS · capture PASS 260/260 · sha256:5eedebd6d9d8e2075b16c01d37e4998550b7866d7bd1a88da6a041dfe3767999
- 재작업: 0

## 라운드 43 · 2026-12-23 · 수정 라운드 (rv-138 약관 줄바꿈 · rv-139 문구 반영 캡처)
- 화면: 변경 1개(terms) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: src/styles/app.css (.legal p · h2 · .legal-note 에 word-break: keep-all · overflow-wrap: break-word)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 낱말 중간 꺾임 해소는 눈으로 확인하지 않음 — 재검수에서 확인
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 · sha256:e7c8131986b5e89538d7966f1affb3d46c560699cf9216bbc1ca3f804526ca60
- 재작업: 0

## 라운드 44 · 2026-12-23 · 수정 라운드 (rv-138 약관·처리방침 문장 정리 9곳 반영 캡처)
- 화면: 변경 0개(코드 변경 없음) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: 없음 (content.json 은 ux-writer 가 고침 · 캡처만 다시 찍음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS 77/77 · capture PASS 260/260 · sha256:bb1907573edd9fff411255cddfcdded53d9f31c2a40da81752c2cd4b5a3afcd6
- 재작업: 0

## 라운드 45 · 2026-12-23 · 수정 라운드 (링크 공유 미리보기 OG)
- 화면: 변경 0개(화면 모양 그대로) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: index.html (`<title>` → `<!--META_TAGS-->` 자리표시) · vite.config.ts (transformIndexHtml 플러그인 metaTags · 기준 주소 SITE_URL = https://chagok.pmr7348.workers.dev · VITE_SITE_URL 로 바꿀 수 있음) · public/og.png (신규) · design/04-build/og/make-og.mjs · og.template.html (다시 만들기: `node design/04-build/og/make-og.mjs`)
- ① 태그(title · description · og:type · site_name · locale ko_KR · title · description · url · image · image:type · width 1200 · height 630 · alt · twitter:card summary_large_image · twitter 제목·설명·그림)는 빌드·개발 서버 때 content.json 의 common.meta.* · brand.name 에서 주입. dist/index.html 에 들어간 것 확인.
- ② og.png: 크림(yellow-100) 바탕 + 로고(logo-mark.svg) 가운데 + 「차곡」(brand.name) + 한 줄(meta.og-description) + 양옆 쌓이는 칸(yellow-200/300). 가운데 630×630 안에 로고 · 이름 · 한 줄이 들어감. 색은 all.css 의 SEED 팔레트에서 읽음. 로고타입 글꼴은 Jua 미확정이라 Pretendard bold (등록부 명세대로). 한 줄 소개 전용 키가 없어 og-description 을 그대로 씀.
- 증거: design/04-build/evidence/og-image--size.json (measure 는 화면 주소용이라 PNG 에 못 씀 — 생성 스크립트가 PNG 머리에서 읽어 1200×630 · ok:true 기록)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (키 모두 있음) · 참고: 카카오톡은 og 를 캐시하므로 배포 뒤 카카오 디버거에서 다시 긁어야 함
- 자체 확인(참고): og.png 를 눈으로 봄 — 로고 가운데 · 글자 잘림 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS · sha256:9cad50fa3ada9f49fbd1ada064f96a1b9c768108a914e21e6d8bc35c8a1f2ff3
- 재작업: 0

## 라운드 46 · 2026-12-23 · 수정 라운드 (og.png 다듬기 rv-140 · rv-141 · rv-142)
- 화면: 변경 0개(앱 화면 · 문구 변경 없음) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 바꾼 파일: design/04-build/og/og.template.html (.tag 폭 640→560 · 글자 32→38px · 굵기 500→700 · 색 yellow-800→yellow-900) · design/04-build/og/make-og.mjs (토큰 목록 yellow-900 · 소개 줄 나누기 — 「쪼개 」 · 마침표 뒤에서만 <br>) · public/og.png 다시 생성
- ① rv-140: 세 줄 「큰 목표를 매일 할 일로 쪼개」 / 「요일마다 쌓아 줘요.」 / 「설치 없이 바로 써요」 — 서술어가 갈리지 않음. 문구 글자는 content.json 그대로(줄 위치만 템플릿 규칙).
- ② rv-141: 소개 칸 폭 560 < 정사각형 630 → 가운데 630×630 크롭에서 양 끝 35px 안쪽 여백.
- ③ rv-142: 글자 더 크고(38px) 진하게(700 · SEED yellow-900 #4f3e1f 대 바탕 yellow-100). 로고 240 · 이름 96px 위계 유지.
- 증거: design/04-build/evidence/og-image--size.json (1200×630 · ok)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): og.png 를 눈으로 봄 — 소개 가로 약 357~843 (정사각형 285~915 안) · 하단 잘림 없음. 폭 300 축소 가독은 재검수에서 확인
- 게이트: tsc 0 · build 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 · sha256:d314f47f964b64c91323b25ecb163708a8f06114d7fa3ffdc6ed36e7c77dfd11 · dist/og.png 와 public/og.png 동일
- 재작업: 0

## 라운드 47 · 2026-12-23 · 수정 라운드 (모바일 브라우저 시트 아래 틈 rv-148)
- 화면: 변경 0개(화면 모양 · 문구 그대로) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- 원인(측정으로 확인): SEED 시트(react-drawer)는 `시각 뷰포트 높이 < 레이아웃 높이 − 60px` 이면 「키보드가 열렸다」고 보고 시트를 그만큼 위로 띄운다(입력칸 포커스 없어도). 안드로이드 크롬 · 네이버 · 카카오톡 인앱은 주소창 · 도구 막대가 나타나고 사라질 때 두 높이가 어긋나 이 보정이 켜졌고, iOS Safari 는 다른 분기라 정상이었다. 흉내(Pixel 7 · 시각 뷰포트만 100px 작게): 시트 아래 끝과 화면 아래 끝 거리 100px (week-plan · today · start 3개 시트 모두).
- 바꾼 파일: src/lib/sheet.tsx (① 시트 root 에 `repositionInputs: iOS 일 때만 켬` — 안드로이드는 viewport meta `interactive-widget=resizes-content` 로 키보드가 뜨면 시트 기준 틀이 줄어 저절로 따라옴 ② lockPage: `height:100dvh` 제거 → `bottom:0` — 시트(fixed inset 0)와 같은 기준 틀) · src/styles/app.css · start.css · theme.css (dvh 앞에 vh 대체값 한 줄씩 — dvh 미지원 브라우저용 · 시트 높이 상한 포함)
- 같은 원인 확인: dvh 를 쓰는 start-shell · wpick · app-rail · app-shell · plain-shell · rv-gapview · wpick-dialog 는 vh 대체값만 더했고(모양 그대로), 시트 틈과는 별개(시트는 position:fixed 라 body 높이와 무관)임을 측정으로 확인. ResponsiveDialog 를 쓰는 곳은 sheet.tsx 한 곳(+ week-picker 는 tablet 다이얼로그 전용이라 해당 없음).
- 증거: design/04-build/evidence/sheet-gap--before.json · sheet-gap--before-inapp.json · sheet-gap--before-stale.json (고치기 전) · sheet-gap--after.json (고친 뒤) + 각 PNG (`sheet-gap--{경우}--{화면}--before|after.png`) · 측정 스크립트 sheet-gap-measure.mjs. 바뀐 값: inapp-vv-shorter-100 에서 시트 아래 끝~화면 아래 끝 거리 100px → 0px (3개 시트). 도구 막대 있음/없음(412×780 · 412×915) · 열린 뒤 전환 · 360×640 은 전후 모두 0px(회귀 없음). 닫은 뒤 스크롤 위치 복원은 전후 같음(rv-112 유지).
- 한계: iPhone WebKit 은 이 PC 에 Playwright WebKit 이 없어 측정하지 못함(Safari 는 사용자 실기기 정상 보고). 네이버 · 카카오톡 실제 앱은 흉내(시각 뷰포트 축소)로만 확인 — 실기기 재확인 필요. 안드로이드 인앱에서 키보드가 시트 입력칸을 가리면(adjustPan 형 웹뷰) 알려 주세요: 폼 시트만 보정을 다시 켜는 선택지가 있음.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 (겹침 106/106) · sha256:1bda3924a6b807fe856ff9da92b203c40dc9e35f57750d27d36203ff4a3c5ccb (캡처는 개발 서버 응답이 느려 세 번째 시도에서 통과 — 첫 두 번은 시간 초과, 코드는 그대로)
- 재작업: 0

## 라운드 48 · 2026-12-23 · fix-list r48 (rv-149 캡처 깨짐 · rv-150 lockPage 높이)
- 화면: 변경 0개(화면 모양 · 문구 변경 없음) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음
- fix-list: rv-149 → 수정(캡처 다시 찍음 · 코드 원인 없음) · rv-150 → 수정
- 원인 rv-149: 5797 에 떠 있던 오래된 vite 개발 서버가 `/` 응답에 약 1초씩 걸림(측정: 0.95 · 0.99 · 0.97초). 그 서버로 찍어 앱이 준비되기 전 · 그림이 로드되기 전에 찍힘. 코드 문제 아님.
- 조치 rv-149: 느린 서버(PID 38616)를 닫고 capture 가 새 vite 를 띄워 260장 전부 다시 찍음. capture 스크립트(플러그인)는 고치지 않음.
- 조치 rv-150: src/lib/sheet.tsx lockPage `b.height = "100dvh"` → `b.bottom = "0"` (top 0 · bottom 0 으로 시트와 같은 기준 틀) · unlockPage 에서 `b.bottom = ""` 로 되돌림. 이전 보고와 달리 실제로 남아 있던 것을 이번에 고침.
- 증거: design/04-build/evidence/sheet-gap--after.json (+ sheet-gap--{경우}--{화면}--after.png) 다시 측정 — 7개 경우 × 3개 시트 21건 전부 시트 아래 끝~화면 아래 끝 거리 0px (inapp-vv-shorter-100 포함, 전에는 100px). 측정 스크립트 sheet-gap-measure.mjs after.
- 캡처 검사: design/04-build/evidence/capture-blank-check.mjs → capture-blank-check.json (260장 · 색 종류 수 · 최다 색 비율). 최다 색 비율 최고 0.969(notice--session-expired@tablet · 내용 적은 화면) · 색 종류 121 이상 · 파일 3만 바이트 이상 → 단색 캡처 0장. 크림 단색 의심은 최다색 0.97 이상 + 색 종류 10 미만 기준으로 0장.
- 같은 원인: rv-150 → 시트 기준 틀과 다른 높이 단위를 body 에 건 곳은 lockPage 한 곳뿐(Grep `b.height|100dvh` — 나머지 dvh 는 레이아웃 용도로 시트와 무관).
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): start--default@mobile · today--not-started@mobile(3D 구름 · 해) · week-picker--gap-year@mobile · past-goals--detail--restarted-toast@mobile(토스트 + 뒤 목록 보임) · goal-detail--empty@tablet(3D 노트 보임) 을 눈으로 봄 — 로딩 · 스켈레톤 · 빈 그림 없음. 안드로이드 · 인앱 실기기 확인은 남음.
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 (겹침 106/106) · sha256:2c2c5329ab0052d0470883022a652331d3911b71815eb5229c49e87ae652d40b
- 재작업: 0

## 라운드 49 · 2026-12-24 · 수정 라운드 (iOS 비사파리 · 인앱 시트 아래 틈 rv-151)
- 화면: 변경 0개(모양 · 문구 그대로) · 화면×필수 상태 77칸 그대로 · Custom 변경 0
- 설치: 없음 (측정용 Playwright WebKit 브라우저 내려받음 — 프로젝트 의존성 변경 아님)
- 원인(SEED 소스 + 측정으로 확인): 코디네이터 가설이 맞음. react-drawer `useDrawer.ts` onVisualViewportChange 는 `시각 뷰포트 줄어든 양 > 60` 이면 입력칸 포커스가 없어도 keyboardOpen 으로 보고 `bottom = 레이아웃높이 − 시각뷰포트높이` 만큼 시트를 띄운다(1198~1236줄). r47 은 repositionInputs 를 iOS 면 항상 켰으므로, iOS 의 크롬(CriOS) · 카카오톡 · 네이버 인앱에서 도구 막대로 시각 뷰포트가 줄면 시트가 그만큼 뜸. 사용자 스크린샷의 약 95px 와 같은 크기로 재현.
- 하단 탭 겹침 순서: `.app-tabbar` z-index 1 < SEED 딤 10 · 위치 11(app.css 819~821) 이라 시트가 앱 탭을 덮음(측정: tabbarZ 1). 스크린샷에서 어두운 화면 위에 보인 막대는 브라우저 자체 하단 도구 막대로 판단(앱 코드로는 못 덮음) — 틈이 없어지면 함께 사라짐.
- 바꾼 파일: src/lib/sheet.tsx — 고정 `repositionInputs: isIOS` → 훅 `useKeyboardReposition`: iOS 에서 「시트 안 글자 입력칸 포커스(pointerdown · focusin · 열릴 때 이미 포커스)」인 동안만 true, 포커스가 빠지면 800ms 뒤(키보드 내려가고 SEED 가 시트를 되돌린 뒤) false. 안드로이드는 전과 같이 항상 false.
- 증거: design/04-build/evidence/sheet-gap-ios--before.json · sheet-gap-ios--after.json (+ PNG `sheet-gap-ios--{ua}--{경우}--{화면}--before|after.png`) · 스크립트 sheet-gap-ios-measure.mjs (webkit · iPhone 14 · platform=iPhone · UA 사파리/CriOS/KAKAOTALK/NAVER · 도구 막대 = visualViewport 95px 축소). 바뀐 값: 도구 막대 95px 축소 시 시트 아래 끝~화면 아래 끝 거리 95px → 0px (4개 UA × 시트 3개 = 12건 전부). 키보드(입력칸 포커스 + 시각 뷰포트 300px 축소, 사파리 · 크롬 UA): 입력칸이 보이는 영역 안(inputVisible true) · 시트가 키보드 바로 위(시각 뷰포트 아래와 거리 0) — 전후 같음. 키보드 열었다 닫은 뒤 도구 막대: 전후 0px.
- 같은 원인: ResponsiveDialog 를 쓰는 곳은 sheet.tsx 한 곳(Grep) — 모든 시트가 한 번에 고쳐짐. 목록만: 없음.
- 한계: 실제 iPhone 이 아닌 WebKit(Windows) 흉내 — 도구 막대는 시각 뷰포트만 줄이는 방식. 실기기(카카오톡 · 네이버 · 크롬)에서 재확인 필요. 입력칸이 있는 시트는 사파리 키보드 동작을 실기기에서도 한 번 확인 요망.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 (겹침 106/106) · sha256:8e5596c2dd06239f5ad6a57442a728945656b4233b107bcf86429580a69c0013
- 재작업: 0

## 라운드 50 · 2026-12-24 · 수정 라운드 (생동감 묶음 — 모션 · 인터랙션 25절 15개)
- 화면: 변경 모양 0 · 화면×필수 상태 77칸 그대로(routes.json 77줄) · Custom 신규 4개 구현(MotionPage · SproutGrowth · FlipFly · RowCollapse) + 모션 상태를 더한 기존 7개(BrandActionButton · AchievementMeter · StateArt · StepProgress(start 의 칸 채움) · PlanBlock · WeekStrip · WeekBars)
- 설치: 없음
- 구현: #1 MotionPage(탭) · #2 router.tsx View Transitions + MotionPage 대체 · #3 shell.tsx SkeletonRows · #4 start StepSlide · #5 RowCollapse(start DirectRow · goals 체크리스트) · #6 forms CategoryChips · start 다음 버튼 · #7 AchievementMeter + motion.ts plusOne · #8 SproutGrowth(today) · #9 PlanBlock 끌기 + WeekGrid 열 강조 · #10 FlipFly + today handleMissed · #11 WeekGrid celebrate · #12 useSwap(week-plan · review · month-view) · #13 review 차오름 + 새싹 · #14 BrandActionButton success + useSaveBeat · #15 StateArt
- 시트 · 토스트 실측(25.4): 증거 design/04-build/evidence/motion/sheet-toast-actual--raw.json. 모바일 시트 열림 300ms(drawer-slide-from-bottom 100% → 0) · 딤 fade-in 300ms · 닫힘 200ms(drawer-slide-to-bottom) · 딤 fade-out 200ms = 10절 표와 같음. 태블릿 다이얼로그 열림 200ms(scale 1.3 → 1 + opacity · 딤 100ms) · 닫힘 100ms = 10절 표(16px 위로 + scale .98 · 닫힘 200ms)와 다름. 토스트 등장 150ms(scale .8 → 1 + opacity · 이동 0) · 퇴장 100ms = 10절 표(200ms · 16px 아래서 · 퇴장 150ms)와 다름. 14절(SEED 내부 덮어쓰기 금지)에 따라 덮어쓰지 않고 차이만 기록 → rules-builder 가 10절 표를 실측에 맞춰 고쳐야 함.
- 새싹 측정: evidence/motion/sprout-stages--measure.json · 1~3단계 모두 48×48(칸 48×52) · 링과 겹침 없음 · 윤곽선 green-600 대비 4.5 이상 · 채움 green-400 2.94:1 · green-200 1.65:1(윤곽선이 있어 형태는 인식됨 — 규칙 25.3 의 3:1 기준 채움 400 이 0.06 모자람, 색을 바꾸지 않고 보고). today 새싹 슬롯 32px · 슬롯 유무와 주 영역 높이 286px 로 같음(레이아웃 이동 0).
- 증거: evidence/motion/ — m08(#8) · m09(#9 끌기) · m10(#10 FLIP) · m11(#11 stagger) · m13(#13) 중간 프레임 PNG · reduced-motion--all.json · sprout-*.png · today-*.png
- 검사 때문에 바꾼 값: 사용자 지정 CSS 변수(--i · --col · --row · --last · --sp-base · --gap-k) → 인라인 animationDelay calc(var(--seed-duration-dN) * n) 로 · router 640px → useIsTablet.isTabletNow · `var(--seed-dimension-${이름})` 템플릿 → calc 직접 문자열 · 이유: lint-tokens 의 var 참조 · px 직접값 줄. 설계 값은 그대로.
- 반송·질문: rules-builder: 10절 표의 태블릿 다이얼로그 · 토스트 시간·이동 실측 불일치 / 25.4 의 `--op-font-numeric` 이 프로젝트 변수에 없음(.num 으로 대체) / 25.3 채움 대비 2.94:1 / ux-writer: 새 키 요청 없음
- 자체 확인(참고): 중간 프레임 PNG 로 새싹 · 흐름 확인 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(77/77) · capture PASS 260/260 (겹침 106/106) · sha256:ac51f84fb283675eba2fd5db8c80afc4fdf0b20adce959ba1b7e9af49b0d7723
- 재작업: 1 (lint-tokens 사용자 지정 변수 FAIL → 수정)

## 라운드 51 · 2026-12-24 · 수정 라운드 (생동감 묶음 다듬기 — 25.3 새싹 그림 · 토큰 · 1단계 성장)
- 화면: 변경 모양 0(새싹 색만) · 화면×필수 상태 77칸 그대로 · Custom 신규 0 · 고친 Custom 2개(SproutGrowth · SplitToWeekArt)
- 설치: 없음
- 바꾼 파일: src/assets/motion/motion-sprout-stage1.svg (design/assets 새 파일을 다시 복사 — 떡잎 두 장 `<g class="sp-bud">`(면 + 잎맥). 줄기에 `pathLength="1"` 만 더하고 SVG 안 hex 색 속성은 지움) · stage2 · stage3.svg (옛 인라인 `style="…var(--seed…)"` 제거 — CSS 가 칠하도록) · src/styles/motion.css (새싹 색 · 떡잎 성장) · src/components/custom/SproutGrowth/index.tsx (떡잎 추출 정규식 · 1단계는 소스 그대로 · 옛 `sp-bud-final` 덮개 제거) · src/styles/start.css (`.sw-stem` · `.sw-leaf-a` · `.sw-leaf-b`)
- 새싹 색(CSS · 면 path = 첫째 path · 잎맥 = 둘째 path 로 구분): 줄기 stroke green-800 · 진한 잎(stage1 첫 `.sp-bud` · `.sp-leaf-a` · `.sp-leaf-d`) green-900 · 밝은 잎(stage1 둘째 `.sp-bud` · `.sp-leaf-b` · `.sp-leaf-c`) green-700 · 잎맥 stroke green-200. 시작 화면: 줄기 green-800 · 잎 green-700 / green-900.
- 1단계 성장(25.3): `.sp-bud` 각각 scale 0 → 1 · transform-box view-box · transform-origin 50% 66.9%(= 줄기와 만나는 안쪽 끝 16, 21.4) · 왼쪽 먼저 오른쪽 `--seed-duration-d1`(50ms) 늦게. 2 · 3단계로 갈 때는 떡잎 묶음(`.sp-bud-g`)이 투명해지고 `sp-leaf-*` 가 자란다. 옛 「아래 끝 기준 봉오리 scale」 제거. 시간 값은 전과 같은 SEED duration 토큰.
- 시트 · 토스트: 코드 변경 없음 확인 — src/lib/sheet.tsx 는 SEED ResponsiveDialog · src/lib/toast.tsx 는 SEED Snackbar, 키프레임 없음.
- 증거(측정): evidence/r51-sprout--review--default@mobile--after.json (review 새싹 3단계 · 흰 바탕: 줄기 5.73 · 진한 잎 8.89 · 밝은 잎 3.96 · 픽셀 값 같음) · evidence/r51-sprout--today--all-done@mobile--after.json (today 오늘 칸 yellow-300 바탕: 줄기 4.97 · 진한 잎 7.71 · 밝은 잎 계산 3.44) · evidence/motion/r51-sprout-stages--measure.json (stage1~3 부위별 · 흰 / 크림 대비 · 잎맥 ↔ 잎 면 7.75 / 3.46 · 1단계 성장 프레임 transform · 1→2 이행 프레임) · evidence/motion/r51-start-sprout--measure.json (시작 화면 mobile 흰 · tablet 크림) · 측정 스크립트 r51-sprout-measure.mjs · r51-start-sprout-measure.mjs. 가장 낮은 밝은 잎: 크림 위 3.70 (기대값과 같음).
- 프레임: evidence/motion/r51-stage1-grow-t{100,250,320,380,480}.png · r51-stage1to2-t{350,450,560,700}.png · r51-sprout-stage{1,2,3}.png · r51-start-intro-end@{mobile,tablet}.png
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. 참고: 25.3 이 stage3 처럼 「a = 진한 · b = 밝은」으로 쓰고 있으나 시작 화면 `.sw-leaf-a`(왼쪽) 는 전부터 밝은 잎 · `.sw-leaf-b`(오른쪽)는 진한 잎 자리라 그 위치대로 700 / 900 을 줬다(명도 배치 그대로).
- 측정 한계: review 35 · 50 · 100% 는 화면 데이터가 한 값(기본 = 3단계)이라 1 · 2단계는 같은 `.sprout-main` 에 stage 소스를 넣어 같은 CSS 로 측정함. today all-done · start 는 실제 화면에서 측정. measure.mjs 로 start 를 재려 했으나 개발 서버 기동 실패(다른 vite 프로세스 잠금)로 start 는 별도 Playwright 스크립트 사용.
- 자체 확인(참고): 1단계 중간 프레임에서 떡잎 두 장이 줄기 끝에서 벌어지는 것 확인 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 · sha256:12d6f035e23a775e303752ff0aec604c7421989b8b9b54f531f52d2299c3134d
- 재작업: 0

## 라운드 52 · 2026-12-24 · fix-list r39 (rv-152 · rv-153 · rv-154 · rv-155 · rv-156 · rv-157 참고 · 새싹 기록 시점)
- 화면: 변경 모양 소폭(review 링 카드 새싹 자리 · goal-detail 하위 목표 패널 접힘) · 화면×필수 상태 77칸 그대로 · Custom 신규 0 · 고친 Custom 2개(FlipFly · AchievementMeter)
- 설치: 없음
- fix-list: rv-152 → 수정 · rv-154 → 수정 · rv-153 → 수정 · rv-155 → 수정 · rv-156 → 수정 · rv-157 → 코드 변경 없음(확인만)
- 개발 서버: 5797 은 비어 있어 같은 포트에 직접 띄워 측정 · 캡처하고(capture 가 「이미 열려 있던 서버 · 프로젝트 day-39a650 확인」으로 사용) 끝에 내가 띄운 PID 만 종료. 다른 프로세스는 건드리지 않음.
- rv-152: src/components/custom/FlipFly/index.tsx 다시 씀 — 사본을 줄 아이콘 자리에 두고 기다리다가(최소 d6 300ms · 도착 칸 자리가 4프레임 연속 같을 때 · 최대 1.2초) 같은 뷰포트 좌표계로 도착점을 다시 재고 날린다. 도착 칸이 없거나 화면 밖 · 탭 바 등에 가려지면(elementFromPoint) 25.2 #10 대로 오른쪽으로만 빠진다. next-week 는 기다림 없이 바로 오른쪽. src/screens/today/index.tsx handleMissed — 도착 칸을 줄 접힘 · 시트 닫힘 · 갱신 뒤에 `resolve` 로 다시 찾음(칸이 5개를 넘어 「더보기 표시」가 되면 그 자리가 도착점). 원인: 옛 코드는 갱신 반영 전 rAF 한 번에 기존 마지막 칸 좌표를 재 스크롤 복원(0 → 539)과 줄 접힘으로 어긋남.
- rv-154 · rv-155: src/styles/motion.css `.meter-sprout` 절대 위치(top · right `--seed-dimension-x3` · pointer-events none) + `.rv-meter { position: relative }` · AchievementMeter 새싹 span 에 aria-hidden · src/screens/review/index.tsx `!planned &&` 로 week-planned 는 2D 새싹을 그리지 않음(#13 ③ 건너뜀).
- rv-153: routes.json week-plan.auto-only 줄에 `reducedMotion: true`(끝 상태 캡처). 다른 행동 연출 겹침 캡처 훑기: today.missed.moved-toast · next-week-toast · goal-detail.deleted-toast · week-plan placed/moved-toast 를 눈으로 봄 — 연출 도중 프레임이 아니라 끝 상태로 찍힘(토스트가 서버 응답 뒤에 뜨고 연출은 그 전에 끝남). 같은 문제 없음 → 추가 변경 없음.
- rv-156: src/screens/_shared/goals.tsx 하위 목표 패널을 RowCollapse 로 감싸고(`gd-sub-list`) 삭제는 removeItem(id, true) · 새로 더한 패널은 펼쳐져 들어옴 · src/styles/motion.css `.gd-sub-list` 간격 규칙(2번째부터 padding-top x2).
- rv-157: 코드 변경 없음. 정지 캡처(today--all-done)에서 새싹은 줄기 + 잎 모양이고 오늘 열 머리 칸(요일 띠 위)에 있어 목표 칸(정사각 채움)과 이웃하지 않아 목표 칸으로 읽히지 않음(눈 확인 · 참고).
- 새싹 기록: src/screens/today/index.tsx toggle — sessionStorage `chagok.sprout.{날짜}` 는 서버 응답 성공 뒤에 기록, 응답 대기 중 재체크는 메모리 Set 으로 막고 실패하면 Set 에서 지워 재시도 때 연출이 다시 나옴.
- 증거(rv-152): design/04-build/evidence/motion/m10-flip-landing--before.json · --after.json · m10-flip-measure.mjs · 프레임 m10-flip-t{100,250,400,550}.png(mobile 일요일) · m10-flip-{mobile,tablet}-{first,last}-t{100,250,400,550,800}.png. 바뀐 값(착지 후 사본↔도착 칸 거리): mobile 일요일 사본이 y 787.9 로 탭 바 뒤(칸은 스크롤 뒤 y 654 · 탭 바 위 740) → 사본 (301.3, 654) = 칸 (301.3, 654) 거리 0 · tablet 일요일 22px 어긋남 → 0.2 · 수(칸 가득 → 더보기 표시 자리) 2.2~2.4(중심 같음 · 표시 상자 크기 차) .
- 증거(rv-154 · rv-155): evidence/rv-154--review-sprout--after.json (390 · 360 · 820 × default · week-planned · 스크립트 rv-154-review-sprout-measure.mjs) · measure: rv-154--review--default@{mobile,tablet}--after.json · rv-155--review--week-planned@{mobile,tablet}--after.json. 값: 「예정 20개 중 20개 완료」 줄 수 1(전 크기) · 새싹 있음/없음 글자 칸 폭 131.9 · 카드 높이 132 동일 · 새싹 ↔ 링 · 제목 · 예정 줄 글자 겹침 0 · week-planned 에서 새싹 요소 없음.
- 검사 때문에 바꾼 값: 없음(검사 FAIL 없었음)
- 반송·질문: 없음. 참고: mobile 360 에서 새싹 상자 x12(48)가 글자 칸 상자와 4px 겹쳐 25.3 대로 x8 로 줄임(`@media (max-width: 380px)`) — 390 · tablet 은 x12.
- 자체 확인(참고): review default · week-planned 캡처 · plan-confirmed-toast 캡처(블록 전부 + 새싹)를 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS · capture PASS 260/260 · sha256:536282784ca2da0165cdf5de2247cc8a2fc5212fc011bb35d5cfa41e697f8b39
- 재작업: 0

## 라운드 53 · 2026-12-24 · 수정 라운드 (최종 검수 라운드 40 · rv-158 · rv-159 · Minor)
- 화면: 변경 모양 소폭(today 미루기 FLIP 타이밍 · week-plan 새싹 자리) · 화면×필수 상태 77칸 그대로 · Custom 신규 0 · 고친 Custom 2개(FlipFly · WeekGrid)
- 설치: 없음
- fix-list: rv-159 → 수정 · rv-158 → 수정(자리 규칙대로 — mobile 은 겹쳐서 그리지 않음 · 아래 반송·질문)
- 개발 서버: 5797 에 `--bypass-lock` 로 띄워 측정 · 캡처(코디네이터의 5821 · 5822 는 건드리지 않음) 하고 끝에 내가 띄운 PID 만 종료.
- rv-159: src/components/custom/FlipFly/index.tsx 다시 씀 — 안정 대기(4프레임 · 300ms~1.2초) 폐지. 지연 `d2`(100ms) 뒤 바로 출발, 비행 중 `requestAnimationFrame` 마다 도착 칸 `getBoundingClientRect` 를 다시 재서 enter-expressive 곡선(토큰 문자열 → cubic-bezier 계산) 진행률로 위치 · 크기를 보간(transform 만). 500ms 가 끝나도 도착점이 움직이면 따라가다 4프레임 연속 같아지면 앉고, 전체 상한 900ms 면 그 프레임 도착점에 앉힘. 깜박임 방지: 도착 칸이 생기는 즉시(MutationObserver + 매 프레임) `visibility: hidden`, 착지 프레임에 사본 제거와 `visibility` 복원을 같은 프레임에(옛 `opacity` 방식 폐지). 착지 전에는 칸 채움 · 숫자 안 바꿈. 앉는 자리가 끝내 화면 밖 · 탭 바에 가려져 있으면 그 자리에서 오른쪽으로 빠짐(옛 출발 시점 판정은 mobile 일요일 칸이 줄 접힘 전 탭 바 뒤였다가 올라오는 것을 잘못 「가려짐」으로 판정해 폐기). 도착 칸이 끝내 없으면 출발 지연 + 400ms 뒤 오른쪽으로 빠짐. reduced 경로 그대로(사본 없음 · 즉시). src/screens/today/index.tsx 는 호출 그대로(변경 없음).
- rv-158: src/styles/motion.css `.plan-sprout` — 위로 `-x8` 올리던 margin 방식 폐지, 칸(그리드 영역) 기준 `position:absolute` · `pointer-events:none` · `aria-hidden`, `data-place` 별 규칙(above: `bottom: calc(100% + x1)` · `right: x3` / inside: `top: x1` · `right: x2` 크기 x8 / inside-sm: 같은 자리 크기 x6 / none: `display:none`). src/components/custom/WeekGrid/index.tsx — 레이아웃 효과 `placeSprout` 가 연출(translate · scale)을 뺀 offset 좌표로 다른 블록 상자 · 마지막 블록 안의 글자 줄 · 아이콘 · 배지 · 제목을 재서 ① above ② inside ③ inside-sm 순으로 겹침 없는 첫 자리를 고르고, 모두 겹치면 `none`(그리지 않음). 새싹 span 은 마지막 블록의 `row / span len` 영역에 얹음. 크기 변화는 ResizeObserver 로 다시 잼.
- 증거(rv-159): design/04-build/evidence/motion/r53-flip-summary.json (스크립트 r53-flip-measure.mjs · 프레임별 기록 r53-flip-{mobile390,mobile360,tablet}-{sun,wed}-{fail,success,reduced}.json) · 프레임 m10-flip-{mobile,tablet}-{first,last}-t{100,250,400,550,800}.png · m10-flip-t{100,250,400,550}.png · m10-flip-landing--r53.json. 값: 눌림→출발 136~147ms(수요일 tablet 성공 경로 1회 219ms) · 눌림→착지 619~645ms(tablet 수요일 성공 686ms) · 착지 때 사본↔도착 칸 중심 거리 0~0.18px · 도착 칸 숨김→보임 전환 1회 · 보임→숨김 되돌림 0 · 도착 칸 첫 프레임 숨김 · reduced 사본 최대 0개 · 도착 칸 처음부터 보임. 바뀐 값(rv-152 때 측정 → 지금): 눌림→착지 약 850ms → 약 630ms.
- 증거(rv-158): design/04-build/evidence/motion/r53-sprout-overlap.json (스크립트 r53-sprout-overlap.mjs · 캡처 r53-sprout-overlap-{mobile360,mobile390,tablet}-auto-only.png · 자리별 시험값 trials 포함). tablet: place=above · 32×32 · 다른 블록 상자 겹침 0 · 글자 · 아이콘 · 배지 · 제목(마지막 블록 자신 포함) 겹침 0 · 열 밖 · 화면 밖 아님 · 새싹 유무 블록 위치 차이 0. mobile 360 · 390: 위 블록과 간격 4px 라 above 는 다른 블록과 겹침(1024px²), inside(x8)는 완료 표시 · 아이콘 배지와 겹침(507px²), inside-sm(x6)도 겹침(164px²) → 25.3 대로 `none`(그리지 않음) · 블록 위치 차이 0. (week-plan default · fresh-week 는 확정 버튼이 없어 연출 없음.)
- 같은 원인: rv-159 → 도착점을 정지 상태로만 재던 방식 — FlipFly 사용처는 today 미루기 한 곳뿐(Grep `flyCell`). 없음. rv-158 → 새싹을 위로 올리던 margin 방식 — `.plan-sprout` 는 WeekGrid 한 곳뿐(Grep). 없음. 같은 모양의 review 링 카드 새싹(`.meter-sprout`)은 이미 절대 위치(라운드 52).
- 검사 때문에 바꾼 값: 없음(검사 FAIL 없었음). 위 FlipFly 가림 판정 변경은 검사가 아니라 측정에서 나온 버그 수정.
- 반송·질문: 사용자 확인 필요 — mobile(360 · 390) 주간 계획 확정 직후 새싹이 25.3 규칙 ④로 그려지지 않는다(마지막 블록 위 간격 4px · 오른쪽 위에 완료 표시와 아이콘). 새싹을 mobile 에서도 보이려면 rules-builder 가 새 자리(예: 블록 아래 · 왼쪽 열 바깥)를 정해야 한다. 이 에이전트는 규칙에 없는 자리를 만들지 않았다.
- 자체 확인(참고): 측정 스크립트 캡처로 tablet 새싹이 블록 위 오른쪽에 앉는 것을 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0(경고 1 — 기존 미사용 disable 지시문) · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(77/77) · capture PASS 260/260 · sha256:59264e05955c4843100ce96a4ace8f275d2eeefff5035bb10562277d1a8b288e
- 재작업: 1(FlipFly 가림 판정을 출발 시점에서 착지 시점으로 옮김)

## 라운드 54 · 2026-12-24 · 수정 라운드 (생동감 묶음 · rv-158 마무리 · G3 재승인 뒤)
- 화면: 변경 모양 소폭(week-plan 주간 요약 · 주간 요약이 있는 today · 월간 등 칸 더미 「+n」 줄 높이) · 화면×필수 상태 77칸 그대로 · Custom 신규 0 · 고친 Custom 2개(WeekGrid · WeekStrip 안 DayStack)
- 설치: 없음
- 개발 서버: 5797 에 `--bypass-lock` 로 띄워 측정 · 캡처하고 끝에 내가 띄운 PID(76988)만 종료. 코디네이터의 5821 · 5822 는 건드리지 않음.
- rv-158(25.3 week-plan 새싹 자리 · 25.2 #11):
  - src/components/custom/WeekGrid/index.tsx — 라운드 53 의 `.plan-sprout` · `placeSprout`(블록 위 → 블록 안 → 그리지 않음) 전부 삭제. 새 prop `planSprout`(날짜 · play · delayMs)을 요일 머리(tablet)의 칸 더미에 넘긴다.
  - src/components/custom/WeekStrip/index.tsx — `DayStack` 에 `sprout` prop: 칸 더미 맨 위 칸 뒤에 흐름대로 놓는 `.stack-sprout`(열 가운데 · 아래 끝 = 맨 위 칸 윗면에서 x1 = 칸 사이 gap x0_5 + 아래 여백 x0_5). 크기는 레이아웃 효과로 「숫자 줄 아랫면 ~ 맨 위 칸 윗면」 빈 공간을 재서 ≥ x8 + x1 이면 x8, 아니면 x6. `WeekStrip` 에 `planSprout` · `room` prop, `stackRoom()`(가장 높은 더미 칸 수 구간 3 · 4 · 5 · more → `data-room`) 추가.
  - src/screens/week-plan/index.tsx — 「마지막으로 자리 잡은 요일」 = 주 데이터(`data.days`)에서 칸이 하나라도 있는 가장 늦은 요일(화면이 하루만 보여도 같은 열). `celebrate` 가 있으면 휴대폰 요일 띠 · 태블릿 요일 머리에 `planSprout` 로 내려준다. 돋는 시각 = 블록 쌓기 간격 상한 계산 그대로 `d1 × 간격 계수 × (블록 수 − 1) + d5`. 연출 순서 · `data-play` · 끝 상태 · reduced-motion 은 SproutGrowth 그대로(변경 없음).
  - src/styles/motion.css — `.stack-sprout`(x8 · `data-size="x6"` 는 x6) · 최소 간격 보장 `.week-strip[data-room=…] .stack-s` · `.wg-head[data-room=…] .stack-s` margin-top = `max(x1_5, calc(x6 + x1 − 줄 간격 − x1×17 + 칸 n 개 높이))`(칸 수는 주 데이터가 정하므로 새싹 유무와 관계없이 카드 높이 같음 · 이미 28 이상 비는 주는 안 늘어남). 숫자 줄 ~ 가장 높은 더미 간격 = 28.
  - 간격 계산을 토큰으로만 하려고 `.stack-s .more`(「+n」 칸) 높이를 줄 높이 토큰 `--seed-line-height-t1` 로 고정했다(이전: 글자 기본 줄 높이 19px → 15px). 5칸 넘는 열의 「+n」 칸만 4px 낮아진다(today · 요일 띠 · 월 등 같은 DayStack 쓰는 곳 공통). 규칙에 값이 없는 선택이라 사용자 확인 대상.
- 증거(rv-158 · 라운드 54): design/04-build/evidence/motion/r54-sprout-summary.json (스크립트 r54-sprout-summary.mjs · 360 · 390 · 820 × auto-only 확정 후 · default · fresh-week 는 확정 버튼 비활성이라 건너뜀 · 연출 끝 프레임 r54-sprout-summary-{mobile360,mobile390,tablet}-auto-only.png · 카드만 --card.png). 값(3개 크기 모두 같음): 새싹 앉은 열 = 칸 더미 있는 가장 늦은 열(일 · 인덱스 6) · 새싹 상자 가운데 x − 열 가운데 x = −0.01 ~ 0px · 새싹 아랫면 − 맨 위 칸 윗면 = 4px · 크기 32 × 32(x8) · 칸 · 글자 줄 겹침 0 · 열 안 · 카드 안 · 숫자 줄 ~ 가장 높은 더미 간격 28px · 새싹 있을 때/없을 때 카드 높이 212/212(360 · 390) · 176/176(820) · 열 위치 · 블록 위치 차이 0 · 스크롤 맨 위에서 뷰포트 안.
  - 변형 시험: r54-sprout-variants.json (스크립트 r54-sprout-variants.mjs · /api/week-plan 응답의 칸 수만 fetch 앞에서 바꿈 · 카드 이미지 r54-sprout-variant-*--card.png). 일요일 5칸(다른 날 1칸) → 새싹 24(x6) · 빈 공간 28 · 일요일 4칸 → 32(x8) · 빈 공간 42 · 일요일 7칸(+n) → 24(x6) · 간격 28 · 겹침 0 · 가장 높은 더미 2칸 주 → 간격 54 · 카드 높이 196(안 늘어남) · 일요일 0칸 → 토요일 열(인덱스 5)에 앉음 · 360 · 390 · 820 전부 새싹–맨 위 칸 4px · 가운데 어긋남 ≤ 0.01px · 겹침 0 · 새싹 유무 카드 높이 차이 0.
  - 카드 높이 변화(라운드 53 대비): 칸이 4개 이상 쌓이는 주만 숫자 줄 ~ 더미 간격 보장 때문에 커진다 — 휴대폰 5칸 주 196 → 212(+16) · 태블릿 5칸 주 156 → 176(+20) · 3칸 이하 주는 그대로.
- 같은 원인: rv-158 → 새싹을 칸 단위 절대 위치로 올리던 방식 — `plan-sprout` 사용처는 WeekGrid 한 곳(Grep)이라 함께 고침 없음. 같은 「요일 열 위 새싹」 today `WeekStrip sprout`(.sprout-slot)은 규칙 25.3 에서 별도 자리(오늘 열 위 · 머리 칸 예약)라 변경 없음.
- 검사 때문에 바꾼 값: 1건 — src/styles/motion.css · 칸 수를 `var(--wk-n)` 같은 프로젝트 변수로 넘기던 방식 → `data-room` 값별 규칙 · lint-tokens `var(--…) 참조가 SEED 토큰 목록 · 프로젝트 변수에 있음` 줄이 `--wk-n` · `--wk-more` 를 막아서(설계 값은 그대로 · 계산식 같음). 그 밖에 빌드가 막은 미사용 변수 `lastPlaced` 삭제.
- 반송·질문: 없음. 사용자 확인(needsUserConfirm · 규칙 25.3 ③에 적힌 대로): 숫자 줄 ~ 칸 더미 28px 빈 틈이 읽히는지 · 「+n」 칸 높이 19 → 15 변경.
- 자체 확인(참고): 연출 끝 프레임 이미지(tablet · mobile390 카드)에서 일요일 칸 더미 위에 새싹이 앉은 것을 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0(경고 1 — 기존 미사용 disable 지시문) · lint-tokens PASS · lint-code-copy PASS · check-coverage PASS(77/77) · capture PASS 260/260 · sha256:fa2858642d29310b02d571959d06e415634c794144a932427e68626ec490f5e7
- 재작업: 1(lint-tokens 가 프로젝트 변수 `--wk-n` 을 막아 `data-room` 방식으로 바꿈 · 「+n」 칸 높이 고정)

## 라운드 55 · 2026-12-25 · 수정 라운드 (서비스 소개 랜딩 /intro 앱 연결)
- 화면: settings 한 화면 줄 추가 · 화면×필수 상태 77칸 그대로 · Custom 신규 0
- 설치: 없음
- 바꾼 파일: public/intro/index.html · public/intro/img/{app-goal,app-next,app-place,app-today,app-week}.webp · og.png (landing/site 에서 복사 — 정본은 landing/site, `_mobile.html` · `week-top.webp` 제외) · scripts/sync-intro.mjs + package.json `sync-intro`(복사를 반복하는 스크립트: `npm run sync-intro`) · src/App.tsx · src/screens/settings/index.tsx
- 첫 주소(/) 분기(src/App.tsx): live(API_LIVE) + 로그인 안 함 → `location.replace("/intro/")`(전체 이동) · live + 로그인함 → `navigate("/today", {replace:true})` · 데모(mock)는 지금처럼 /start. 로그인 없이 다른 앱 화면을 직접 연 경우의 /start 처리(blocked)는 그대로.
- 내 정보 '차곡 소개' 줄: 개인정보 처리방침 줄 아래 · 같은 `.st-row` 모양(오른쪽 화살표) · 일반 링크 `<a href="/intro/" data-testid="intro-row">` 같은 탭 전체 이동. 도움말 문구(intro-row-hint)는 design-rules 에 목록 줄 보조 문구 규칙이 없고 다른 줄도 안 보여 주므로 눈에 안 보이게(`visually-hidden`) 두고 `aria-describedby` 로 화면 읽기에만 연결.
- 위험(코디네이터 확인 필요, worker 는 건드리지 않음): /intro → /intro/ 이동은 코드로 보장하지 못했다. Cloudflare 정적 파일 기본값(`html_handling: auto-trailing-slash`)이면 `intro/index.html` 이 있을 때 /intro 를 /intro/ 로 보내 주고 이 저장소 wrangler.jsonc 는 그 옵션을 바꾸지 않았다(not_found_handling 은 파일이 없을 때만 작용). 다만 배포 뒤 `/intro` 직접 열기로 실제 확인이 필요하다. 앱 안 링크 · 분기는 모두 `/intro/`(끝 빗금)로 건다. 또 배포 주소가 가리키는 정적 폴더는 `../../chagok-live-build` 라서, 앱을 live 모드로 다시 빌드해야 public/intro 가 거기에 실린다(vite 가 public/ 을 그대로 복사함 — 이번 build 의 dist/intro 로 확인). 랜딩 html 안의 `/start` 링크는 live 에서 로그인 안 한 사람을 시작 화면으로 보낸다(변경 없음).
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. check-coverage 가 FAIL — 사유는 코드가 아니라 「G3 승인 뒤 산출물 변경(content.json 키 추가만 4개: intro-row · intro-row-hint 와 notes 2개)」 → G3 재승인 필요(묶음 끝에 사용자가 함). 나머지 7칸 항목(routes 77/77 · 시나리오 포함)은 통과.
- 자체 확인(참고): 캡처 index 에서 바뀐 settings 캡처 10장을 확인 대상으로 둠 · 눈으로 본 확인은 완료 근거 아님. 바뀐 캡처 중 settings 밖 3장(week-plan.default.moved-toast@tablet · withdraw.submitting@mobile/tablet)은 이번 변경과 무관한 연출 타이밍 차이로 추정(코드 미변경 화면) — 추정이며 측정하지 않음.
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 재승인 대기만) · capture PASS 260/260 · sha256:f75f652427265d0821f32634fe5d5d3f65be6c40c20cdbd44fa7f0af22db87dd
- 재작업: 0
- 캡처 다시(rv-160 문구): ux-writer 가 content.json 의 screens.settings.default.intro-row-hint 값만 바꿔 코드 해시가 어긋나 캡처만 다시 돌림(코드 수정 0). 5797 포트는 비어 있었고 capture 가 띄운 서버만 사용 후 종료됨. lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 재승인 대기만 — content.json 키 추가 4개 · routes 77/77 · 시나리오 통과) · capture PASS 260/260 · sha256:0fe68542ee9b967b489f404de693bbfbe15e00762b35fa3b817cdc8826ec8da0

## 라운드 56 · 2026-12-25 · 수정 라운드 (fix-list rv-161 + 랜딩 사본 갱신)
- 화면: settings 한 화면 마크업만 수정 · 화면×필수 상태 77칸 그대로 · Custom 신규 0
- 설치: 없음
- fix-list: rv-161 → 수정
- rv-161: src/screens/settings/index.tsx · `#intro-row-hint` span 을 `<a data-testid="intro-row">` 밖(링크 바로 뒤 · 같은 목록 컨테이너 `.st-list` 안)으로 이동, `aria-describedby="intro-row-hint"` 유지. `.visually-hidden` 이 absolute 라 그리드 칸·간격을 만들지 않아 보이는 모습 변화 없음(코드 근거 · 측정 안 함). 문구 키 그대로.
- 같은 원인: `aria-describedby` · visually-hidden 안내를 링크 안에 넣은 곳을 src/screens 에서 Grep — 이 한 곳뿐(찾은 방법: `visually-hidden` · `aria-describedby` 검색). 없음.
- 랜딩 사본: `npm run sync-intro` 로 public/intro/ 다시 맞춤(index.html · img · og.png). landing/ 은 편집 안 함.
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음. check-coverage FAIL 은 G3 재승인 대기(content.json 키 추가만 4개)뿐.
- 자체 확인(참고): 없음 · 증거 측정 안 함
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 재승인 대기만 · routes 77/77 · 시나리오 통과) · capture PASS 260/260 · sha256:54aadb834b88fc01434af2b20cd923c32481fec9783d662b9c866e82b610b4a9
- 재작업: 0

## 라운드 57 · 2026-12-27 · 수정 라운드 (QA 개선 묶음 — design/05-review/qa/2026-12-27/수정-계획.md · design-rules 26절)
- 화면: 화면×필수 상태 77칸 그대로(routes.json 77줄 · 겹침 화면 53개 · 여는 방법 변경 없음) · Custom 신규 0
- 설치: 없음
- QA 지적: 결과.json 78건 → 수정 75 · 일부 2(B-11 · B-32) · 하지 않음 1(C-22) · A-22 도 하지 않음(수정-계획). 항목별 내용 · 전후 값 · 파일은 `design/05-review/qa/2026-12-27/{01..08}/결과.json`
- 서버 · 모의 서버: worker/src · src/mocks 를 같은 약속으로 고침 · supabase/migrations/20261227000009_qa_fixes.sql 추가 (이 마무리에서 worker · supabase 테스트는 돌리지 않음)
- 마무리에서 고친 것:
  - D-06: src/screens/_shared/goals.tsx · 태블릿 2단에서 목록의 주요목표를 저장하면 상세도 다시 불러옴 (반대 방향 onChanged → 목록은 그대로)
  - D-07: src/styles/app.css · 선택된 목표 카드의 링 바탕 `yellow-200 → --seed-color-palette-gray-00`
  - 캡처 실패(week-plan.default.moved-toast@tablet): 태블릿 첫 `grid-block` 이 완료한 칸이라 옮기기 칩이 없었음(B-14) → src/components/custom/PlanBlock 의 완료 칸 data-testid 를 `grid-block-done` 으로 나눔. screens.json · routes.json 의 여는 방법은 그대로. QA 재현 스크립트의 선택자도 함께 맞춤
  - 캡처 훑기: 주요목표 카드의 「예정된 일 없음」이 360 폭에서 기간 글자와 겹침 → AchievementMeter `ring-cap` 에 `data-none` · 링 폭 안 두 줄
  - 캡처 훑기: 태블릿 월간 빈 달 안내가 화면 아래로 밀림 → src/styles/app.css · `.mv { flex: 1 }` 를 달력이 있을 때(`.mv:has(.mv-split)`)만
  - 줄바꿈: 파일 전체가 바뀐 것처럼 보이던 파일을 HEAD 방식으로 되돌림
- 증거: D-06 → 06-목표관리 before/after `D-06-tablet.png` · 상세에새이름 0 → 1 (선택 유지 · 스크롤 0 · 저장 안내 1) · D-07 → before/after `D-07-tablet-{0,29,100}.png` · 링 바탕 rgb(253,239,185) → rgb(255,255,255) · 대비 1 → 1.15 · 겹침 수정(측정 · 360) 기간 오른쪽 206 < 링 열 왼쪽 211
- 같은 원인: D-06 → 목록 · 상세를 따로 불러오는 2단 · 지난 목표 2단은 목록에서 저장하는 폼이 없어 해당 없음(Grep GoalDetailPane) · D-07 → `.goal-card-list[data-selected]` 규칙 하나라 지난 목표 2단에도 함께 적용
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 문구 키 요청 없음. G2 · G3 재승인 필요(설계 문서 · content.json 변경 — 사용자)
- 자체 확인(참고): 캡처 260장을 모아 보고 훑음 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 산출물 변경만 · 7/8) · capture PASS 260/260 · sha256:55805b32e03ab8a166bbfb5c4302e9737007ed26895c4e401399959482dbed61
- 재작업: 1(캡처 겹침 화면 1장 실패 → 완료 칸 testid 분리)

## 라운드 58 · 2026-12-27 · fix-list r45
- 화면: 화면×필수 상태 77칸 그대로 · 겹침 화면 지시 변경 없음 · Custom 신규 0
- 설치: 없음
- fix-list: rv-162 · rv-163 · rv-164 · rv-165 · rv-166 · rv-167 · rv-168 · rv-169 · rv-170 → 수정 (fix-list 표의 3건 + review.json 에만 있던 Minor 6건)
- 증거(직접 조작 · 전 → 후): rv-162 → 지난 날 저장 실패 뒤 목록 3/3 · 띠 15일 2/3 → 3/3, 지난주 날 2/2 · 1/2 → 2/2, 오늘은 전후 같음. 다시 누름 · 모두 누름에서도 목록 = 띠. evidence/rv-162--today--past-day@tablet--after.json
- 증거: rv-163 → 이유 줄 글자 있음 → 빈 문자열(자리 18 · 버튼 y 772/978 그대로). evidence/rv-163--start--period@mobile--after.json
- 증거: rv-164 → 모든 목표 끝을 12월 18일로 바꾸고 조작: 19 · 20일 칩 비활성 · [다음 주로 넘기기] 비활성 · 「목표가 12월 18일에 끝나요」, 16일로 옮김 성공(요청에 id). 끝이 12월 27일이면 막는 것 없음
- 증거: rv-165 → tablet 칩 폭 33.5 → 46(휠 펼침 50) · 3열 3줄 / 360 폭 41.7 → 45.1(7칸 한 줄). [시간 저장] 아래끝 983 → 1078 (화면 1180 · B-04 보이는 비율 100%). evidence/rv-165--week-plan--default--item-edit-sheet@tablet--after.json (rv-170 값 포함)
- 증거: rv-166 → past-goals.empty 전환 없음 → goal-list.empty 와 같은 자리(390: 20,68,350×42 · 820: 96,84,384×42). evidence/rv-166--past-goals--empty@mobile--after.json
- 증거: rv-167 → 글자색 rgb(79,62,31) → rgb(117,91,34) · 굵기 700 → 400 · 글자 시작 x 34 → 37(로그아웃 37) · 높이 44 그대로. evidence/rv-167--settings--default@mobile--after.json
- 증거: rv-168 → not-started 요일 띠 3/3·3/3… → 7일 모두 0/0, 목표별 50·40·33% → 「이번 주 예정 없음」
- 증거: rv-169 → 확인 창에서 뒤로: /today 로 떠남 → /settings 에 남고 창만 닫힘. 취소 뒤 뒤로 1번 = /today, 로그아웃 뒤 뒤로에 창 · 설정 화면 안 남음
- 증거: rv-170 → tablet 정보 줄 3줄 · 「· 시간 미정」 → 배지 옆 2줄 · 가운뎃점 없음. phone 은 그대로
- 같은 원인: rv-162 → 칸을 상태로 찾는 곳(applyMissed · revertMissed)은 missed/done/planned 를 이미 맞게 고름 · rv-163 → 시작 화면의 이유 줄 전부 확인, 나머지는 조건 있음 · FormSheet 는 비활성일 때만 그림 · rv-164 → 주간 계획 편집 시트는 이미 막고 있고 id 를 보냄 · rv-169 → Dialog.Root 는 설정 하나뿐(Grep), week-picker 는 화면이라 해당 없음
- 모의 서버: today 의 missed[] 에 from · to, missed 처리 기록을 칸 id 로(undo 포함). worker · supabase 는 손대지 않음
- QA 재현: 02 전부 · A-01 · A-11 · B-03 · B-04 · 07 전부 · C-16~18 · C-24 · C-26 · journey · cross 다시 실행(live 용 C-17-18-live 제외). after/ 갱신 7장(A-01-2 · A-15 · A-21 · B-04 small/tablet 휠 · C-16 · C-24-2). A-01 · A-15 · A-21 은 카드 위치가 몇 px 다른 것으로, 이번에 고친 코드와의 관계는 확인하지 못함. before/ 는 건드리지 않음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음 (문구 키 추가 없음). G2 · G3 재승인 대기
- 자체 확인(참고): 고친 화면 캡처를 모아 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0(dist-live 생성물 경고 1) · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 산출물 변경만 · 7/8) · capture PASS 260/260(겹침 106/106) · sha256:92c9aa026f3e0f2c4958cbd5dc2cbd38eb5e824150a2e7ec51ec0e5596193d46
- 재작업: 0

## 라운드 59 · 2026-12-27 · 사용자 결정 — 오늘 화면 왼쪽 열 순서
- 화면: today 한 곳 · 화면×필수 상태 · 겹침 화면 지시 변경 없음 · Custom 신규 0 · 문구 추가 없음
- 설치: 없음
- 한 것: 태블릿 · PC(640 이상)도 폰과 같이 「오늘 할 일」 제목 → 체크 행 → 놓친 일 묶음. DOM 순서 자체를 바꿔 화면 읽기 · 키보드 순서 = 보이는 순서. 빈 날(data-blank)은 놓친 일 → 제목 → 빈 카드(DOM 도 같음). 모두 완료일은 목록 → 놓친 일(접히는 줄만) → 메달 카드
- 바꾼 파일: src/screens/today/index.tsx · src/styles/app.css(폰 전용 order 3줄 · rv-56 태블릿 order 규칙 삭제 · 놓친 일 간격 위 x6 · 아래 0 으로 통일 · .td-list 는 모든 폭 grid)
- 함께 고침: DOM 순서가 바뀌며 브라우저 스크롤 보정 기준이 달라져, 폰에서 놓친 일을 오늘로 옮기면 놓친 일 제목이 254 → 336 으로 밀렸음 → 체크 목록에 overflow-anchor: none (360 에서 전과 같은 y621 · 제목 254 확인). 820 · 1665 에서 스크롤 0 · 끝값일 때는 늘어난 줄만큼 아래로 내려감
- 증거: missed@tablet 첫 체크 행 y 710 → 359 · 놓친 일 제목 y 296 → 815 · evidence/r59-missed-first--today--missed@tablet--before.json · --after.json
- 증거(픽셀): 390 · 360 · 820 · 1665×827 × missed · default · all-done · past-day · past-week-day · empty 전 · 후 24장 중 22장 같음, 다른 2장은 missed@820 · missed@1665(의도)
- 직접 조작(390 · 360 · 820 · 1665×827 · 놓친 일 2개 / 6개는 화면 안 요청 가로채기): 저장 실패 시 줄 복귀 · 했어요 / 옮기기 / 다음 주 · 되돌리기 정상, 줄 접힘 연속(높이 126~130 → 0) · [정리하기] 뒤 제목에 초점 · 가림 없음 · Tab 순서 체크 → 놓친 일
- 관찰(고치지 않음): 1665×827 에서 맨 아래까지 내리면 알림(4초)이 마지막 놓친 일 줄의 단추를 그동안 덮음. 820 · 390 은 덮지 않음
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 1665 화면 · 정리하기 뒤 화면을 눈으로 봄 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 design-rules.md 변경 · status draft 대기 — G2/G3 재승인 대기, 코드 쪽 5항목 통과) · capture PASS 260/260(겹침 106/106) · sha256:23aadb06b9429d10a85cdf5a787bf19280cc9e3be8b743624a42af32d3a147ad
- 재작업: 1(스크롤 보정 기준 — overflow-anchor 추가 뒤 다시 캡처)

## 라운드 60 · 2026-12-27 · fix-list r47 (rv-173 · rv-172 · rv-171)
- 화면: today · week-plan 편집 칸 · 머리 [내 정보](공통) · 화면×필수 상태 · 겹침 화면 지시 변경 없음 · Custom 신규 0 · 문구 추가 없음
- 설치: 없음
- fix-list: rv-173 → 수정 · rv-172 → 수정 · rv-171 → 수정
- rv-173: (a) tablet · PC 에서 놓친 일이 있으면 화면 아래 여백 x28(112) (b) 알림 영역 pointer-events none(알림 면 · 그 안 단추만 누름) (c) 여백만으로는 부족(820 저장 실패 — 내리지 않으면 둘째 줄 단추 1085~1129 가 알림 1104 부터에 덮임) → 알림이 놓친 일 단추를 덮을 때만 그만큼 화면을 올림(today/index.tsx liftAboveToast · 640 이상). 알림 위치(본문 아래 가운데 · design-rules 11.3 · flows)는 바꾸지 않음
- rv-172: .avatar-link 44×44 · 바깥 여백 -2 (그림 40 · 자리 같음)
- rv-171: .place-panel 요일 칩 줄 사이 x1 → x3(12) · 칩과 글자 사이 4 그대로
- 증거: rv-173 → evidence/rv-173--today--missed--save-failed-toast@tablet--after.json (누르기 전 상태는 audit 기록 · 둘째 줄 단추 y1085 높이 44 · 알림 1104 → 올린 뒤 단추 1052~1096 · 알림 1104) · rv-172 → evidence/rv-172--today--default@mobile--after.json (40×40 → 44×44 · 그림 300,14 40×40) · rv-171 → evidence/rv-171--week-plan--default--item-edit-sheet@tablet--after.json (줄 사이 4 → 12). before 는 검수의 --audit 파일(measure --phase before 는 따로 남기지 않음)
- 같은 원인: rv-173 → 화면 아래 가운데 알림의 투명 여백이 누름을 막음 · 함께 고침: 모든 화면의 알림 영역(공통 CSS) | rv-172 → 머리 · 레일 아바타 링크 · 함께 고침: 같은 class 전부 | rv-171 → 같은 .place-panel 규칙(놓기 칸 4열) 함께 고침
- 직접 조작(좌표로 눌러 확인 · 자동 스크롤 없음): 1920 · 1665 · 1440 · 1366 · 820 × (했어요 연속 · 했어요→옮기기 · 저장 실패 뒤 둘째 줄) × (단추가 막 보이게 / 끝까지) 모두 눌림, 놓친 일 6개(요청 가로채기) 마지막 줄 3회 + 옮기기 모두 눌림. 1665 · 1366 마우스를 둔 채 연속 2회 처리됨. 알림 위 · 아래 · 옆 여백 누름 통과 · 알림 위 마우스 5.5초 유지 · [다시 시도] · [되돌리기](Enter) 동작(1665 · 820 · 390)
- 관찰(고치지 않음): 화면이 올라가는 경우(저장 실패 · 덮일 때) 마우스 아래에서 단추가 33~47 움직임. 폰(390 · 360)은 저장 실패 직후 내리지 않으면 둘째 줄 단추 가운데가 알림에 덮임(이번 변경 전과 같음 · 끝까지 내리면 눌림)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): week-plan 옮김 알림(tablet) 캡처에 옮긴 블록 보임 · 편집 칸 화면 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 design-rules.md 변경 · status draft 대기 — G2/G3 재승인 대기, 나머지 통과) · capture PASS 260/260(겹침 106/106) · sha256:020f663d406d7cb5f8ee318494613b49333536bf97f75e90807760e939b4c18b
- 재작업: 캡처 2회 다시(메모리 부족 — 1차는 PASS 였지만 38장이 빈 화면, 2차는 1장 누르기 시간 초과, 3차 빈 화면 0)

## 라운드 61 · 2026-12-27 · fix-list r48 (rv-174 · rv-175)
- 화면: today (놓친 일) · 화면×필수 상태 · 겹침 화면 지시 변경 없음 · Custom 신규 0 · 문구 · 설계 문서 변경 없음 · CSS 변경 없음
- 설치: 없음
- fix-list: rv-174 → 수정 · rv-175 → 수정
- rv-174: 자동 올림이 볼 대상을 다음에 누를 줄 하나로 좁힘(성공 = 처리한 줄의 다음 줄 · 실패 = 되돌아온 그 줄). 다음 줄이 없으면(마지막 줄 처리) 움직이지 않음
- rv-174 추가: 좁히기만으로는 다른 할 일 완료가 남음 — 맨 아래 가까이에서 줄이 접히면 문서가 짧아져 브라우저가 화면을 끌어내리고 윗줄 단추가 마우스 아래로 옴. useHoldHeight: 처리 순간의 .app-page 높이를 min-height 로 붙잡고, 사용자가 위로 올려 붙잡을 필요가 없어지면(또는 화면을 떠나면) 놓음. 평소 배치 · 여백은 그대로
- rv-175: 폰에도 같은 규칙(if tablet 조건 제거). 올리는 거리가 다음 줄 아래끝을 넘지 않아 손가락 아래로 그다음 줄 단추가 오지 않음
- 증거(좌표로 누름 · 시작 위치를 바꿔 가며 · 요청 가로채기로 놓친 일 6개/2개 · 측정 스크립트는 세션 임시 폴더): measure 스크립트 기록은 남기지 않음(배치가 아니라 누른 뒤의 움직임이라 compare 로 비교할 값 없음)
  - 1366 완료(6개): 63번 — 화면 올림 51 → 25 · 다른 할 일 완료 8 → 0
  - 1366 저장 실패(2개): 52번 — 올림 48 → 24 · 다른 할 일 1 → 0
  - 1366 같은 자리 연속(시작 위치 12곳): 다른 할 일 1 → 0 · 올림 9 → 4
  - 390 완료(6개) 18번: 다음 줄 덮임 11 → 0 · 올림 0 → 11 · 다른 할 일 0 → 0 / 저장 실패(2개) 29번: 덮임 18 → 0 · 올림 0 → 18 · 다른 할 일 3 → 0
  - 수정 뒤만: 1665(완료 6개 28번 · 실패 34번) · 820(완료 2개 · 6개 · 실패 2개) · 360(완료 · 실패) · 390 연속 · 1366 움직임 줄이기(실패) — 다른 할 일 0 · 다음 줄 덮임 0
- 남는 것: (a) 820 저장 실패 직후 둘째 줄 단추는 알림에 덮인 채(올리지 않음 — 지시한 규칙대로). 내리면 알림이 떠 있어도 눌림 — round 60 은 이 경우 올렸음 (b) 놓친 일을 맨 아래 가까이에서 처리하면 위로 올리기 전까지 화면 아래에 빈 자리가 남음(모두 처리하면 1366 에서 큼)
- 같은 원인: 자동 올림은 today 한 곳 | 접힘 → 맨 아래에서 끌려 내려옴(RowCollapse): 목록만 — past-goals/index.tsx:253 · start/index.tsx:143 · _shared/goals.tsx:357 · 513 · 532 (이번 지적 밖 · 재현하지 않음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 design-rules.md 변경 — 재승인 대기 · 6/8 · 대기 1) · capture PASS 260/260(겹침 106/106) · 빈 캡처 0 · sha256:24ac80e9b3befc83d8c05170d5671fb70c4184cb789c2936b1062a236daffe19
- 재작업: 캡처 — 개발 서버 확인 시간 초과로 4번 시작 실패, 빈 캡처(시작 화면 2장 · 3장)로 2번 다시, 마지막 실행 빈 화면 0 / 코드 — 확인 중 연달아 처리할 때 붙잡은 높이가 풀리는 결함 2건을 고침

## 라운드 62 · 2026-12-28 · fix-list r49 (rv-176 · rv-177 · rv-175) — 사용자 「계속」
- 화면: today (놓친 일) · 화면×필수 상태 · 겹침 화면 지시 변경 없음 · Custom 신규 0 · 문구 · 설계 문서 변경 없음
- 설치: 없음
- fix-list: rv-176 → 수정 · rv-177 → 수정 · rv-175 → 수정
- 방식을 바꾼 이유: 높이 붙잡기 자체는 남기고(없으면 rv-174 재발) 놓는 규칙을 「사용자가 위로 올리면」(스크롤 감시)에서 「저장이 끝나고 줄이 접히면 남는 빈 만큼 부드럽게 옮기며 놓는다」 하나로 바꿈. 옮기는 거리는 다른 완료 · 옮기기 단추가 포인터 아래로 오지 않는 가장 먼 곳까지(손가락은 둘레 16px 포함). 알림이 떠 있고 빈 곳이 화면의 1/4 이하면 그대로 둠(연달아 누르기). 옮기는 동안의 누름은 버림. 날짜 · 창 폭 · 화면 이동 때는 바로 놓음. 빈 계산은 닫힌 시트(.app-page 마지막 자식)가 아니라 본문(.td) 기준. 시트가 열려 있는 동안(스크롤 잠금)은 판단하지 않음 — 만드는 중 여기서 붙잡음이 풀려 138px 튀는 것을 확인해 막음
- rv-175 · rv-177: 성공 알림은 줄이 접힌 뒤(최대 0.3초 늦게) 띄우고, 나타나는 순간부터 다 올릴 때까지 알림이 누름을 통과시킴(app.css `.toast-region[data-pass]` 1줄). 올림은 다 뜬 뒤의 윗선으로 바로 계산. 저장 실패 때는 되돌아온 줄 + 바로 다음 줄을 보되, 올려서 다른 단추가 포인터 아래로 오면 올리지 않음
- 함께 정리: applyCheck 설명 주석 제자리 · index.tsx 줄바꿈 CRLF 로 되돌림(git diff 가 바뀐 줄만 나옴)
- 증거(좌표로 누름 · 요청 가로채기 · 스크립트는 세션 임시 폴더 r62, measure 기록은 없음 — 누른 뒤의 움직임이라 compare 대상 아님)
  - rv-176 · 마우스를 둔 채 6.5초 뒤 「본문보다 더 붙잡힌 높이」 전 → 후 (px): 1366 놓친 2/4/6개 387/663/700 → 0/0/0 · 1665 4/6개(아래부터) 647/690 → 0/0 · 820 2/6개 74/570 → 0/0 · 390 6개 위부터 137 → 0, 아래부터 134 → 40
  - rv-176 · 본문 아래 화면 빈 높이 전 → 후: 1366 6개 아래부터 768(화면 전체) → 24 · 1665 802 → 40 · 820 963 → 176 · 390 278 → 184
  - rv-176 · 한 프레임 최대 화면 이동: 휠 60 올렸을 때 387~700 → 0~60(휠 만큼) · 스스로 놓을 때 최대 86(부드럽게) · 움직임 줄이기에서는 즉시 387(1366) · 137(390)
  - rv-174 재발: 처리 · 저장 실패 뒤 같은 자리 다시 누름(1366 · 1665 · 820 · 390, 0.35 · 1 · 4.6~6.5초 뒤, 놓는 움직임 순간 · 직후 포함) 마지막 코드 계열 135회 중 다른 할 일 · 놓친 일 완료 0
  - rv-177: 820 맨 위 첫 줄 실패 뒤 둘째 줄 단추 1085~1129(알림 1104) 안 눌림 → 33px 올려 1052~1096, 완료 · 옮기기 × 0.7 · 1.3초 눌림
  - rv-175: 390 다음 줄 [옮기기] 겨냥에서 [되돌리기] 눌림 9/31(검수) → 0/72 (옮기기 63 · 빈 누름 9)
  - rv-173 재발: 1366 · 1665 · 820 · 390 × 놓친 2/6개 × 성공/실패 × 완료/옮기기 32조합 마지막 줄 단추 모두 알림 떠 있는 채 눌림
  - 흐름: 모의 서버 그대로 1366 · 390 에서 [했어요]→[되돌리기] → 옮기기→요일→[되돌리기] → 다음 주 끝까지 · 날짜 바꾸기(0.15 · 2.5초 뒤) · 820→390→820 · 다른 탭 뒤 붙잡음 0
- 남는 것: (a) 390 에서 아래부터 처리하면 40px 이 더 붙잡힌 채 남음(그 자리를 옮기면 손가락 아래로 다른 단추가 옴) — 다른 곳을 누르거나 밀면 풀림 (b) 빈 곳이 화면 1/4 을 넘으면 알림이 떠 있어도 처리 약 0.9초 뒤 화면이 옮겨 가며, 그 움직임 동안의 누름은 버려짐 · 옮긴 뒤 다음 줄은 포인터 자리에서 벗어남
- 같은 원인: 높이 붙잡기 · 자동 올림은 today 한 곳 | 접힘 → 맨 아래에서 끌려 내려옴(RowCollapse): 목록만 — 라운드 61 과 같음(past-goals · start · _shared/goals, 재현하지 않음)
- 검사 때문에 바꾼 값: 없음
- 반송·질문: 없음
- 자체 확인(참고): 캡처 눈 확인 — 완료 근거 아님
- 게이트: tsc 0 · build 0 · eslint 0 · lint-tokens PASS · lint-code-copy PASS · check-coverage FAIL(G3 승인 뒤 design-rules.md 변경 — 재승인 대기 · 6/8 · 대기 1) · capture PASS 260/260(겹침 106/106) · 빈 캡처 0 · sha256:15753379d812266bb7887b1bb1be0241e5fd160002ac671872d48b2dcba99293
- 재작업: 코드 — 확인 중 4건을 고침(사용자가 올리기 전까지 → 알림 닫힘 → 최종 규칙 · 시트 잠금 중 붙잡음 풀림 · 손가락 누름 둘레 · 알림이 나타나는 첫 화면의 누름)
