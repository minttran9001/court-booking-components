export enum ETransactionState {
  PENDING_PAYMENT = 1,
  PAYMENT_EXPIRED = 2,
  CONFIRMED = 3,
  PENDING_ACCEPTANCE = 7,
  COMPLETED = 4,
  CANCELLED = 5,
  REVIEWED = 6,
}

export { ETransactionState as TransactionState };
