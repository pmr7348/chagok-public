import { test } from "node:test";
import assert from "node:assert/strict";
import { changeWeekStart, kstToday, weekDates, weekRange, type WeekRule } from "../src/dates.ts";

const MON: WeekRule = { start: "mon", swap: null };

test("한국 날짜: UTC 15:00 이후는 다음 날", () => {
  assert.equal(kstToday(Date.parse("2026-12-21T14:59:00Z")), "2026-12-21");
  assert.equal(kstToday(Date.parse("2026-12-21T15:00:00Z")), "2026-12-22");
});

test("월요일 시작 주: 12/16(수) → 12/14 ~ 12/20", () => {
  assert.deepEqual(weekRange("2026-12-16", MON), ["2026-12-14", "2026-12-20"]);
  assert.equal(weekDates("2026-12-16", MON).length, 7);
});

test("일요일 시작 주: 12/16(수) → 12/13 ~ 12/19", () => {
  assert.deepEqual(weekRange("2026-12-16", { start: "sun", swap: null }), ["2026-12-13", "2026-12-19"]);
});

test("월 → 일 로 바꾸면 다음 주부터 · 전환 주는 6일", () => {
  const r = changeWeekStart(MON, "sun", "2026-12-16");
  assert.deepEqual(r.swap, { from: "mon", at: "2026-12-21" });
  assert.deepEqual(weekRange("2026-12-16", r), ["2026-12-14", "2026-12-20"]); // 이번 주는 그대로
  assert.deepEqual(weekRange("2026-12-22", r), ["2026-12-21", "2026-12-26"]); // 전환 주 6일 (월~토)
  assert.deepEqual(weekRange("2026-12-28", r), ["2026-12-27", "2027-01-02"]); // 그 뒤로 일요일 시작
});

test("일 → 월 로 바꾸면 전환 주는 8일", () => {
  const r = changeWeekStart({ start: "sun", swap: null }, "mon", "2026-12-16");
  assert.deepEqual(r.swap, { from: "sun", at: "2026-12-20" });
  const [s, e] = weekRange("2026-12-22", r);
  assert.deepEqual([s, e], ["2026-12-20", "2026-12-27"]);
  assert.equal(weekDates("2026-12-22", r).length, 8);
});

test("적용 전에 원래 요일로 되돌리면 바꾸기 취소", () => {
  const r = changeWeekStart(changeWeekStart(MON, "sun", "2026-12-16"), "mon", "2026-12-17");
  assert.deepEqual(r, MON);
});

test("이미 적용된 뒤 되돌리면 새 전환으로 기록", () => {
  const r1 = changeWeekStart(MON, "sun", "2026-12-16");
  const r2 = changeWeekStart(r1, "mon", "2027-01-06");
  assert.deepEqual(r2.swap, { from: "sun", at: "2027-01-10" });
});

test("같은 요일로 바꾸면 그대로", () => {
  assert.equal(changeWeekStart(MON, "mon", "2026-12-16"), MON);
});
