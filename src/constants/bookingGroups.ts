import { ETransactionState } from "../types/transactionState";

export const BOOKING_GROUPS = {
  requests: {
    label: "Requests",
    states: [ETransactionState.PENDING_ACCEPTANCE],
  },
  upcoming: {
    label: "Upcoming",
    states: [ETransactionState.CONFIRMED, ETransactionState.PENDING_PAYMENT],
  },
  completed: {
    label: "Completed",
    states: [ETransactionState.COMPLETED, ETransactionState.REVIEWED],
  },
  past: {
    label: "Past",
    states: [ETransactionState.CANCELLED, ETransactionState.PAYMENT_EXPIRED],
  },
} as const;

export type BookingGroup = keyof typeof BOOKING_GROUPS;

export function isBookingGroup(value: string | undefined): value is BookingGroup {
  return value != null && value in BOOKING_GROUPS;
}

export function sumStates(
  counts: Record<number, number>,
  states: readonly number[],
): number {
  return states.reduce((total, state) => total + (counts[state] ?? 0), 0);
}
