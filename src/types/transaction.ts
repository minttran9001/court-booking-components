import type { CourtSummary, PublicOwner } from "./courtCenters";
import type {
  LineItem,
  SpeculatedLineItemsResponse,
} from "./lineItem";
import type { Money } from "./money";
import type { Review } from "./review";
import type { ETransactionState } from "./transactionState";
import type { PaymentStatus } from "../constants/payment";

export type TransactionBooking = {
  id: number;
  court: number;
  status: ETransactionBookingStatus;
  statusDisplay: string;
  date: string;
  startTime: string;
  endTime: string;
};

export enum ETransactionBookingStatus {
  PENDING = 0,
  CONFIRMED = 1,
  CANCELLED = 2,
  COMPLETED = 3,
}

export type TransactionPayment = {
  provider: string;
  status: PaymentStatus;
  amount: number;
  currency: string;
  quoteAmount: number;
  quoteCurrency: string;
  exchangeRate: string | null;
  clientPayload?: Record<string, unknown>;
};

export type Transaction = {
  id: number;
  currentState: ETransactionState;
  currentStateDisplay: string;
  processName: string;
  customer: PublicOwner;
  provider: PublicOwner;
  court: CourtSummary;
  lineItems: LineItem[];
  payInTotal: Money;
  payOutTotal: Money;
  payment?: TransactionPayment | null;
  lastTransitionAt: string;
  lastTransition: string;
  deadlineAt: string | null;
  bookings: TransactionBooking[];
  createdAt: string;
  review: Review;
};

export type ProcessTrigger = {
  transition: string;
  type: "duration" | "datetime";
  fromState: number;
  afterSeconds?: number;
  retryAfterSeconds?: number;
  source?: string;
};

export type ProcessClient = "button" | "payment" | "review";

export type ProcessAction = {
  name: string;
  label: string;
  fromState: number;
  toState: number;
  actors: Array<"customer" | "provider" | "system">;
  client: ProcessClient | null;
};

export type CourtBookingProcess = {
  name: string;
  states: Record<string, string>;
  transitions: ProcessAction[];
  triggers: ProcessTrigger[];
};

export function toLineItemsResponse(
  transaction: Pick<Transaction, "lineItems" | "payInTotal" | "payOutTotal">,
): SpeculatedLineItemsResponse {
  return {
    lineItems: transaction.lineItems,
    payInTotal: transaction.payInTotal,
    payOutTotal: transaction.payOutTotal,
  };
}

export type MyTransactionCountsResponse = {
  states: Record<ETransactionState, number>;
};
