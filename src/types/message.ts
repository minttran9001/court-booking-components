import { ImageResource } from "./courtCenters";
import { asDate } from "../utils/dates";
import { Conversation } from "./conversation";

export enum EMessageStatus {
  PENDING = "pending",
  SENT = "sent",
  ACKED = "acked",
  FAILED = "failed",
}

export interface MessageAttachment {
  name: string;
  mime: string;
  size: number;
  attachmentId: string;
  /** Present after local encrypt; needed to decrypt download */
  fileIv?: string;
  fileKey?: string;
}

export interface ChatMessage {
  /** Negative / temp until message.acked; may be null on early accept payloads. */
  id: number;
  clientId: string;
  conversationId: Conversation["id"];
  body: string;
  createdAt: Date;
  seq?: number;
  status: EMessageStatus;
  sender: {
    id: number;
    name?: string;
    avatar?: ImageResource | null;
  };
}

export interface OutboxItem extends ChatMessage {
  lastAttemptAt?: number;
  attempts?: number;
  errorMessage?: string;
}

export interface SendMessageInput {
  conversationId: Conversation["id"];
  body: string;
  memberUserIds?: number[];
  name?: string;
}

export interface MessageResponse {
  conversation: Conversation;
  message: ChatMessage;
  conversationCreated: boolean;
}

export interface MessageListResponse {
  results: ChatMessage[];
  hasMore: boolean;
  nextBeforeSeq: number | null;
}

export function normalizeChatMessage(message: ChatMessage): ChatMessage {
  return {
    ...message,
    createdAt: asDate(message.createdAt),
    seq:
      message.seq == null || Number.isNaN(Number(message.seq))
        ? undefined
        : Number(message.seq),
  };
}
