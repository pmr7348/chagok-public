# 그래픽 소스 (assets)

화면에 쓰는 그래픽의 **원본 보관소**다. 앱이 실제로 읽는 파일은 `public/assets/` · `src/assets/` 에 복사돼 있다.
정리 2026-12-18 — 쓰지 않는 시험본 · 중간 생성물 · 빈 폴더 · 옛 시안 폴더(variants/)를 지웠다.

## 지금 있는 것

| 폴더 | 내용 | 앱에서 쓰는 사본 |
|---|---|---|
| `2-gpt-codex/3d-graphic/` | **현재 3D 정본** — 「B 정제된 새틴 3D」 `hero-*.png` 11장 (빈 화면 · 오류 · 완료 · 머리 그래픽) | `public/assets/3d/` (파일 같음) |
| `_prompts/3d-graphic-hero-b.md` | 위 11장의 생성 지시 (다시 만들 때) | — |
| `_style-test-2026-12-17/` | 3D 스타일 결정 기록 — B안 시험 3장 · 비교표 `compare-sheet.png` · `prompt.txt` (design-rules 13절이 기준으로 가리킴) | — |
| `1-claude-2d/motion/` | 새싹 성장 3단계 SVG (생동감 묶음 2026-12-24 · 보상 연출용) — 기록 `_prompts/2d-motion-sprout.md` | 등록 뒤 `src/assets/motion/` |
| (2D 정본은 앱 안) | 로고 `src/assets/brand/` · 아이콘 `src/assets/icon/` 이 정본이다 (규칙 문서도 이 경로를 가리킴) | — |
| `_references/` | 스타일 참고 이미지와 분석 (`_references/README.md`). 화면에 그대로 쓰지 않는다 | — |

## 소스 분담 (사용자 지정 2026-12-15)

- Claude — 2D SVG (로고 · 아이콘 · 평면 그림)
- GPT/Codex — 3D 그래픽 · 실사 (Codex 불가 시 Figma AI)
- Blender — 고품질 3D 모델링 · 모션

새로 만들 때 해당 도구 폴더(`1-claude-2d/` · `2-gpt-codex/` · `3-blender/`)를 그때 만든다.

## AI 티 나는 요소 금지 (사용자 지시)

- 이상한 그라데이션 면, 카드 가장자리 색 띠가 둥근 모서리에 잘려 번지는 모양, 무의미한 광택·글로우·반짝이, 보라-파랑 그라데이션 배경, 가장자리 잡티(투명 처리 찌꺼기)를 쓰지 않는다.
- 3D 생성물은 반드시 가장자리 잡티를 지우고(알파 정리) 확인한 뒤 쓴다.
- 찰흙 · 장난감 같은 3D 금지 — 20~40대에 맞는 정교한 재질 · 비례.

## 규칙

1. **생성은 코디네이터(메인 세션)가 한다.** 하네스 에이전트에는 Codex·Figma·Blender 도구가 없다. Claude 2D(SVG)는 rules-builder · prototype-builder 도 직접 쓸 수 있다.
2. **쓰기 전에 등록한다.** 화면에 들어가는 그래픽은 rules-builder 가 `design/03-rules/custom-registry.json` 과 `visual-spec.json` 에 올린 뒤에만 쓴다.
3. **구현 시 복사.** prototype-builder 가 등록된 파일만 `public/assets/` · `src/assets/` 로 복사해 쓴다.
4. **파일 이름:** `{쓰는 자리}-{내용}[-{변형}].{ext}` 영문 kebab-case.
5. **프롬프트 기록:** 생성한 소재마다 `_prompts/` 에 도구 · 프롬프트 · 설정 · 날짜를 남긴다.
6. **시험본 · 중간 생성물은 결정 뒤 바로 지운다** (기준으로 남길 것만 남긴다).
