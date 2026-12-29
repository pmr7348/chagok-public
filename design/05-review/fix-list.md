해결됨 — 라운드 50 PASS

# fix-list · 라운드 49 (최대 3라운드 — 수정 라운드 61 「오늘 화면 왼쪽 열 순서」 · 이 묶음 3/3)

라운드 초과 — 사용자 판단 필요. 이 묶음의 3라운드를 다 썼다. 아래는 사용자가 「계속」을 고를 때 고칠 것이다.

| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-176 | today.missed | Major | 붙잡은 높이를 놓는 계산에서 닫힌 옮기기 시트를 빼고 본문(.td) 아래끝을 기준으로 한다. 모두 처리했거나 본문이 화면에서 거의 사라지면 알림이 닫힐 때 놓고 본문이 보이는 자리로 부드럽게 옮긴다. 날짜를 바꿀 때도 놓는다. 확인: 1366 에서 놓친 일 2 · 4 · 6개를 위에서부터 · 아래에서부터 모두 처리, 휠을 조금 올리기, rv-174 의 같은 자리 누름 다시 보기 | prototype-builder | usability:변화제시성 · usability:예측가능성 · pyramid-3 |
| 2 | rv-177 | today.missed.save-failed-toast (tablet) | Minor | 저장 실패 뒤 바로 다음 줄 단추도 덮였는지 보고, 덮였을 때만 올린다 | prototype-builder | usability:반응성 · law:피츠의 법칙 |
| 3 | rv-175 | today.missed.save-failed-toast (mobile) | Minor | 알림이 뜬 뒤가 아니라 뜨는 동시에 올려 단추가 덮이는 짧은 순간을 없앤다 | prototype-builder | usability:반응성 · law:피츠의 법칙 |
