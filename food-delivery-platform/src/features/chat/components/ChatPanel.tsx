"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Send, X } from "lucide-react";
import { subscribe } from "@/lib/realtimeBus";
import * as chatService from "@/services/chat.service";
import { cn } from "@/lib/utils";
import type { ChatMessage, ChatSenderRole } from "@/features/chat/types";

interface ChatPanelProps {
  open: boolean;
  orderId: string;
  currentUserId: string;
  currentUserRole: ChatSenderRole;
  otherPartyName: string;
  onClose: () => void;
}

const TYPING_TIMEOUT_MS = 2000;

export function ChatPanel({ open, orderId, currentUserId, currentUserRole, otherPartyName, onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [otherIsTyping, setOtherIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setMessages(chatService.loadMessages(orderId));

    const unsubscribe = subscribe((event) => {
      if (event.type === "chat:message" && event.orderId === orderId) {
        setMessages(chatService.loadMessages(orderId));
        setOtherIsTyping(false);
      }
      if (event.type === "chat:typing" && event.orderId === orderId && event.userId !== currentUserId) {
        setOtherIsTyping(event.isTyping);
      }
    });

    return unsubscribe;
  }, [open, orderId, currentUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, otherIsTyping]);

  const handleSend = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    chatService.sendMessage(orderId, currentUserId, currentUserRole, input.trim());
    setMessages(chatService.loadMessages(orderId));
    setInput("");
    chatService.publishTyping(orderId, currentUserId, false);
  };

  const handleInputChange = (value: string) => {
    setInput(value);
    chatService.publishTyping(orderId, currentUserId, true);

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      chatService.publishTyping(orderId, currentUserId, false);
    }, TYPING_TIMEOUT_MS);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-dark/50 sm:items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="flex h-[70vh] w-full max-w-md flex-col rounded-t-3xl bg-surface shadow-raised sm:h-[32rem] sm:rounded-3xl"
          >
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <p className="text-sm font-bold text-dark">{otherPartyName}</p>
                <p className="text-xs text-muted">
                  {otherIsTyping ? "Typing..." : "Chat is scoped to this browser in this demo"}
                </p>
              </div>
              <button onClick={onClose} aria-label="Close chat">
                <X className="h-5 w-5 text-muted" />
              </button>
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto px-4 py-4">
              {messages.length === 0 && (
                <p className="mt-6 text-center text-xs text-muted">
                  No messages yet — say hello to {otherPartyName}.
                </p>
              )}
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                    m.senderRole === currentUserRole
                      ? "ml-auto rounded-br-sm bg-gradient-brand text-white"
                      : "rounded-bl-sm bg-dark/5 text-dark"
                  )}
                >
                  {m.text}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            <form onSubmit={handleSend} className="flex gap-2 border-t border-border p-4">
              <input
                value={input}
                onChange={(e) => handleInputChange(e.target.value)}
                placeholder="Type a message..."
                className="flex-1 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-dark outline-none focus:border-primary placeholder:text-muted"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-brand text-white disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
