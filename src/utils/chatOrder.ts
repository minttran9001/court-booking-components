import { compareDateAsc, compareDateDesc } from "./dates";

export function compareMessageOrder(
  a: { seq?: number | null; createdAt: Date },
  b: { seq?: number | null; createdAt: Date },
): number {
  const aSeq = a.seq ?? null;
  const bSeq = b.seq ?? null;
  if (aSeq != null && bSeq != null) return aSeq - bSeq;
  if (aSeq != null) return -1;
  if (bSeq != null) return 1;
  return compareDateAsc(a.createdAt, b.createdAt);
}

export function compareConversationOrder(
  a: {
    lastMessageAt: Date;
    optimisticPreview?: { at: Date } | null;
  },
  b: {
    lastMessageAt: Date;
    optimisticPreview?: { at: Date } | null;
  },
): number {
  if (a.optimisticPreview && !b.optimisticPreview) return -1;
  if (!a.optimisticPreview && b.optimisticPreview) return 1;
  if (a.optimisticPreview && b.optimisticPreview) {
    return compareDateDesc(a.optimisticPreview.at, b.optimisticPreview.at);
  }
  return compareDateDesc(a.lastMessageAt, b.lastMessageAt);
}
