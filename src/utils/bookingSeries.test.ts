import { describe, expect, it } from "vitest";

import { bucketBookings, filterByGuestName, paginate, weekStartKey } from "./bookingSeries";

describe("booking windows", () => {
  it("starts weeks on Monday", () => {
    expect(weekStartKey("2026-10-05")).toBe("2026-10-05");
    expect(weekStartKey("2026-10-07")).toBe("2026-10-05");
    expect(weekStartKey("2026-10-12")).toBe("2026-10-12");
  });

  it("buckets by day, week, and month inside the range", () => {
    const bookings = [
      { occurredOn: "2026-10-05" },
      { occurredOn: "2026-10-07" },
      { occurredOn: "2026-10-12" },
    ];

    expect(bucketBookings(bookings, "day", "2026-10-05", "2026-10-07")).toEqual([
      { key: "2026-10-05", label: "5 Oct", count: 1 },
      { key: "2026-10-06", label: "6 Oct", count: 0 },
      { key: "2026-10-07", label: "7 Oct", count: 1 },
    ]);

    expect(bucketBookings(bookings, "week", "2026-10-05", "2026-10-12")).toEqual([
      { key: "2026-10-05", label: "5 Oct", count: 2 },
      { key: "2026-10-12", label: "12 Oct", count: 1 },
    ]);

    expect(bucketBookings(bookings, "month", "2026-10-01", "2026-11-02")).toEqual([
      { key: "2026-10", label: "Oct 2026", count: 3 },
      { key: "2026-11", label: "Nov 2026", count: 0 },
    ]);
  });

  it("pages 10 rows and filters by guest name", () => {
    const guests = Array.from({ length: 25 }, (_, index) => ({
      guestName: index === 3 ? "Ada Lovelace" : `Guest ${index}`,
    }));

    const page = paginate(guests, 2);
    expect(page.page).toBe(2);
    expect(page.pageCount).toBe(3);
    expect(page.total).toBe(25);
    expect(page.items).toHaveLength(10);
    expect(paginate(guests, 9).page).toBe(3);

    expect(filterByGuestName(guests, "ada").map((item) => item.guestName)).toEqual([
      "Ada Lovelace",
    ]);
    expect(filterByGuestName(guests, "  ")).toHaveLength(25);
  });
});
