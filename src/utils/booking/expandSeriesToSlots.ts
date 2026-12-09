import { normalizeToDay } from "../dates";

import type {
  RecurrenceRule,
  SeriesTimeSlot,
} from "../../schemas/booking/bookingSeriesSchema";

export type ExpandedSlot = {
  date: Date;
  start: string;
  end: string;
};

export function startOfMonth(date: Date): Date {
  const value = new Date(date);
  value.setDate(1);
  value.setHours(0, 0, 0, 0);
  return value;
}

export function endOfMonth(date: Date): Date {
  const value = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  value.setHours(0, 0, 0, 0);
  return value;
}

/** Calendar-week rows a month spans when weeks start on Sunday (4–6). */
export const MAX_WEEKS_PER_MONTH = 6;

/**
 * The `{ week, day }` cell a date occupies in its month's Sunday-start grid,
 * matching the shape of `RecurrenceRule.weeks`.
 */
export function weekCellOf(date: Date): { week: number; day: number } {
  const monthStart = startOfMonth(date);
  return {
    week: Math.floor((date.getDate() - 1 + monthStart.getDay()) / 7) + 1,
    day: date.getDay(),
  };
}

/**
 * The days that exist in both the picked range, never earlier than
 * `notBefore` when given. Series expansion only produces dates in it.
 */
function expansionRange(
  startDate: Date,
  endDate: Date,
  notBefore?: Date,
): { from: Date; to: Date } {
  const start = normalizeToDay(startDate);
  const floor = notBefore ? normalizeToDay(notBefore) : undefined;
  return {
    from: floor && floor > start ? floor : start,
    to: normalizeToDay(endDate),
  };
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

/**
 * Mirrors MonthlyPatternBuilder: `week` N is the Nth Sunday-start calendar
 * week touching the month, and `days` are JS weekdays (0 = Sunday).
 */
function matchingDayKeys(rules: RecurrenceRule[]): Set<string> {
  const keys = new Set<string>();

  for (const rule of rules) {
    const monthStart = startOfMonth(rule.month);
    const gridStart = new Date(monthStart);
    gridStart.setDate(monthStart.getDate() - monthStart.getDay());

    for (const { week, days } of rule.weeks) {
      for (const day of days) {
        const date = new Date(gridStart);
        date.setDate(gridStart.getDate() + (week - 1) * 7 + day);
        if (date.getMonth() === monthStart.getMonth()) {
          keys.add(dayKey(date));
        }
      }
    }
  }

  return keys;
}

export function expandSeriesToSlots(
  rules: RecurrenceRule[],
  timeSlots: SeriesTimeSlot[],
  startDate: Date,
  endDate: Date,
  notBefore?: Date,
): ExpandedSlot[] {
  const { from, to } = expansionRange(startDate, endDate, notBefore);
  const slots: ExpandedSlot[] = [];
  const current = new Date(from);
  const matches = matchingDayKeys(rules);

  while (current <= to) {
    if (matches.has(dayKey(current))) {
      for (const timeSlot of timeSlots) {
        slots.push({
          date: normalizeToDay(current),
          start: timeSlot.start,
          end: timeSlot.end,
        });
      }
    }

    current.setDate(current.getDate() + 1);
  }

  return slots;
}

export function findFirstMatchingDate(
  rules: RecurrenceRule[],
  startDate: Date,
  endDate: Date,
  notBefore?: Date,
): Date | undefined {
  const { from, to } = expansionRange(startDate, endDate, notBefore);
  const current = new Date(from);
  const matches = matchingDayKeys(rules);

  while (current <= to) {
    if (matches.has(dayKey(current))) {
      return normalizeToDay(current);
    }

    current.setDate(current.getDate() + 1);
  }

  return undefined;
}
