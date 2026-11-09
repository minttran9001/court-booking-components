export const PAYMENT_STATUSES = [
  "pending",
  "processing",
  "succeeded",
  "canceled",
  "failed",
  "refunded",
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];
