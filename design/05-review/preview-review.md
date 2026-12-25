# 시안 검수 (preview)
- 대상: src/preview/a (선택 · A 「종이 상자」 + B 칸 쌓기 혼합안) × today · week-plan · 검수일 2026-12-17 · 회차 7 (시안 해시 갱신에 따른 재확인 — design/config.json capture.settleMs 2000 추가로 해시만 바뀜, src/preview 변경 없음). B · C · D 는 미선택 · `_archive/` 보관 — 판정은 회차 4 그대로 유지
- 캡처: design/05-review/preview/a--{screen}@{크기}.png 4장 (화면마다 mobile 360×800 · tablet 820×1180 · capturedAt 2026-12-17T13:13:57Z). 같은 캡처 묶음의 B · C · D 12장(`{안} (미선택 · 보관)--…`)은 판정 대상 아님
- 시안 해시: sha256:cd7a57ec3be7ce3a1a61ba375eab2f509caf0cb8b367005c5e572e80637b9298

## 지적
| id | 안.화면 | 심각도 | 근거 태그 | 지적 (관찰) | 제안 | 담당 | 상태 |
|---|---|---|---|---|---|---|---|
| pv-01 | A·B·C·D.today | Major | ui-detail:I · usability:정확성 | (회차 2) 네 안 모두 오늘 「2 / 5개 완료」와 이번 주 수요일 「2/5」가 같다. 스트레칭 10분이 22:00 으로 배치돼 오늘 집계와 요일 집계가 같은 5개를 센다 — 숫자 모순은 풀렸다 (단, 「시간 미정」을 없애서 맞춘 것 — pv-30) | — | rules-builder | resolved |
| pv-02 | A·B·C·D.week-plan | Major | ui-detail:I · usability:정확성 | (회차 2) 트레이 「영어 쉐도잉 15분 · 주 5회 중 3회 배치」 = 격자 쉐도잉 블록 화 · 수 · 목 3개, 「독서 30쪽 · 주 4회 중 3회 배치」 = 격자 독서 30쪽 월 · 화 · 수 3개, 「근력 운동 15분 · 주 1회 중 0회」 = 격자 0개. 네 안 모두 맞는다 | — | rules-builder | resolved |
| pv-03 | A·B·C·D.today | Minor | ui-detail:I | (회차 2) 목표별 3/5 · 3/7 · 1/5 의 분모가 격자 블록 수(영어 5 · 러닝 7 · 독서 5)와 맞고, 분모 합 17 = 배치 17칸 · 분자 합 7 = 완료 7칸이다. 「이번 주 · 배치한 칸 기준」 라벨로 기준도 보인다 | — | rules-builder | resolved |
| pv-04 | A·B·C·D.week-plan@mobile | Minor | ui-detail:G | (회차 2) 네 안 모두 범례가 2+2 두 줄로 나뉘어 혼자 넘어가는 항목이 없다 | — | rules-builder | resolved |
| pv-05 | A.today@tablet | Major | ui-detail:M · ui-detail:C | (회차 2) 두 열 아래 끝이 맞고 화면 아래가 비지 않는다. 머리도 화분 + 제목 · 달성률 카드 두 칸으로 찬다. 다만 빈 공간이 카드 안으로 옮겨 갔다 — pv-27 | — | rules-builder | resolved |
| pv-06 | B.today@tablet | Major | ui-detail:M · ui-detail:C | (회차 4) 왼쪽 열 머리(40% · 2 / 5개 완료 · 진행 칸) 아래에 「다음 할 일 · 영어 쉐도잉 15분 · 19:00 · 영어 회화」 카드가 들어가고, 목표별 달성률은 오른쪽 오늘 할 일 아래에 남았다. 왼쪽(머리 → 다음 할 일 → 이번 주 쌓기 → 배치 17칸 · 완료 7칸 · 놓침 1칸)과 오른쪽(오늘 할 일 → 목표별 달성률)이 둘 다 화면 높이의 7할쯤에서 거의 같은 줄로 끝난다. 아래 3할은 비지만 두 열이 함께 끝나 화면 끝에서 자연스럽게 멈춘다 — 회차 3 기준(남는 높이를 늘려 채우지 않는다)에 맞다. mobile 에도 같은 카드가 머리 아래에 있어 두 크기 순서가 같다 | — | rules-builder | resolved |
| pv-07 | C.today@tablet | Major | ui-detail:M | (회차 2) 머리 띠 가운데에 진행 막대 · 「다음」이 들어가 가운데 빈칸이 없고, 왼쪽 오늘 할 일 · 오른쪽 목표별 + 이번 주의 아래 끝이 맞는다 | — | rules-builder | resolved |
| pv-08 | D.today@tablet | Major | ui-detail:M | (회차 2) 머리 카드에 「다음 할 일」 상자가 들어가고, 왼쪽 목록 · 오른쪽 목표별 + 이번 주의 아래 끝이 맞는다 | — | rules-builder | resolved |
| pv-09 | B.week-plan@tablet | Major | ui-detail:M | (회차 2) 「이번 주 요약」 카드가 격자 아래 끝까지 늘어 트레이 열 아래가 비지 않는다 (카드 안 빈 간격은 pv-32) | — | rules-builder | resolved |
| pv-10 | A·D.week-plan@tablet | Minor | ui-detail:M | (회차 2) A · D 요약 카드도 격자 아래 끝까지 찬다 (카드 안 빈 간격은 pv-32) | — | rules-builder | resolved |
| pv-11 | A·B.week-plan@tablet | Minor | ui-detail:G | (회차 2) 아이콘 칩이 제목 위로 올라가 트레이 세 카드 제목이 모두 한 줄이다 | — | rules-builder | resolved |
| pv-12 | A.week-plan@tablet | Major | ui-detail:G · ui-detail:B | (회차 2) 화요일 19:00 「영어 / 쉐도잉 / 완료」 블록에서 아이콘 원이 상태 글자 줄 오른쪽에 따로 놓여 제목과 겹치지 않는다. 러닝 블록도 「완료」와 아이콘이 떨어져 있다 | — | rules-builder | resolved |
| pv-13 | A.today@mobile | Major | usability:단축성 · law:피츠의 법칙 · ui-detail:A | (회차 2) 화분이 제목 오른쪽으로 올라가고 「이번 주」가 오늘 할 일 아래로 내려가, 첫 화면(하단 탭 제외)에 체크 행 네 개 이상이 보인다 | — | rules-builder | resolved |
| pv-14 | B.today@mobile | Minor | usability:단축성 | (회차 2) 쌓기가 오늘 할 일 아래로 내려가 첫 화면에 체크 행 다섯 개가 보인다 | — | rules-builder | resolved |
| pv-15 | A.week-plan | Minor | usability:일반화 가능성 · ref:focustown | (회차 2) 「놓기」가 짙은 갈색 채움 + 흰 글자로 바뀌어 크림 · 갈색 팔레트 안에 든다 | — | rules-builder | resolved |
| pv-16 | A.today · A.week-plan | Minor | llm-inferred | (회차 2) 3D 는 today 머리 화분 한 곳뿐이고 week-plan 머리는 2D 원형 배지다. 광택 체크 배지는 없어졌다. 화분 가장자리에 흰 테두리 · 잡티 없음 | — | rules-builder | resolved |
| pv-17 | B.week-plan@tablet | Minor | usability:일반화 가능성 · ui-detail:H | (회차 2) tablet 완료 블록에도 「완료」가 붙어 mobile 과 같다 | — | rules-builder | resolved |
| pv-18 | B.week-plan@tablet | Minor | ui-detail:I | (회차 2) 요약 점이 주황 채움 7 + 경고 테두리 1 + 회색 9 로 숫자 「17 · 7 · 1」과 맞는다 | — | rules-builder | resolved |
| pv-19 | B.today | Minor | ui-detail:I · ui-detail:B | (회차 3) B 의 「40%」가 mobile · tablet 모두 숫자와 % 가 붙어 한 덩어리로 읽힌다 (A 와 같은 모양). D 도 붙었다. C 는 아직 벌어져 있다 — pv-40 | — | rules-builder | resolved |
| pv-20 | C.week-plan@mobile | Major | usability:행동유도성 · usability:일반화 가능성 | (회차 2) 트레이 제목 아래에 「3개」가 붙고 세 번째 카드 끝이 화면 오른쪽에 보인다 | — | rules-builder | resolved |
| pv-21 | C.today | Minor | ui-detail:B | (회차 2) 진행 막대와 「다음」 줄 사이가 벌어져 따로 읽힌다 | — | rules-builder | resolved |
| pv-22 | C.week-plan | Minor | law:유사의 법칙 | (회차 2) 모든 블록에 목표 이름(러닝 30분 · 영어 단어 · 독서 30쪽 …)이 붙어 그림에만 기대지 않는다 | — | rules-builder | resolved |
| pv-23 | C.today · C.week-plan | Minor | llm-inferred | (회차 2) 로고가 회색 타일 위 화분으로, week-plan 머리 오브젝트가 연필 얹은 노트로 바뀌었다. 탭 아이콘은 여전히 선 아이콘이지만 타일 안에 들어가 로고와 한 모양으로 묶인다 | — | rules-builder | resolved |
| pv-24 | D.today@tablet | Minor | ui-detail:G · ui-detail:D | (회차 2) 스탬프 5개가 카드 폭에 고르게 한 줄로 놓인다 | — | rules-builder | resolved |
| pv-25 | D.today · D.week-plan | Minor | ref:keepluv · llm-inferred | (회차 2) 카드 · 체크 칸 · 요일 칸 · 블록 테두리에 어긋남이 적용됐고, 스탬프가 이중 원 도장 모양이 됐다. 손그림이 UI 틀까지 온다. 단 어긋남의 품질이 새 문제다 — pv-29 | — | rules-builder | resolved |
| pv-26 | A·C·D.week-plan@tablet | Minor | ui-detail:D | (회차 2) A · D 「오늘」 버튼 · C 노트 타일의 오른쪽 끝이 격자 카드 오른쪽 끝과 맞는다 | — | rules-builder | resolved |
| pv-27 | A.today@tablet | Major | ui-detail:M · ui-detail:B | (회차 3) 「이번 주」 카드가 내용 높이로 줄고, 수요일 강조 면이 요일 · 링 · 점 높이만큼만 남아 링과 한 덩어리가 됐다. 카드 아래에 「이번 주 완료 7 / 배치 17칸 · 놓침 1칸」 줄이 붙어 카드 안 빈 공간이 없다. 남은 목록 행 간격은 pv-38 (Minor) | — | rules-builder | resolved |
| pv-28 | B.today@tablet | Major | ui-detail:M · usability:일반화 가능성 | (회차 3) 쌓기 칸이 mobile 과 같은 작은 정사각형 칸으로 돌아와 「칸이 쌓인다」 모티프가 두 크기에서 같다. 막대그래프처럼 보이지 않는다. 다만 남는 높이를 채우지 않아 열 끝이 다시 어긋났다 — pv-06 재발 | — | rules-builder | resolved |
| pv-29 | D.today · D.week-plan (mobile · tablet) | Major | prd · ref:keepluv | (회차 3) 변위 필터가 걷히고 미리 그린 SVG 경로 테두리로 바뀌었다. 머리 카드 네 모서리 · 목록 카드 · 목표별 카드 · 요일 칸 · 체크 칸 · 트레이 아이콘 칸 · 격자 블록을 3~4배로 키워 보면 선이 한 굵기로 매끈하게 이어지고, 계단 · 끊김 · 면이 선 밖으로 나온 조각 · 모서리 점 부스러기가 없다. 어긋남은 변마다 낮게 한두 번 휘는 정도이고, 수요일 노랑 · 완료 블록 면도 선 안쪽에서 멈춘다. 원래 크기에서도 지글거림이 없다 | — | rules-builder | resolved |
| pv-30 | A·B·C·D.today · week-plan | Major | prd · usability:이해가능성 | (회차 3) 16장 모두 「스트레칭 10분 · 러닝 습관」이 「시간 미정」으로 돌아왔다. today 목록은 시간순 끝에 「시간 미정」 행으로, week-plan 은 tablet 격자 · mobile 하루 열 맨 위 「시간 미정」 줄(07:00 위 굵은 선으로 구분)에 놓인다. 집계가 한 기준(시간 미정도 그날 배치로 센다)으로 맞는다 — 오늘 2 / 5개 완료 = 수요일 2/5 = 수요일 열 블록 5개(시간 미정 1 + 07:00 · 12:00 · 19:00 · 21:00) 중 완료 2, 러닝 습관 분모 7 에 스트레칭이 들어가 목표별 분모 5 + 7 + 5 = 17 = 요일 합 3+3+5+2+2+2+0 = 배치 17칸, 분자 3+3+1 = 완료 7칸. 네 안 같은 숫자 | — | rules-builder | resolved |
| pv-31 | C.week-plan@tablet | Major | ui-detail:G · ui-detail:I | (회차 3) 요약 카드가 배치 17칸 · 완료 7칸 · 놓침 1칸 세 줄로 나뉘어 라벨과 숫자가 한 줄에 있고, 막대 위에 「완료 41%」 라벨이 붙었다 (7/17 과 맞음) | — | rules-builder | resolved |
| pv-32 | A·B·C·D.week-plan@tablet | Minor | ui-detail:M · ui-detail:B | (회차 3) 네 안 모두 요약 카드가 내용 높이로 줄어 카드 안 요소가 위로 모였다. C 는 카드 끝이 격자 끝과 거의 맞고, A · B · D 는 트레이 열이 격자보다 조금 먼저 끝나지만 격자가 화면 주인공이라 어색하지 않다 | — | rules-builder | resolved |
| pv-33 | C·D.today@tablet | Minor | ui-detail:M | (회차 3) C 요일 막대가 짧아져 요일 칸이 숫자 · 막대 · 분수만큼만 서고, D 요일 칸도 날짜 아래 점 영역이 가장 많은 수요일(5개) 높이에 맞춰 줄었다 | — | rules-builder | resolved |
| pv-34 | C.week-plan | Minor | ui-detail:I · usability:이해가능성 | (회차 3) 범례가 「배치함 = 하늘 칸」으로 바뀌어 격자 연하늘 블록과 맞는다 (mobile · tablet) | — | rules-builder | resolved |
| pv-35 | D.today@mobile | Minor | ui-detail:D | (회차 3) 수요일 칸의 날짜 「16」 · 「2/5」가 다른 요일과 같은 줄에 놓인다 | — | rules-builder | resolved |
| pv-36 | A.today | Minor | usability:일반화 가능성 · prd | (회차 3) mobile 에도 「이번 주 완료 7 / 배치 17칸 · 놓침 1칸」 줄이 생겼고, 두 크기 모두 오늘 할 일 → 이번 주 → 목표별 순서다 (tablet 은 왼쪽 오늘 할 일 · 오른쪽 이번 주 → 목표별) | — | rules-builder | resolved |
| pv-37 | B.week-plan@tablet | Minor | ui-detail:C | (회차 3) 머리 줄 「오늘」 버튼 · 격자 오른쪽 끝과 화면 오른쪽 가장자리 사이가 레일 옆 왼쪽 여백과 비슷해졌다 | — | rules-builder | resolved |
| pv-38 | A.today@tablet | Minor | ui-detail:B · usability:일반화 가능성 | (회차 4) 왼쪽 「오늘 할 일」 행이 촘촘해져 체크 원 · 제목 · 목표 칩 · 시간 위아래 여백이 mobile 목록과 비슷한 비율이 됐다 (화면 폭 대비 행 높이가 두 크기에서 거의 같다). 행이 줄어든 만큼 두 열 끝 차이는 커졌다 — pv-41 | — | rules-builder | resolved |
| pv-39 | C·D.today (mobile · tablet) | Minor | prd · ui-detail:I · ui-detail:M | (회차 4) C · D 모두 「이번 주」 요일 칸 아래에 「배치 17칸 · 완료 7칸 · 놓침 1칸」 요약 상자가 생겼다 (놓침은 빨강 숫자). D 는 화요일 칸 점 위에 빨강 점선 네모가 놓여 빈 점(아직)과 모양 · 색이 다르고, 요약 상자 「놓침」 라벨 앞에 같은 점선 네모가 붙어 범례 구실을 한다 — week-plan 범례 「놓침 = 점선 테두리」 · 화요일 독서 30쪽 점선 블록과 같은 표시다. C 요약 상자는 tablet 오른쪽 열 끝을 왼쪽 목록보다 조금 아래로 내려 아래 빈 곳도 줄였다 | — | rules-builder | resolved |
| pv-40 | C.today | Minor | ui-detail:I · ui-detail:B | (회차 4) 「40%」의 숫자와 % 가 붙어 B · D 와 같은 간격으로 한 덩어리로 읽힌다 (mobile · tablet 같음) | — | rules-builder | resolved |
| pv-41 | A.today@tablet | Minor | ui-detail:M · ui-detail:C | (회차 5) 목표별 달성률이 tablet 에서 가로 3칸(링 안 60% · 43% · 20% → 목표 이름 → 이번 주 3/5 · 3/7 · 1/5)으로 접혀, 오른쪽 열(이번 주 → 목표별) 끝이 화면 높이의 3분의 2쯤으로 올라와 왼쪽 오늘 할 일 카드 끝(6할 남짓)과 거의 같은 줄에서 멈춘다. 목표별 카드 옆 빈 칸이 없어졌고, 아래 3분의 1은 두 열이 함께 비어 회차 4 B(pv-06) 기준대로 자연스럽게 끝난다. 정보는 mobile 과 같고(링 · 이름 · 분수 · %) 순서도 같다 | — | rules-builder | resolved |
| pv-42 | B.today | Minor | ui-detail:H | 새 「다음 할 일」 카드에 체크 칸(파란 둥근 네모)이 있어, 같은 「영어 쉐도잉 15분」의 체크 칸이 한 화면에 둘이 된다 — mobile 에서는 카드의 체크 칸과 목록 세 번째 행 체크 칸이 첫 화면 안에 위아래로 같이 보인다. 다른 세 안의 「다음」(A 칩 · C 다음 줄 · D 다음 할 일 상자)은 정보로만 보이고 누르는 칸이 없다. 단축 행동(usability:단축성)으로 볼 수도 있어 확신이 낮아 Minor | 카드를 정보로만 두려면 체크 칸을 빼고 쌓기 칸 모양의 작은 색 네모(영어 회화 파랑 테두리)로 바꾼다. 누르는 바로가기로 두려면 목록 행과 체크가 같이 바뀐다는 것이 P4 에서 지켜지도록 build 메모로 넘긴다 | rules-builder | open |
| pv-43 | A.today · A.week-plan (로고 · mobile · tablet) | Minor | llm-inferred | (회차 6) 로고가 둥근 상자 안 칸 2+1(왼쪽 위아래 2칸 · 오른쪽 아래 1칸) + 오른쪽 칸 위 연두 새싹으로 바뀌었다. 실제 크기(mobile 머리 · tablet 레일의 작은 타일)에서도 노랑 칸 세 개와 새싹이 따로 읽히고, 칸 안쪽 노랑 면이 테두리보다 넓어 갈색 덩이로 뭉치지 않는다. 오른쪽 칸 위에 새싹이 올라 「쌓여서 자란다」로 읽히고 줄어드는 막대로 보이지 않는다. 5배로 키워 보면 선이 고르고 잡티 · 번짐이 없다. 새싹은 연두 계열로 today 머리 3D 화분 잎과 한 가족이다 (화분 잎보다 조금 짙지만 청록과는 확실히 갈린다) | — | rules-builder | resolved |
| pv-44 | A.today (mobile · tablet) · A.week-plan (요일 머리) | Minor | law:유사의 법칙 · usability:이해가능성 | (회차 6) today 「이번 주」의 화요일 놓친 칸이 빨강 점선 테두리 칸이 되어 옆 주황 실선 배치 칸과 색 + 모양 둘로 갈린다 (원래 크기에서도 점선이 보인다). week-plan 요일 머리의 작은 칸은 빨강 빗금 칸으로 실선 빈 칸 · 채움 칸과 모양이 다르다. 범례 「놓침 = 점선 테두리」 · tablet 격자 「독서 30쪽 · 놓침」 점선 블록과도 이어진다. 놓친 칸의 원래 목표색(보라)은 칸에 남지 않지만 제안의 「더 좋으면」 항목이라 막지 않는다. 작은 칸 빗금과 범례 점선의 표기 차이는 새 지적 pv-45 | — | rules-builder | resolved |
| pv-45 | A.week-plan (요일 머리 · mobile · tablet) | Minor | law:유사의 법칙 · usability:일관성 · llm-inferred | 같은 화요일 놓침이 today(큰 칸)에서는 점선 테두리, week-plan 요일 머리(작은 칸)에서는 빗금 칸으로 그려진다. week-plan 범례는 「놓침 = 점선 테두리」 견본 하나뿐이라 빗금 칸을 설명하지 않는다. tablet 은 격자에 점선 「독서 30쪽 · 놓침」 블록이 있어 빨강으로 이어지지만, mobile 은 수요일 하루 열만 보여 화면 안에 점선 요소가 하나도 없다 — 범례 견본(점선)과 실제 놓침 표시(빗금)가 서로 짝이 없다. 또 원래 크기의 작은 빗금 칸은 빨강 면이 대부분이라 둥근 「금지」 표시처럼도 보이고, 10배로 키우면 오른쪽 아래 모서리에 잘린 빗금 끝이 흰 점 하나로 떨어져 있다 (원래 크기에서는 거의 안 보임). 색(빨강)과 숫자는 맞아 과업에는 영향 없음 | 범례 견본에 작은 칸 표기를 함께 보이게 한다(예: 「놓침 = 점선 · 작은 칸은 빗금」 또는 견본 두 개). 아니면 작은 칸도 점선(한 변에 끊김 하나 정도의 굵은 점선)으로 맞춰 표기를 하나로 한다. 빗금을 유지하면 사선을 한 줄로 줄이거나 모서리에서 잘린 조각이 남지 않게 칸 안쪽에서 끝낸다 | rules-builder | open |
| pv-46 | A.week-plan@mobile | Minor | ui-detail:C · usability:일관성 | 범례 두 번째 줄(놓침 = 점선 테두리 · 색 = 목표)이 하단 탭 바 윗선에 바로 붙어, 놓침 견본의 아래 점선이 탭 바 가장자리에 닿는다. today mobile 은 마지막 카드와 탭 바 사이에 여백이 있어 두 화면의 끝 여백이 다르다. 글자는 다 보여 과업에는 영향 없음 | 페이지 아래 여백을 탭 바 높이 + today 와 같은 간격으로 맞춰 범례가 탭 바 위에 떨어져 끝나게 한다 | rules-builder | open |

## 안별 관찰 (회차 7 · 시안 해시 갱신 재확인)
- 시안 해시: 캡처 index.json previewHash = 현재 `code-hash --preview` 결과 (sha256:cd7a57ec…7b9298) — 같음. 회차 6 해시(sha256:1a062b75…25fbbb9e)에서 바뀐 것은 코디네이터 확인대로 design/config.json 의 capture.settleMs 뿐이다.
- A 새 캡처 4장(today · week-plan × mobile · tablet)을 모두 열어 봤다. 위→아래 구성 · 주 행동 · 숫자 · 범례 · 로고 · 놓침 표시가 회차 6 관찰과 같다.
- 회차 6 캡처(커밋 30d6548 의 `a (선택)--{screen}@{크기}.png`)와 새 캡처 `a--{screen}@{크기}.png` 를 화소 단위로 비교했다: 4장 모두 크기 같음(720×3134 · 1640×2360 · 720×3852 · 1640×2824) · 다른 화소 0. 바뀐 것은 파일 이름(`a (선택)--` → `a--`)뿐이다.
- 따라서 회차 6 판정을 그대로 유지한다. pv-45(week-plan 요일 머리 화요일 빗금 칸 ↔ 범례 「놓침 = 점선 테두리」 짝 없음)와 pv-46(mobile week-plan 범례 둘째 줄이 하단 탭 바 윗선에 붙음)은 새 캡처에서도 그대로 보여 open 유지. pv-42(B · 미선택 보관)도 open 그대로이고 진행에 영향 없다.
- 회차 1~6 해결 항목 재발 없음. 금지 요소(그라데이션 면 · 잘린 색 띠 · 글로우 · 반짝이 · OS 이모지) 4장 모두 없음.
- **B · C · D**: 미선택 · 보관 — 이번에 다시 판정하지 않음 (회차 4 판정 유지).
- 고정 점검: `design/rules/audit-checks.project.md` 가 있으나 항목(fc-01 ~ fc-12)이 모두 `final` 모드다 — preview 항목 없음, 건너뜀.
- 수치는 적지 않는다 (preview 는 measure 대상 아님).

## 요약
- Critical 0 · Major 15 · Minor 31 (미해결 Critical 0 · Major 0)
- 안별 미해결: A Minor 2 (pv-45 · pv-46) / B Minor 1 (pv-42 · 미선택 보관) / C 0 / D 0
- 판정: PASS — 미해결 Critical/Major 0
