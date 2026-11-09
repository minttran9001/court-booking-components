import { ImageResource } from "./courtCenters";
import { asDate } from "../utils/dates";

export type ConversationType = "dm" | "muc";

export interface PublicUser {
  id: number;
  name: string;
  avatar: ImageResource | null;
}

export interface ConversationMember {
  user: PublicUser;
  unread: number;
  mentionUnread: number;
  lastReadMessageId: number;
  lastReadMessageCreatedAt: Date;
  lastReadAt: Date;
  lastReadSeq: number;
}

export interface Conversation {
  id: number;
  type: ConversationType;
  name: string;
  unread: number;
  mentionUnread: number;
  lastMessageAt: Date;
  lastMessageSeq: number;
  lastMessagePreview: string;
  optimisticPreview?: { clientId: string; body: string; at: Date } | null;
  lastMessageSender: ConversationMember;
  members: ConversationMember[];
}

export function normalizeConversationMember(
  member: ConversationMember,
): ConversationMember {
  return {
    ...member,
    lastReadAt: asDate(member.lastReadAt),
    lastReadMessageCreatedAt: asDate(member.lastReadMessageCreatedAt),
    lastReadSeq: Number(member.lastReadSeq ?? 0),
  };
}

export function normalizeConversation(conversation: Conversation): Conversation {
  return {
    ...conversation,
    lastMessageAt: asDate(conversation.lastMessageAt),
    lastMessageSeq: Number(conversation.lastMessageSeq ?? 0),
    optimisticPreview: conversation.optimisticPreview
      ? {
          ...conversation.optimisticPreview,
          at: asDate(conversation.optimisticPreview.at),
        }
      : null,
    lastMessageSender: conversation.lastMessageSender
      ? normalizeConversationMember(conversation.lastMessageSender)
      : conversation.lastMessageSender,
    members: (conversation.members ?? [])
      .filter((member) => member?.user?.id != null)
      .map(normalizeConversationMember),
  };
}
