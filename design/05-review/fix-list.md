해결됨 — 라운드 44 PASS
해결됨 — 라운드 43 PASS
해결됨 — 라운드 42 PASS
해결됨 — 라운드 41 PASS

# fix-list · 라운드 39 (최대 3라운드 — 수정 라운드 50~51 「생동감 묶음」 첫 검수 · 이 묶음 1/3)
| 순위 | 지적 id | 화면.상태 | 심각도 | 고칠 것 | 담당 | 근거 태그 |
|---|---|---|---|---|---|---|
| 1 | rv-152 | today.missed.moved-toast | Major | #10 미루기 FLIP 사본이 고른 요일(일) 열 칸 쌓기 자리에 앉게 — 줄 접힘 · 시트 닫힘 · 스크롤이 끝난 뒤 좌표(같은 좌표계)로 도착점을 다시 재고, 도착 칸이 화면 · 토스트 밖이면 오른쪽으로만 빠지게(25.2 #10). 고친 뒤 m10 프레임 다시 남기기 | prototype-builder | usability:피드백 · prd · law:도허티 문턱 |
| 2 | rv-154 | review.default · review.week-planned | Minor | 링 카드 새싹 때문에 「예정 20개 중 20개 완료」가 두 줄로 나뉨 — 글자 칸 폭이 줄지 않는 자리로 새싹 옮기기(자리 변경이 25.2 #13 문구와 다르면 rules-builder 확인) | prototype-builder | ui-detail:G · usability:가독성 |
| 3 | rv-153 | week-plan.auto-only.plan-confirmed-toast | Minor | 이 겹침 화면 캡처를 끝 상태로 — routes.json 줄 reducedMotion: true 또는 연출 상한 뒤 캡처(블록 전부 + 마지막 블록 위 새싹) | prototype-builder | usability:정확성 · pyramid-2 · prd |

남은 open 지적(review.json 에만): rv-155(review.week-planned 새싹 두 개 · rules-builder 결정) · rv-156(goal-detail 하위 목표 줄 #5 적용 또는 규칙에 제외 명시) · rv-157(새싹 초록 ↔ 목표 초록 · llm-inferred).
