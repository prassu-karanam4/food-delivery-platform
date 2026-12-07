"use client";

import { publish } from "@/lib/realtimeBus";
import type { ChatMessage, ChatSenderRole } from "@/features/chat/types";

function chatKey(orderId: string): string {
  return "fastbite-chat-" + orderId;
}

export function loadMessages(orderId: string): ChatMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(chatKey(orderId));
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function sendMessage(orderId: string, senderId: string, senderRole: ChatSenderRole, text: string): ChatMessage {
  const message: ChatMessage = {
    id: crypto.randomUUID(),
    orderId,
    senderId,
    senderRole,
    text: text.trim(),
    sentAt: new Date().toISOString(),
  };

  const existing = loadMessages(orderId);
  window.localStorage.setItem(chatKey(orderId), JSON.stringify([...existing, message]));

  publish({
    type: "chat:message",
    orderId,
    senderId,
    senderRole,
    text: message.text,
    sentAt: message.sentAt,
  });

  return message;
}

export function publishTyping(orderId: string, userId: string, isTyping: boolean): void {
  publish({ type: "chat:typing", orderId, userId, isTyping });
}
