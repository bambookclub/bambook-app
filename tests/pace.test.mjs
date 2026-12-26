import assert from "node:assert/strict";
import { daysLeft, logDay, steps, theDay } from "../lib/pace.ts";

const m = (day, pos, book_id = "a", unit = "page") => ({ book_id, day, pos, total: 100, unit });
// The first mark is the starting point; going back counts as nothing.
assert.deepEqual(steps([m("2026-12-02", 30), m("2026-12-01", 10), m("2026-12-03", 25)]).map((s) => s.read), [0, 20, 0]);
assert.deepEqual(steps([m("2026-12-01", 10), m("2026-12-02", 50, "b"), m("2026-12-03", 15)]).map((s) => s.read), [0, 0, 5]);
assert.equal(daysLeft([m("2026-12-01", 10), m("2026-12-02", 30)]), 4);
assert.equal(daysLeft([m("2026-12-01", 10)]), 0);
// Percent with two decimals: no floating tail.
assert.deepEqual(steps([{ ...m("2026-12-01", 24.65), unit: "percent", total: 100 }, { ...m("2026-12-02", 31.4), unit: "percent", total: 100 }]).map((s) => s.read), [0, 6.75]);
// Begun that day: the first mark counts from zero.
assert.deepEqual(steps([{ ...m("2026-12-01", 20), fresh: true }]).map((s) => s.read), [20]);
assert.equal(daysLeft([{ ...m("2026-12-01", 20), fresh: true }]), 4);
const now = Date.parse("2026-12-26T23:30:00Z");
assert.equal(theDay("2026-12-27", now), "2026-12-27");
assert.equal(theDay("2030-01-01", now), "2026-12-26");
assert.equal(theDay("", now), "2026-12-26");
// A mark may be for a past day, never a coming one.
assert.equal(logDay("2026-12-25", now), "2026-12-25");
assert.equal(logDay("2027-01-05", now), "2026-12-26");
assert.equal(logDay("2020-01-01", now), "2026-12-26");
console.log("pace: ok");
