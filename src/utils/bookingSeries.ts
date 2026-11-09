import { addDays, format, startOfWeek } from "date-fns";

export const PAGE_SIZE = 10;

export type Grain = "day" | "week" | "month";

export function isGrain(value: string | undefined): value is Grain {
  return value === "day" || value === "week" || value === "month";
}

export function parseCalendarDate(isoDate: string): Date {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function formatCalendarDate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function defaultRange(today = new Date()): { from: string; to: string } {
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return {
    from: formatCalendarDate(addDays(end, -29)),
    to: formatCalendarDate(end),
  };
}

export function weekStartKey(isoDate: string): string {
  return formatCalendarDate(
    startOfWeek(parseCalendarDate(isoDate), { weekStartsOn: 1 }),
  );
}

export function eachDay(from: string, to: string): string[] {
  if (from > to) return [];
  const days: string[] = [];
  let cursor = parseCalendarDate(from);
  const end = parseCalendarDate(to);
  while (cursor <= end) {
    days.push(formatCalendarDate(cursor));
    cursor = addDays(cursor, 1);
  }
  return days;
}

export type Bucket = { key: string; label: string; count: number };

function bucketKey(isoDate: string, grain: Grain): string {
  if (grain === "month") return isoDate.slice(0, 7);
  if (grain === "week") return weekStartKey(isoDate);
  return isoDate;
}

function bucketLabel(key: string, grain: Grain): string {
  if (grain === "month") return format(parseCalendarDate(`${key}-01`), "MMM yyyy");
  return format(parseCalendarDate(key), "d MMM");
}

export function bucketBookings(
  bookings: { occurredOn: string | null }[],
  grain: Grain,
  from: string,
  to: string,
): Bucket[] {
  const days = eachDay(from, to);
  const keys = new Map<string, Bucket>();
  for (const day of days) {
    const key = bucketKey(day, grain);
    if (!keys.has(key)) keys.set(key, { key, label: bucketLabel(key, grain), count: 0 });
  }

  for (const booking of bookings) {
    if (!booking.occurredOn || booking.occurredOn < from || booking.occurredOn > to) {
      continue;
    }
    const key = bucketKey(booking.occurredOn, grain);
    const bucket = keys.get(key);
    if (bucket) bucket.count += 1;
  }

  return [...keys.values()];
}

export function filterByGuestName<T extends { guestName: string }>(
  items: T[],
  query: string,
): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => item.guestName.toLowerCase().includes(needle));
}

export function paginate<T>(items: T[], page: number, pageSize = PAGE_SIZE) {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: current,
    pageCount,
    total,
  };
}
