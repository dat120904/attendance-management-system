import type { HolidaySetting, WorkScheduleSetting } from "./types.js";

const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5];

export function getWorkingDates(
  startDate: string,
  endDate: string,
  settings: { workSchedules: Pick<WorkScheduleSetting, "workDays">[]; holidays: Pick<HolidaySetting, "startDate" | "endDate">[] }
): string[] {
  const start = parseUtcDate(startDate);
  const end = parseUtcDate(endDate);
  if (!start || !end || end < start) return [];

  const workDays = settings.workSchedules[0]?.workDays?.length
    ? settings.workSchedules[0].workDays
    : DEFAULT_WORK_DAYS;

  const dates: string[] = [];
  const cursor = new Date(start.getTime());
  while (cursor <= end) {
    const dayOfWeek = cursor.getUTCDay();
    const isoDate = cursor.toISOString().slice(0, 10);
    const isHoliday = settings.holidays.some((holiday) => isoDate >= holiday.startDate && isoDate <= holiday.endDate);
    if (workDays.includes(dayOfWeek) && !isHoliday) {
      dates.push(isoDate);
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return dates;
}

export function countBusinessDays(
  startDate: string,
  endDate: string,
  settings: { workSchedules: Pick<WorkScheduleSetting, "workDays">[]; holidays: Pick<HolidaySetting, "startDate" | "endDate">[] }
): number {
  return getWorkingDates(startDate, endDate, settings).length;
}

export function computeTotalPayableHours(workedHours: number, paidLeaveHours: number): number {
  return roundHours(workedHours + paidLeaveHours);
}

export function roundHours(value: number): number {
  return Math.round(value * 100) / 100;
}

function parseUtcDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}
