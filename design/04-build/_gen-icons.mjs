// 글리프 SVG 생성기 (viewBox 24 · 선 1.75 · 주색 선 + 옅은 면 --tint) — design-rules 13.3
import { writeFileSync } from "node:fs";
const S = 'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"';
const T = 'var(--tint,var(--seed-color-palette-yellow-300))';
const tint = (d) => `<path d="${d}" fill="${T}" stroke="none"/>`;
const line = (d) => `<path d="${d}" fill="none" ${S}/>`;
const both = (d) => `<path d="${d}" fill="${T}" ${S}/>`;
const dot = (cx, cy, r = 1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor" stroke="none"/>`;
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" width="24" height="24">${body}</svg>\n`;
const icons = {
  eng: both("M6 9H14A3 3 0 0 1 17 12V17A3 3 0 0 1 14 20H11.5L8.5 22V20H6A3 3 0 0 1 3 17V12A3 3 0 0 1 6 9Z") + line("M7 9V6A3 3 0 0 1 10 3H18A3 3 0 0 1 21 6V10A3 3 0 0 1 18 13H17") + dot(6.75, 14.5) + dot(10, 14.5) + dot(13.25, 14.5),
  run: tint("M4 9.5Q4 7.5 5.8 7.5H8L9 10Q9.8 11.9 12 12.6L17 14C19 14.6 20.5 15.8 20.5 17.5H4Z") + line("M4 17.5V9.5Q4 7.5 5.8 7.5H8.2L9 9.8Q9.8 11.8 12 12.5L17 14C19 14.6 20.5 15.8 20.5 17.5Z") + line("M3.5 20.2H20.5") + line("M11.4 9.2L13.2 11M14.3 10.2L16 11.8"),
  read: tint("M12 7C10 5.3 7.2 4.8 4.6 5.2V17.3C7.2 16.9 10 17.4 12 19Z") + tint("M12 7C14 5.3 16.8 4.8 19.4 5.2V17.3C16.8 16.9 14 17.4 12 19Z") + line("M12 7V19") + line("M12 7C10 5.3 7.2 4.8 4.6 5.2V17.3C7.2 16.9 10 17.4 12 19") + line("M12 7C14 5.3 16.8 4.8 19.4 5.2V17.3C16.8 16.9 14 17.4 12 19") + line("M7 9.6H9.5M7 13H9.5"),
  stretch: both("M8 16.5H20A1.25 1.25 0 0 1 21.25 17.75A1.25 1.25 0 0 1 20 19H8Z") + `<circle cx="8" cy="12.5" r="6.5" fill="none" ${S}/>` + `<circle cx="8" cy="12.5" r="2.25" fill="none" ${S}/>`,
  cert: tint("M4 5.5A3 3 0 0 1 7 2.5H17A3 3 0 0 1 20 5.5V11H4Z") + `<rect x="4" y="2.5" width="16" height="19" rx="3" fill="none" ${S}/>` + line("M8 6.5H16M8 9.5H13") + `<circle cx="12" cy="14.8" r="2.8" fill="${T}" ${S}/>` + line("M10.6 17.4L10 20M13.4 17.4L14 20"),
  write: both("M14.5 3.5L20.5 9.5L13.5 16.5L7.5 10.5Z") + line("M7.5 10.5L4 20L13.5 16.5") + line("M5.6 18.4L9 15") + dot(10.2, 13.8, 1) + line("M13 21.5H21"),
  morning: tint("M7 19a5 5 0 0 1 10 0Z") + line("M3 19H21") + line("M7 19a5 5 0 0 1 10 0") + line("M12 11.5V9M6.7 13.7L4.9 11.9M17.3 13.7L19.1 11.9"),
  ledger: `<rect x="4" y="2.5" width="16" height="19" rx="3" fill="none" ${S}/>` + line("M8 2.5V21.5") + `<circle cx="14" cy="8.5" r="3.5" fill="${T}" ${S}/>` + line("M11.5 15.2H17M11.5 18.7H15"),
  target: `<circle cx="12" cy="12" r="9" fill="none" ${S}/>` + `<circle cx="12" cy="12" r="5" fill="${T}" ${S}/>` + dot(12, 12, 1.4),
  goal: both("M6 4.5H19L15.5 9L19 13.5H6Z") + line("M6 3V21"),
  today: tint("M3 9.5H21V18.5A3 3 0 0 1 18 21.5H6A3 3 0 0 1 3 18.5Z") + `<rect x="3" y="4.5" width="18" height="17" rx="3" fill="none" ${S}/>` + line("M3 9.5H21M8 2.5V6.5M16 2.5V6.5M8.7 15.4L11 17.6L15.4 13.2"),
  week: tint("M15 4H18A3 3 0 0 1 21 7V12H15Z") + `<rect x="3" y="4" width="18" height="16" rx="3" fill="none" ${S}/>` + line("M9 4V20M15 4V20M3 12H21"),
  review: tint("M10.5 20V6.5A1.5 1.5 0 0 1 13.5 6.5V20Z") + line("M3 20H21") + line("M3.75 20V14.5A1.5 1.5 0 0 1 6.75 14.5V20") + line("M10.5 20V6.5A1.5 1.5 0 0 1 13.5 6.5V20") + line("M17.25 20V11A1.5 1.5 0 0 1 20.25 11V20"),
  account: both("M4 21C4 17.5 7.5 14.8 12 14.8S20 17.5 20 21Z") + `<circle cx="12" cy="7.2" r="4" fill="none" ${S}/>`,
  clock: `<circle cx="12" cy="12" r="9" fill="${T}" ${S}/>` + line("M12 7V12L15.2 14"),
  warn: `<circle cx="12" cy="12" r="9" fill="${T}" ${S}/>` + line("M12 7.5V13") + dot(12, 16.4, 1),
  lock: both("M5 13A3 3 0 0 1 8 10H16A3 3 0 0 1 19 13V18A3 3 0 0 1 16 21H8A3 3 0 0 1 5 18Z") + line("M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10") + dot(12, 15.5, 1.2),
  prev: line("M14.5 6L8.5 12L14.5 18"),
  next: line("M9.5 6L15.5 12L9.5 18"),
  plus: line("M12 5.5V18.5M5.5 12H18.5"),
  close: line("M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"),
};
for (const [name, body] of Object.entries(icons)) writeFileSync(new URL(`../../src/assets/icon/${name}.svg`, import.meta.url), svg(body));
console.log(Object.keys(icons).length);
