import type { Server } from "socket.io";
import type { AuthenticatedSocket } from "@/config/socket";
import { rooms } from "@/config/socket";
import { logger } from "@/config/logger";

/**
 * Order-related real-time events. Controllers call `io.to(rooms.order(id)).emit(...)`
 * when an order's status changes (see controllers/order.controller.ts) — these
 * handlers just manage room membership and client-initiated events.
 */
export function registerOrderSocketHandlers(io: Server, socket: AuthenticatedSocket) {
  socket.on("order:subscribe", (orderId: string) => {
    socket.join(rooms.order(orderId));
    logger.debug(`Socket ${socket.id} subscribed to order ${orderId}`);
  });

  socket.on("order:unsubscribe", (orderId: string) => {
    socket.leave(rooms.order(orderId));
  });

  // Restaurant dashboards subscribe to their own room to receive new-order pushes.
  if (socket.role === "restaurant") {
    socket.on("restaurant:subscribe", (restaurantId: string) => {
      socket.join(rooms.restaurant(restaurantId));
    });
  }
}

/** Emits an order status change to everyone watching that order (customer, restaurant, delivery partner). */
export function emitOrderStatusUpdate(
  io: Server,
  orderId: string,
  payload: { status: string; updatedAt: string }
) {
  io.to(rooms.order(orderId)).emit("order:status-updated", payload);
}

/** Notifies a restaurant's dashboard that a new order has come in. */
export function emitNewOrder(io: Server, restaurantId: string, order: Record<string, unknown>) {
  io.to(rooms.restaurant(restaurantId)).emit("order:new", order);
}
