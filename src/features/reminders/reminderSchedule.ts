import type { RepeatRule } from "../mypage/mypage.types";

interface KstDateTimeParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
}

export interface ReminderDateTimeFields {
  date: string;
  time: string;
}

function getKstParts(value: string | Date): KstDateTimeParts | null {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const values = new Map(parts.map((part) => [part.type, Number(part.value)]));
  const year = values.get("year");
  const month = values.get("month");
  const day = values.get("day");
  const hour = values.get("hour");
  const minute = values.get("minute");

  if (
    year === undefined ||
    month === undefined ||
    day === undefined ||
    hour === undefined ||
    minute === undefined
  ) {
    return null;
  }
  return { year, month, day, hour, minute };
}

export function getReminderDateTimeFields(iso: string): ReminderDateTimeFields | null {
  const parts = getKstParts(iso);
  if (!parts) return null;

  return {
    date: `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`,
    time: `${String(parts.hour).padStart(2, "0")}:${String(parts.minute).padStart(2, "0")}`,
  };
}

export function getNextReminderSchedule(
  iso: string,
  repeatRule: RepeatRule,
  after = new Date(),
): string | null {
  if (repeatRule === "NONE") return null;
  const parts = getKstParts(iso);
  if (!parts || Number.isNaN(after.getTime())) return null;

  const localSchedule = new Date(
    Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute),
  );
  const anchorDay = parts.day;
  const isLastDayOfMonth =
    anchorDay === new Date(Date.UTC(parts.year, parts.month, 0)).getUTCDate();
  const toInstant = () => new Date(localSchedule.getTime() - 9 * 60 * 60 * 1000);
  const afterParts = getKstParts(after);
  if (!afterParts) return null;
  const endOfToday =
    Date.UTC(afterParts.year, afterParts.month - 1, afterParts.day + 1) -
    9 * 60 * 60 * 1000 -
    1;

  if (repeatRule === "DAILY" || repeatRule === "WEEKLY") {
    const intervalDays = repeatRule === "DAILY" ? 1 : 7;
    const intervalMs = intervalDays * 24 * 60 * 60 * 1000;
    localSchedule.setUTCDate(localSchedule.getUTCDate() + intervalDays);
    const elapsed = endOfToday - toInstant().getTime();
    if (elapsed >= 0) {
      const intervals = Math.floor(elapsed / intervalMs) + 1;
      localSchedule.setUTCDate(localSchedule.getUTCDate() + intervals * intervalDays);
    }
  } else {
    let monthsAhead = 1;
    const setMonthlyOccurrence = () => {
      const targetMonth = new Date(Date.UTC(parts.year, parts.month - 1 + monthsAhead, 1));
      const lastDay = new Date(
        Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0),
      ).getUTCDate();
      const day = isLastDayOfMonth ? lastDay : Math.min(anchorDay, lastDay);
      localSchedule.setUTCFullYear(
        targetMonth.getUTCFullYear(),
        targetMonth.getUTCMonth(),
        day,
      );
    };

    setMonthlyOccurrence();
    while (toInstant().getTime() <= endOfToday) {
      monthsAhead += 1;
      setMonthlyOccurrence();
    }
  }

  return toInstant().toISOString();
}
