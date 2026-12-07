import type { Server as HttpServer } from "http";
import { Server as SocketIOServer, type Socket } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import jwt from "jsonwebtoken";
import { redis } from "@/config/redis";
import { env } from "@/config/env";
import { logger } from "@/config/logger";
import { registerOrderSocketHandlers } from "@/sockets/orderSocket";
import { registerChatSocketHandlers } from "@/sockets/chatSocket";
import { registerDeliverySocketHandlers } from "@/sockets/deliverySocket";

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  role?: "customer" | "restaurant" | "delivery" | "admin";
}

let io: SocketIOServer | undefined;

/**
 * Room naming conventions used throughout the socket handlers:
 *  - `order:{orderId}`          — customer + assigned delivery partner + restaurant, for status/location updates
 *  - `restaurant:{restaurantId}` — a restaurant's dashboard, for new-order notifications
 *  - `delivery:{partnerId}`      — a single delivery partner, for available-order pushes
 *  - `chat:{orderId}`            — customer <-> delivery partner messaging for that order
 */
export const rooms = {
  order: (orderId: string) => `order:${orderId}`,
  restaurant: (restaurantId: string) => `restaurant:${restaurantId}`,
  delivery: (partnerId: string) => `delivery:${partnerId}`,
  chat: (orderId: string) => `chat:${orderId}`,
};

export function initSocketServer(httpServer: HttpServer): SocketIOServer {
  io = new SocketIOServer(httpServer, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  // Redis adapter lets multiple server instances share socket state/broadcasts.
  const pubClient = redis.duplicate();
  const subClient = redis.duplicate();
  io.adapter(createAdapter(pubClient, subClient));

  io.use((socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth?.token as string | undefined;
      if (!token) return next(new Error("Authentication required"));

      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as { sub: string; role: AuthenticatedSocket["role"] };
      socket.userId = payload.sub;
      socket.role = payload.role;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    logger.debug(`Socket connected: ${socket.id} (user ${socket.userId}, role ${socket.role})`);

    registerOrderSocketHandlers(io!, socket);
    registerChatSocketHandlers(io!, socket);
    registerDeliverySocketHandlers(io!, socket);

    socket.on("disconnect", () => {
      logger.debug(`Socket disconnected: ${socket.id}`);
    });
  });

  return io;
}

export function getSocketServer(): SocketIOServer {
  if (!io) throw new Error("Socket.IO server accessed before initialization");
  return io;
}
