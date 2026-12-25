# 큰 그림 3D — B 정제된 새틴 3D (Codex 이미지 생성, 2026-12-17)

- 도구: codex exec --enable image_generation --skip-git-repo-check -s workspace-write (stdin < /dev/null)
- 후처리: 가장자리부터 흰 배경 제거(임계 22) · 알파 1px 깎기 + 1px 흐림 · 여백 14% · 480×480 투명 PNG. 원본 _raw/, 확인 _check-sheet.png
- 사용자 결정: 비교표 design/assets/_style-test-2026-12-17/compare-sheet.png 에서 B 선택 (2026-12-17)

```
Generate 11 separate images with the image generation tool and save each as a PNG file in the current working directory with the exact file name given. Do not write code or any other file.

Shared style for EVERY image (keep them consistent as one set): refined high-end 3D icon render for a premium productivity app used by adults aged 25-45; it must NOT look childish, toy-like, cartoonish or like clay/plasticine. Smooth satin-finish surfaces with subtle specular, precise geometry with tight small-radius bevels, realistic proportions, a few well-crafted parts with fine detail (seams, engraved lines, small hardware), soft studio lighting from upper left with gentle ambient occlusion, a very soft short contact shadow directly under the object only. Palette: warm ivory #F7F1E6, espresso brown #3B1E0E, mustard yellow #E8B930 as accent, one supporting muted tone allowed per object (sage green #8FA889 or slate #5B6470). Square 1024x1024, plain solid pure white background (#FFFFFF) filling the whole canvas, single object centered with about 14% padding, 3/4 view slightly from above. NO text, NO letters, NO numbers, NO faces, NO glow, NO sparkles, NO lens flare, NO gradient background, NO outline.

1. hero-sprout.png — a young sprout with two refined leaves (sage) growing from a small ivory ceramic pot with an espresso band.
2. hero-stacked-blocks.png — three precise rectangular blocks stacked slightly offset (espresso bottom, ivory middle, mustard top), like building a week step by step.
3. hero-calendar.png — a desk calendar stand: ivory paper pages on an espresso stand with two small metal rings, a mustard tab on one page, a small check engraved on the page.
4. hero-flag.png — a slim goal flag: espresso pole on a round weighted ivory base, mustard pennant, still.
5. hero-notebook.png — a closed hardcover notebook, espresso linen cover, ivory page block visible on the side, mustard elastic band and a sage ribbon bookmark.
6. hero-medal.png — a round ivory enamel medal with an engraved simple star, thin mustard rim, short espresso ribbon.
7. hero-empty-box.png — an empty open ivory storage tray box with a thin espresso rim, viewed slightly from above, calm.
8. hero-traffic-cone.png — a compact mustard traffic cone with an ivory reflective band on a square espresso base, for a maintenance notice.
9. hero-door.png — an ivory panel door slightly ajar in an espresso frame, small brass knob.
10. hero-sun-cloud.png — a mustard sun disc partly behind a soft ivory cloud form with refined smooth edges.
11. hero-plug.png — an ivory power plug and socket slightly apart with a short slate cable, meaning disconnected.
```

## 후처리 v2 (2026-12-17, 최종 검수 rv-65 대응)
- v1 은 흰 배경과의 거리 22 로만 잘라, 이미지에 구워진 옅은 회색 그림자가 불투명한 밝은 판(스티커 가장자리)으로 남았다.
- v2: 가장자리에서 「흰색에 가깝거나 · 채도 0.035 미만이면서 밝기 150 초과(무채색 그림자)」인 영역을 배경으로 본다. 그 영역의 어두운 정도로 그림자 알파(최대 0.55 · 흐림 2px)를 만들고, 색은 진갈색(45,28,16)으로 바꾼다. 물체는 1px 깎기 + 1px 흐림. 확인: _check-sheet.png (위 어두운 바탕 · 아래 크림 바탕).

## 후처리 v3 · 플러그 재생성 (2026-12-17 라운드 17 · rv-65)
- hero-empty-box · hero-sprout · hero-door · hero-sun-cloud: 후처리 v7/v8 — 물체 경계 24px 띠 안의 무채색(|R−B|≤9 · 채도<0.1 · 밝기>120, 구름은 밝기<228) 픽셀을 바탕/그림자로 다시 분류해 밝은 거친 띠 제거. 나머지 6장은 v2 그대로.
- hero-plug: Codex 로 다시 생성(공통 스타일 + 「전선 끝 둥근 마개 · 바닥 그림자 없음」). 옛 원본은 _raw/hero-plug-v1.png. 자르기는 순백 기준 + 작은 홈 메움(닫기 13px).
- 확인: _check-sheet.png (어두운 바탕 · 크림 바탕).
- 라운드 18 (rv-76): hero-door 위 끝 작은 홈 — 물체 위 20% 에만 닫기 11px · hero-sprout 화분 입구 끊김 — 무채색 재분류를 아래 45% 로 제한. 나머지 9장 그대로.
- 라운드 19 (rv-76 잔여): hero-door 위 끝 계단 — 원본 좌표 기준 다각형 두 개로 문짝 위 사선 아래는 물체, 위(틀 안 빈 곳)는 바탕으로 고정.
