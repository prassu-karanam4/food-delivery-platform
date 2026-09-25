import type { Server } from "socket.io";
import type { AuthenticatedSocket } from "@/config/socket";
import { rooms } from "@/config/socket";
import Chat from "@/models/Chat";
import { logger } from "@/config/logger";

interface ChatMessagePayload {
  orderId: string;
  text: string;
}

export function registerChatSocketHandlers(io: Server, socket: AuthenticatedSocket) {
  socket.on("chat:join", (orderId: string) => {
    socket.join(rooms.chat(orderId));
  });

  socket.on("chat:leave", (orderId: string) => {
    socket.leave(rooms.chat(orderId));
  });

  socket.on("chat:message", async ({ orderId, text }: ChatMessagePayload) => {
    if (!socket.userId || !text?.trim()) return;

    try {
      const message = await Chat.findOneAndUpdate(
        { order: orderId },
        {
          $push: {
            messages: { sender: socket.userId, senderRole: socket.role, text: text.trim(), sentAt: new Date() },
          },
        },
        { upsert: true, new: true }
      );

      io.to(rooms.chat(orderId)).emit("chat:message", {
        orderId,
        senderId: socket.userId,
        senderRole: socket.role,
        text: text.trim(),
        sentAt: new Date().toISOString(),
      });

      void message; // persisted for history; not echoed back verbatim to avoid double-sending
    } catch (err) {
      logger.error(`Failed to persist chat message: ${err}`);
    }
  });

  socket.on("chat:typing", ({ orderId, isTyping }: { orderId: string; isTyping: boolean }) => {
    socket.to(rooms.chat(orderId)).emit("chat:typing", { userId: socket.userId, isTyping });
  });
}
