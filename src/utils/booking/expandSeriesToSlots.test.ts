import { describe, expect, it } from "vitest";

import { bookingSeriesSchema } from "../../schemas/booking/bookingSeriesSchema";
import {
  expandSeriesToSlots,
  findFirstMatchingDate,
  weekCellOf,
} from "./expandSeriesToSlots";

const time = [{ start: "18:00", end: "19:00" }];
const day = (value: string) => new Date(`${value}T00:00:00`);
const dates = (slots: { date: Date }[]) =>
  slots.map(({ date }) =>
    [date.getFullYear(), date.getMonth() + 1, date.getDate()].join("-"),
  );

describe("expandSeriesToSlots", () => {
  // December 2026 starts on a Tuesday: week 1 is Nov 29 – Dec 5.
  const everyTuesdayInDecember = [
    {
      month: day("2026-12-01"),
      weeks: [1, 2, 3, 4, 5].map((week) => ({ week, days: [2] })),
    },
  ];

  it("only produces dates inside the picked range", () => {
    const slots = expandSeriesToSlots(
      everyTuesdayInDecember,
      time,
      day("2026-12-04"),
      day("2026-12-20"),
    );

    expect(dates(slots)).toEqual(["2026-12-8", "2026-12-15"]);
  });

  it("never produces dates before notBefore", () => {
    const slots = expandSeriesToSlots(
      everyTuesdayInDecember,
      time,
      day("2026-12-01"),
      day("2026-12-31"),
      day("2026-12-10"),
    );

    expect(dates(slots)).toEqual(["2026-12-15", "2026-12-22", "2026-12-29"]);
    expect(
      findFirstMatchingDate(
        everyTuesdayInDecember,
        day("2026-12-01"),
        day("2026-12-31"),
        day("2026-12-10"),
      ),
    ).toEqual(day("2026-12-15"));
  });

  it("expands the sixth calendar week of a month", () => {
    // August 2026 starts on a Saturday, so Aug 30–31 sit in week 6.
    const rules = [{ month: day("2026-08-01"), weeks: [{ week: 6, days: [0, 1] }] }];

    expect(
      dates(expandSeriesToSlots(rules, time, day("2026-08-01"), day("2026-08-31"))),
    ).toEqual(["2026-8-30", "2026-8-31"]);
    expect(
      bookingSeriesSchema.safeParse({
        courtId: "1",
        selectedSportId: "1",
        recurrenceRules: rules,
        timeSlots: time,
        startDate: day("2026-08-01"),
        endDate: day("2026-08-31"),
      }).success,
    ).toBe(true);
  });
});

describe("weekCellOf", () => {
  it("returns the Sunday-start grid cell expansion reads", () => {
    expect(weekCellOf(day("2026-08-01"))).toEqual({ week: 1, day: 6 });
    expect(weekCellOf(day("2026-08-02"))).toEqual({ week: 2, day: 0 });
    expect(weekCellOf(day("2026-08-31"))).toEqual({ week: 6, day: 1 });
  });
});
