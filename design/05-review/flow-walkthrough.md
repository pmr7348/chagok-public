# 사용자 관점 탐색 검수 (flow walkthrough · P5 보조 점검)

- 회차: 3
- 미해결 요약: **Critical 0 · Major 0 · Minor 4** (지난 회차 미해결 15건 중 해결 15 / 새로 찾은 것 4건 wk-58 ~ wk-61, 모두 Minor)
- 대상: http://localhost:5797/ (개발 서버 · msw 모의 서버) · 검수일 2026-12-16 · 기준 화면 mobile 360×800 · tablet 820×1180 · 코드 해시 sha256:f5de991a470d4e21b12237dd6b9bd09d7e993e2406ab80a0290fe9bcd20e31ce (`code-hash` 결과 = build-log 라운드 8 = measure 기록)
- 지난 회차: `design/05-review/history/flow-walkthrough-r2.md` (회차 2 · Critical 0 · Major 5 · Minor 10). 그 뒤 build-log 라운드 7 · 8 을 반영한 코드를 다시 조작했다.
- 방법: Playwright(프로젝트 `node_modules/playwright`)로 실제 클릭 · 입력 · 키보드(Tab · Shift+Tab · Enter · Space · ESC) · 마우스 끌기 · 딤(어두운 바탕) 누르기 · 브라우저 뒤로/앞으로를 조작했다. `?state=` 주소는 시작점에만 썼고 그 뒤는 화면 안 조작으로만 옮겼다. 축소 모션 선호(reduced-motion)도 한 번 켜 봤다. 기준 계약: `design/02-structure/flows.md` F1~F10, 겹침 화면 여는 방법 `design/04-build/routes.json`.
- 단계별 스크린샷 · 조작 로그: `(로컬 임시 폴더)\r3\shots\` · `(로컬 임시 폴더)\r3\log-{기능}.txt` (기능 흐름 f1a ~ f10 · 회귀 점검 k3 · k3b · k3d · k3e · 토스트 toastcover)
- 수치는 measure 측정값만 적었다: `design/04-build/evidence/wk3-48--today--default--save-failed-toast@mobile--audit.json` · `wk3-47--goal-detail--default@mobile--audit.json` · `wk3-47--goal-detail--default@tablet--audit.json` · `wk3-52--today--missed@mobile--audit.json` · `wk3-nav--today--past-day@mobile--audit.json`. 초점 테두리 · 스크롤 위치 같은 조작 결과는 조작 로그 값(참고)이고, 크기 · 위치 판정 근거는 위 측정 파일이다.
- 이 파일은 review.json · fix-list.md 와 별개다 (판정 · 점수를 바꾸지 않음).
- 모의 서버 특성: 화면을 옮길 때마다 저장 · 삭제 종류별 첫 요청 한 번은 일부러 실패한다(`src/mocks/store.ts`). 이 특성 자체는 지적하지 않았다.

## 요약 — F1~F10 완주 · 조작 반영 · 빠져나갈 길 · 반응 모션 (fc-09 ~ fc-12 근거)

| 기능 | 완주 | 조작 반영 (누른 것이 화면에 남는가) | 빠져나갈 길 (닫기 · ESC · 딤 · 뒤로) | 반응 모션 · 피드백 | 남은 지적 |
|---|---|---|---|---|---|
| F1 첫 목표 · 첫 주 (start) | 완주 (두 크기) | 약관 동의 → 목표 고르기 → 기간 → 세부목표(직접 추가 · 빼기) → 체크리스트 묶음 → 요일(직접 추가 0개면 [다음] 비활성 + 이유) → 요약 → [오늘 시작하기] → 오늘에 새 목표 할 일 · 목표 목록 맨 아래 새 목표. 늦은 주 [다음 주부터 시작] → not-started → 12/21 주간 계획 | 약관 시트 ESC · 딤 · [전문 보기]→[뒤로] 모두 시트로 돌아옴. 기간 달력 ESC 닫힘. login-error [다시 로그인] → 1/6 | 저장 중 "첫 목표를 저장하고 있어요" 표시 · 단계마다 제목으로 초점 | wk-60(직접 추가 항목 빼기 뒤 초점 body) |
| F2 한 주 계획 (week-plan) | 완주 (두 크기) | 옮김 → [되돌리기] 복귀 · 완료 블록 잠금 + 이유 · [배치 취소] → 트레이 + [되돌리기] · 놓기(실패 → [다시 시도] → "3개 요일에 놓았어요") · tablet 끌어 놓기 금요일 → [되돌리기] · 지난주/두 주 전 트레이 안내 다름 | mobile 시트: ESC · 딤 → 닫힘, 초점은 누른 블록 · [놓기]로 복귀. tablet 트레이 칸: [닫기] · ESC 닫힘 (딤 없음 — 설계대로 칸 교체) | mobile 시트 아래→위 미끄러짐(drawer-slide-from-bottom) · 저장 뒤 성공/실패 토스트 | wk-58 · wk-60(tablet 칸 [닫기]·ESC 뒤 초점 body) |
| F3 오늘 실행 (today) | 완주 (두 크기) | 5개 모두 체크 → 응원 카드 + 목록 유지 → 마지막 해제 80% · mobile 요일 띠 [화] → 화면이 바뀐 날짜 제목(위쪽)으로 이동 · [오늘] 칩 → 오늘 복귀 · not-started → 12/21 주 | 토스트가 탭 바를 가리지 않음 (wk-48 해결) | 체크 원은 즉시 색이 바뀌고(전환 시간 0) 행 배경이 0.2초 전환 · 실패하면 원래대로 + "저장하지 못했어요 [다시 시도]" | wk-59(첫 진입 뒤 키보드 날짜 선택 시 테두리 없음) · wk-60([오늘] 칩 뒤 초점 body) |
| F4 놓친 일 다시 배치 | 완주 (두 크기) | 요약 행 → 놓친 일 제목으로 스크롤 + 초점 · [했어요](실패 → 재시도) → "완료로 표시했어요 [되돌리기]" → 되돌림 · [옮기기] → [다음 주로 넘기기] → 다음 주 트레이에 "지난주에서 넘어옴" | 이동 시트 ESC · 딤 닫힘, 초점 [옮기기]로 복귀. 토스트가 떠 있어도 탭 [돌아보기] 눌러 이동됨 | 축소 모션이면 스크롤 즉시 · 시트 애니메이션 없음 | - |
| F5 목표 점검 · 구조 고치기 | 완주 (두 크기) | 목표 추가(실패 → 다시) → 상세 → 세부목표 · 체크리스트 추가 · 수정 · 삭제(실패 → [다시 시도] → 그때서야 "삭제했어요 [되돌리기]") → 되돌리기 복귀. 요일 0개면 [저장] 비활성 + "요일을 하나 이상 고르면 저장할 수 있어요". 오늘 · 목록 달성률 같음. tablet 목표 3개 연속 삭제 → 다음 목표 선택 → empty | 폼 시트 ESC · 딤 닫힘 · 초점 [추가] 버튼 복귀 | 추가 · 수정 · 삭제 토스트 | wk-58(폼 입력 중 뒤로 → 입력 사라짐) · wk-60(mobile 상세 진입 초점 body) |
| F6 돌아보기 → 다시 계획 | 완주 (두 크기) | 주 선택 "12월 1주" → 63% · 요일별 · 목표별 숫자가 주마다 다름 · [이번 주 계획 다듬기] → 12/14 주 · week-planned → [이번 주 계획 보기] | 주 선택 시트 ESC · 딤 닫힘 · 초점 [주 선택] 복귀 | - | - |
| F7 월간 보기 | 완주 (두 크기) | mobile 날짜 → 미리 보기 시트 → [이 날 보기] → 그 날 오늘 화면 · 앞날 표기 "달성률 예정 3개" 두 화면 같음 · tablet 2단 오른쪽만 바뀜 | 시트 ESC · 딤 닫힘(mobile) · 브라우저 뒤로 → 월간 · 탭 [주간 계획] → 월간 유지 | - | - |
| F8 지난 목표 | 완주 (두 크기) | [진행 중][지난 목표] 전환 · 카드마다 다른 상세 · [다시 시작하기](실패 → 다시) → 새 목표에 세부목표 2개 · 체크리스트 3개(주 횟수) · 오늘에 "이번 주 예정 없음" · 주간 계획 트레이에 3개 | 다시 시작 시트 ESC · 딤 닫힘 | "다시 시작했어요" 토스트 | - |
| F9 설정 · 로그아웃 · 탈퇴 | 완주 (두 크기) | 주 시작 [일요일](실패 → 재시도) → 12/21~26 전환 주 · 12/27 부터 일요일 시작 · 로그아웃 → 뒤로 막힘 · 탈퇴 1/3 → 2/3(확인 체크 전 비활성) → 처리 중 → 3/3 → [처음 화면으로] → 뒤로 막힘 | 주 시작 시트 · 로그아웃 다이얼로그 ESC · 딤 닫힘 · 설정 [뒤로] → 직전 화면 · terms [뒤로] → 설정 | 탈퇴 처리 중 "탈퇴를 처리하고 있어요" | wk-60(탈퇴 3/3 초점 body) |
| F10 공통 안내 (notice) | 완주 (두 크기) | `/no-such-page` → "찾는 페이지가 없어요 [홈으로]" → 오늘 · session-expired · maintenance 문구 | 브라우저 뒤로 · 앞으로 정상 | - | - |
| 내비게이션 · 키보드 | 완주 | 탭 4개 이동 · 설정 열기 뒤 초점이 제목으로 감 (wk-45 해결). 마우스 이동이면 제목 테두리 없음 · mobile 키보드 이동이면 테두리 있음 | 시트 12종 모두 ESC 로 닫히고 초점이 연 버튼으로 돌아옴. 시트가 열린 채 브라우저 뒤로는 시트가 아니라 화면을 떠남 (wk-58) | 탭 배경 0.2초 전환 · 축소 모션이면 시트 애니메이션 · 부드러운 스크롤 꺼짐 | wk-59 · wk-60 · wk-61 |

- 막다른 곳: **없음** (F1~F10 모든 화면에 다음 행동 또는 돌아갈 길이 있음).
- 반응 없는 버튼: **없음** — 누른 버튼은 모두 화면 변화 · 토스트 · 비활성 이유 중 하나를 냈다. 비활성 버튼(약관 미동의 · 요일 0개 · 탈퇴 확인 전 · 지난 요일)은 모두 이유 줄이 함께 보임.
- 이번 라운드 변경 회귀: mobile 머리 높이 56 · 탭 바 60 · 탭 터치 높이 52 · 탭 아이콘 24×24 · 토스트 아래 끝 720 < 탭 바 위 끝 740 — 측정: design/04-build/evidence/wk3-48--today--default--save-failed-toast@mobile--audit.json. 날짜 [오늘] 칩 높이 44 · 머리 56 아래 제목 y 68 — 측정: design/04-build/evidence/wk3-nav--today--past-day@mobile--audit.json. 9개 탭 화면을 맨 아래까지 내려도 마지막 요소가 탭 바에 가리지 않음(조작 로그 k3 F 줄). 새로 깨진 흐름은 없고, 제목 초점 테두리 변경에서 wk-59 가 생겼다.

### 빠져나갈 길 상세 (mobile 기준 · tablet 차이는 괄호)

| 겹침 화면 | 닫기 버튼 | ESC | 딤 누르기 | 닫은 뒤 초점 | 열린 채 브라우저 뒤로 |
|---|---|---|---|---|---|
| reschedule-sheet (today.missed) | 없음 | 닫힘 | 닫힘 | [옮기기] | 화면을 떠남 (wk-58) |
| item-edit-sheet (week-plan) | 없음 (tablet 칸 [닫기] 있음) | 닫힘 | 닫힘 (tablet 칸은 딤 없음) | 누른 블록 (tablet [닫기] 뒤 body — wk-60) | 화면을 떠남 |
| place-sheet (week-plan) | 없음 (tablet 칸 [닫기]) | 닫힘 | 닫힘 (tablet 딤 없음) | [놓기] (tablet body — wk-60) | 화면을 떠남 |
| week-picker-sheet (review) | 없음 | 닫힘 | 닫힘 | [주 선택] | 화면을 떠남 |
| goal-form-sheet (goal-list) | 없음 | 닫힘 | 닫힘 | [주요목표 추가] | 화면을 떠나고 입력이 사라짐 (wk-58) |
| checklist-form-sheet · sub-goal-form-sheet (goal-detail) | 없음 | 닫힘 | 닫힘 | [체크리스트 추가] · [세부목표 추가] | 화면을 떠남 |
| day-preview-sheet (month-view) | 없음 (tablet 은 2단 고정 영역) | 닫힘 | 닫힘 | 누른 날짜 칸 | 화면을 떠남 |
| restart-form-sheet (past-goals) | 없음 | 닫힘 | 닫힘 | [다시 시작하기] | 화면을 떠남 |
| week-start-sheet · logout-confirm-dialog (settings) | 없음 · 다이얼로그 [취소] | 닫힘 | 닫힘 | 누른 행 | 화면을 떠남 |
| terms-sheet (start) | 없음 | 닫힘 | 닫힘 | [카카오로 시작하기] | 화면을 떠남 |

### 확인 못 함 (공통)
- 오류 상태 [다시 시도] 의 성공 경로 — error 시나리오가 계속 실패하도록 고정돼 있어 다시 요청하는 것까지만 확인 (지난 회차와 같음).
- 실제 카카오 로그인 · 재방문 로그인 · 요일 분기(토 · 일) · 서버 응답으로 열리는 session-expired — 모의 서버 한계.
- tablet 끌어 놓기는 마우스로만 확인 (손가락 끌기는 탭 → 칸 시트 경로).
- 손가락으로 시트를 아래로 끌어 닫기(스와이프)는 확인하지 않았다.
- F8 mobile 의 첫 조작 스크립트(f8)는 시트 안 버튼 선택자 문제로 멈췄고, 같은 경로를 f8b · k3e 로 끝까지 다시 따라갔다 (화면 문제 아님).

---

## 지난 회차 미해결 판정 (15건)

| id | 회차 2 심각도 | 판정 | 근거 (이번 조작 · 측정) | 남은 심각도 |
|---|---|---|---|---|
| wk-14 | Minor | 해결 | (두 크기) 체크리스트 [삭제] 뒤 0.2초에는 삭제 토스트가 없고 1.4초에 "삭제하지 못했어요 [다시 시도]" → [다시 시도] 뒤에야 "삭제했어요 [되돌리기]" → 되돌리면 "수영장 가기 2" 복귀 (`log-f5.txt`) | - |
| wk-24 | Major | 해결 | (mobile) `today?state=default` 요일 띠 [화] 탭 → 화면이 위로 이동해 바뀐 제목 "12월 15일 화요일" 이 첫 화면 위쪽에 보이고 초점이 제목에 감 (조작 로그 scrollY 52). 머리 56 아래 제목 · [오늘] 칩 위치 — 측정: design/04-build/evidence/wk3-nav--today--past-day@mobile--audit.json (`k3-mobile-02-past-day-mouse.png`) | - |
| wk-32 | Major | 해결 | (두 크기) 오늘 목표별 "영어 3/6 50% · 러닝 2/7 29% · 독서 2/7 29%" = 목표 목록 50 · 29 · 29. 예정 0 목표(새로 만든 · 다시 시작한)는 오늘 "이번 주 예정 없음 · 없음" · 목록 링 "없음 · 이번 주 예정 없음" · 상세 "전체 기간 예정 없음" 으로 같은 표기 (`log-f5b.txt` · `log-k3e.txt`) | - |
| wk-45 | Minor | 해결 | (두 크기) 탭으로 주간 계획 · 목표 · 돌아보기 · 오늘, 아바타로 설정을 열면 초점이 제목(mobile 머리 제목 · tablet h1)으로 감 (`log-k3.txt` A 줄 · `log-f9.txt`). 다른 곳에서 초점이 떨어지는 것은 wk-60 으로 따로 | - |
| wk-47 | Minor | 해결 | [체크리스트 추가] · [세부목표 추가] 높이 44 (두 크기) — 측정: design/04-build/evidence/wk3-47--goal-detail--default@mobile--audit.json · wk3-47--goal-detail--default@tablet--audit.json | - |
| wk-48 | Major | 해결 | (mobile) 실패 토스트 (8, 652) 높이 68 → 아래 끝 720, 탭 바 위 끝 740 · 탭 높이 52 — 측정: design/04-build/evidence/wk3-48--today--default--save-failed-toast@mobile--audit.json. 토스트가 떠 있는 동안 탭 4개 자리에서 탭이 눌리고(조작 로그 hit test), [돌아보기]를 눌러 `/review` 로 이동 (`k3b-mobile-02-toast-over-tabbar.png`) | - |
| wk-49 | Major | 해결 | (두 크기) 체크리스트 폼은 오늘 요일(수)이 미리 골라져 있고, 해제해 0개가 되면 [저장] 비활성 + "요일을 하나 이상 고르면 저장할 수 있어요" (`k3e-*-01-wk49-cleared.png`) | - |
| wk-50 | Major | 해결 | (두 크기) "5km 완주하기" 다시 시작 → 새 목표 상세에 세부목표 "꾸준히 달리기 · 몸 풀기 습관", 체크리스트 "러닝 30분 주 3회 · 주말 장거리 달리기 주 2회 · 스트레칭 10분 주 3회". 요일 미정이라 주간 계획 트레이에 3개가 "주 n회 중 0회 배치" 로 생김 (`log-k3e.txt`) | - |
| wk-51 | Minor | 해결 | "스트레칭 10분" 한 줄 (폭 90.9 · 높이 22) — 측정: design/04-build/evidence/wk3-52--today--missed@mobile--audit.json | - |
| wk-52 | Minor | 해결 | [했어요] · [옮기기] 높이 44 · 면 rgb(255, 255, 255) · 면↔행 바탕 1.15:1 · 글자↔면 10.29:1 — 측정: design/04-build/evidence/wk3-52--today--missed@mobile--audit.json. 측정 캡처에서 두 버튼이 테두리 있는 흰 버튼으로 보여 글자와 구분됨 (테두리 색은 measure 항목 밖 — 육안 참고) | - |
| wk-53 | Minor | 해결 | 바로 앞 주(12/7~13) "지난주에는 놓을 수 없어요" · 두 주 전(11/30~12/6) "지나간 주에는 놓을 수 …" 로 다름 (두 크기, `log-k3e.txt`) | - |
| wk-54 | Minor | 해결 | 월간 22일 미리 보기 "0 % 달성률 예정 3개" = 그 날 오늘 화면 "12월 22일 달성률 예정 3개" (두 크기) | - |
| wk-55 | Minor | 해결 | 돌아보기 "12월 1주" → 63% · 예정 19개 중 12개 · 목표별 67 · 57 · 67% — 지난주(100%)와 다름 (`log-f6.txt`) | - |
| wk-56 | Minor | 해결 | (tablet) `goal-list?state=empty` → "수영 배우기" 저장 → 상세 진입 뒤 왼쪽 목록에 "수영 배우기" 하나만 (`log-f5.txt` tablet) | - |
| wk-57 | Minor | 해결 | (두 크기) [시간 정하기] → 펼친 시간 칸 위에 보이는 라벨 "시간 정하기" 가 붙고 입력 칸과 연결됨 (`input.labels` = "시간 정하기", `k3e-mobile-03-wk57-time.png`) | - |

---

## 새 지적 (wk-58 ~ wk-61)

| id | 심각도 | 근거 태그 | 재현 순서 | 기대 | 실제 | 담당 | 기존 지적 |
|---|---|---|---|---|---|---|---|
| wk-58 | Minor | usability:예측가능성 · usability:오류회복성 | (두 크기) `today?state=default` → 탭 [목표] → [주요목표 추가] → 이름 "수영 배우기" 입력 → 브라우저 뒤로 (안드로이드 뒤로 제스처와 같음) | 뒤로는 먼저 열린 시트를 닫는다 (또는 적던 내용이 있으면 닫기 전에 확인) | 시트만 닫히지 않고 직전 화면(오늘)으로 떠나며 적던 이름이 사라진다. 앞으로 가도 시트 · 입력은 돌아오지 않는다. 시트 12종 모두 열린 채 뒤로를 누르면 화면을 떠난다 (`log-k3.txt` D 줄 · `log-k3b.txt` 2). ESC · 딤 누르기로는 모두 닫혀서 빠져나갈 길은 있으므로 Minor | prototype-builder (뒤로 = 시트 닫기 규칙이 계약에 없으면 structure-builder) | - |
| wk-59 | Minor | usability:반응성 · usability:예측가능성 | ① (tablet) 키보드로 탭 레일 [주간 계획] · [목표] · [돌아보기] 에 초점 → Enter ② (두 크기) `today?state=default` 를 연 직후 키보드로 요일 띠 [화] → Enter | 키보드로 옮겼으면 초점이 간 제목에 테두리가 보인다 (라운드 8 "키보드 이동에서만 테두리") | ① 제목 H1 에 초점은 가지만 테두리가 없다 (outline none · :focus-visible 은 참) — `app.css:612` `main h1:focus { outline: none; }` 이 오늘 제목 밖의 h1 테두리를 모두 지움. mobile 은 머리 제목이 auto 테두리, 오늘 h1 은 2px 테두리라 크기 · 화면마다 다름 ② 첫 진입 때 마우스 · 프로그램 초점으로 붙은 `data-pointer-focus` 가 같은 경로 안의 날짜 바꾸기에서는 지워지지 않아 키보드로 날짜를 골라도 제목 테두리가 없다. 탭을 키보드로 한 번 옮긴 뒤에는 보임 (`log-k3.txt` A · B 줄 · `log-k3d.txt`) | prototype-builder | wk-45 |
| wk-60 | Minor | usability:예측가능성 · llm-inferred | (mobile) 목표 목록 → 카드 눌러 상세 진입 / (두 크기) 지난 날짜에서 [오늘] 칩 / (tablet) 주간 계획 칸 시트 [닫기], place 칸 ESC / 탈퇴 3/3 도착 / 온보딩 직접 추가 항목 [빼기] / 시트에서 옮기기 · 배치 취소 실행 뒤 | 초점이 바뀐 화면의 제목이나 방금 누른 자리 근처로 간다 | 초점이 문서 맨 앞(body)으로 떨어진다. mobile 목표 상세는 본문에 h1 이 없어 제목 초점 처리가 걸리지 않음 · [오늘] 칩은 누르면 사라져 초점이 갈 곳이 없음. 키보드 · 화면 읽기 사용자는 처음부터 다시 훑어야 한다 (`log-k3.txt` B · D · `log-k3e.txt` · `log-f9b.txt` · `log-f2a.txt`) | prototype-builder | wk-45 |
| wk-61 | Minor | usability:예측가능성 · llm-inferred | (두 크기) `today?state=default` → 제목에서 Tab 을 계속 누름 | 초점이 보이는 순서(머리 → 본문 → 탭 바)대로 돈다 | 본문 마지막 요일 칩 [일] 다음 Tab 한 번은 초점이 페이지 밖으로 나갔다가(보이는 초점 없음) 그다음에 탭 바 [오늘] 로 간다 — 탭 바 · 레일이 문서 순서상 맨 앞에 있어 mobile 에서는 화면 맨 아래 탭 바가 머리보다 먼저 초점을 받음 (`log-k3.txt` E 줄 · `log-k3b.txt` 1) | prototype-builder | - |

---

## 기능별 조작 경로 (이번 회차)

- **F1**: `start?state=default` → [카카오로 시작하기] → [전문 보기] → [뒤로] · 브라우저 뒤로 → [전체 동의] → [동의하고 계속] → 러닝 습관 만들기 → 기간 달력 10일 · ESC → 세부목표 체크 + 직접 추가(Enter) + 빼기 → 체크리스트 묶음 직접 추가 → 요일 금 → 요약 → [오늘 시작하기] → today → 탭 [목표] · `start?state=error` [다시 로그인] · `week-days-late` → [시작하기] → [주간 계획 열기]  (`log-f1a.txt` · `log-f1b.txt` · `log-f1c.txt`)
- **F2**: `week-plan?state=default` 러닝 30분 → 금 → [되돌리기] · 완료 블록 · [배치 취소] → [되돌리기] · [>] · [<][<] / `fresh-week` [놓기] → ESC → 요일 4개 → [시간 정하기] → [놓기] → 실패 → [다시 시도] / tablet 끌어 놓기 → [되돌리기] · `auto-only`  (`log-f2a.txt` · `log-f2b.txt`)
- **F3**: `today?state=default` 모두 체크 → 마지막 해제 · `all-done` · 띠 [화] (마우스 · 키보드) → [오늘] 칩 · `not-started` [주간 계획 열기] · `empty`  (`log-f3.txt` · `log-k3.txt`)
- **F4**: `today?state=missed` 요약 행(마우스 · 키보드) → [했어요] → 실패 → 재시도 → [되돌리기] → [옮기기] → [다음 주로 넘기기] → 토스트 떠 있는 채 탭 [돌아보기] · [주간 계획] → [>]  (`log-f4.txt` · `log-toastcover.txt` · `log-k3b.txt`)
- **F5**: `goal-list?state=empty` 목표 추가 → 상세 → 세부목표 · 체크리스트 추가 · 수정 · 삭제 · 되돌리기 / 요일 0개 저장 / 오늘 ↔ 목록 ↔ 상세 달성률 / tablet 목표 3개 연속 삭제  (`log-f5.txt` · `log-f5b.txt` · `log-f5c.txt` · `log-k3e.txt`)
- **F6**: `review?state=default` 주 선택 "12월 1주" → [이번 주 계획 다듬기] · `week-planned` · `empty`  (`log-f6.txt`)
- **F7**: 주간 [월] → 10일 · 22일 → [이 날 보기] → 브라우저 뒤로 → 탭 왕복  (`log-f7.txt` · `log-k3e.txt`)
- **F8**: `past-goals` 카드 3개 상세 → [다시 시작하기] → [시작하기] × 2 → 새 목표 상세 · 오늘 · 주간 계획 트레이 → [지난 목표] · [진행 중]  (`log-f8b.txt` · `log-k3e.txt`)
- **F9**: 주간 계획 → 아바타 → 주 시작 [일요일] → 실패 → 재시도 → [뒤로] → [>] × 3 → 로그아웃 → 뒤로 / 약관 · 처리방침 → [뒤로] → 탈퇴 1/3 → 2/3 → 3/3 → [처음 화면으로] → 뒤로  (`log-f9.txt` · `log-f9b.txt`)
- **F10 · 내비게이션 · 키보드**: `/no-such-page` [홈으로] · session-expired · maintenance · 뒤로/앞으로 · 탭 4개 마우스/키보드 이동 뒤 초점 · 시트 12종 ESC/딤/뒤로 · Tab 순서 · 축소 모션  (`log-f10.txt` · `log-k3.txt` · `log-k3b.txt` · `log-k3d.txt`)

## 요약 (판정)
- 지난 회차 미해결 15건: 해결 15 · 부분 해결 0 · 미해결 0
- 새 지적: Minor 4 (wk-58 · wk-59 · wk-60 · wk-61) — 모두 prototype-builder (wk-58 은 계약에 뒤로 규칙이 없으면 structure-builder 와 함께)
- 미해결: Critical 0 · Major 0 · Minor 4
- 판정: PASS — 미해결 Critical/Major 0 (F1~F10 두 크기 모두 완주 · 막다른 곳 0 · 반응 없는 버튼 0)

## 덧붙임 — F6 새 흐름 1a · 1f ~ 1j (2026-12-21 · 최종 검수 회차 22 · 회차 3 은 그대로)
검수가 브라우저로 전체를 다시 걷지 않았으므로 회차를 올리지 않는다. 출처를 나눠 적는다 — **확인** = 검수 쪽 근거(measure 가 routes.json 단계대로 실제로 누른 결과 · 코드 대조), **참고** = 구현 담당 조작 기록(`design/04-build/build-log.md` 라운드 31 · 코드 해시 sha256:5d73d94fa2e8…).

| 단계 | 결과 | 출처 |
|---|---|---|
| 1a 주 넘기기 [‹][›] | 칩이 「12월 1주 · 11월 30일 ~ 12월 6일」 ↔ 「지난주」 로 바뀜 · 가장 오래된 주에서 [‹] 멈춤 | 참고 + 확인(코드 `stepBtn` → `setWeek` · 끝이면 `disabled`) |
| 1f 시트 열기 · 줄 누르기 | 열림(8줄) · 줄 누르면 바로 적용 · 시트 닫힘 · 포커스 = `week-select-button` · 닫기 × 도 같은 복귀 | 참고 + 확인(코드 `pick` → `setPicker(false)` + 칩 포커스) |
| 1g 더 보기 → 1h 실패 | 실패 줄 전체 · [다시 시도] 가 목록 칸 안(mobile 실패 줄 아래 끝 784 · [다시 시도] 아래 끝 774 ≤ 800) | 확인 — 측정: design/04-build/evidence/rv-120--review--long-history--week-picker-load-error@mobile--audit.json · design/04-build/evidence/rv-120--review--long-history--week-picker-load-error@tablet--audit.json |
| [다시 시도] → 새 줄 | 스크롤 자리 유지 · 첫 새 줄 row-9 (20, 687) 목록 칸 안 · :focus = row-9 (tablet 도 같음) | 확인 — 측정: design/04-build/evidence/rv-120--review--long-history--week-picker-more@mobile--audit.json · design/04-build/evidence/rv-120--review--long-history--week-picker-more@tablet--audit.json |
| 1i 끝까지 더 보기 | 끝 표시 `week-picker-end` · 포커스 = 마지막 새 줄 | 참고 + 확인(코드 `nextOffset === null` 이면 끝 표시) |
| 1j 쉬었던 주 (gap-week) | 사실 카드 · [마지막 기록 주 보기] → 칩 「12월 1주」 · 시트 안 열림 · 카드 사라짐 | 참고 + 확인(코드 `last-record-week-button` → `setWeek(lastRecord)` · 캡처 review.gap-week 두 크기) |

- 막다른 곳 · 반응 없는 버튼: 없음. 남은 지적 없음(rv-119 · rv-120 해결 — review.json 회차 22).
