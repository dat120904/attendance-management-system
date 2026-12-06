import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { computeTotalPayableHours, countBusinessDays, getWorkingDates } from "./workflowLogic.js";

const standardSettings = {
  workSchedules: [{ workDays: [1, 2, 3, 4, 5] }],
  holidays: [{ startDate: "2026-09-02", endDate: "2026-09-02" }]
};

describe("getWorkingDates", () => {
  it("excludes weekends and configured holidays from leave/business days", () => {
    // 2026-09-01 (Tue), 2026-09-02 (Wed - holiday), 2026-09-03 (Thu), 2026-09-04 (Fri), 2026-09-05 (Sat), 2026-09-06 (Sun), 2026-09-07 (Mon)
    const dates = getWorkingDates("2026-09-01", "2026-09-07", standardSettings);
    assert.deepEqual(dates, ["2026-09-01", "2026-09-03", "2026-09-04", "2026-09-07"]);
  });

  it("respects custom workDays including Saturday", () => {
    const dates = getWorkingDates("2026-09-04", "2026-09-06", {
      workSchedules: [{ workDays: [1, 2, 3, 4, 5, 6] }],
      holidays: []
    });
    assert.deepEqual(dates, ["2026-09-04", "2026-09-05"]);
  });

  it("returns empty array when range has no working days or is reversed", () => {
    assert.deepEqual(getWorkingDates("2026-09-05", "2026-09-06", standardSettings), []);
    assert.deepEqual(getWorkingDates("2026-09-07", "2026-09-01", standardSettings), []);
  });
});

describe("countBusinessDays", () => {
  it("matches working dates count", () => {
    assert.equal(countBusinessDays("2026-09-01", "2026-09-07", standardSettings), 4);
  });
});

describe("computeTotalPayableHours", () => {
  it("does not double-count overtime already included in workedHours", () => {
    // 9h worked (includes 1h OT) + 8h paid leave = 17h payable (not 18h)
    assert.equal(computeTotalPayableHours(9, 8), 17);
  });
});
