import type { Server } from "socket.io";
import type { AuthenticatedSocket } from "@/config/socket";
import { rooms } from "@/config/socket";
import { redis } from "@/config/redis";

interface LocationPayload {
  orderId: string;
  latitude: number;
  longitude: number;
}

const LOCATION_TTL_SECONDS = 120;

export function registerDeliverySocketHandlers(io: Server, socket: AuthenticatedSocket) {
  if (socket.role !== "delivery") return;

  socket.on("delivery:location-update", async ({ orderId, latitude, longitude }: LocationPayload) => {
    // Cache the latest position (short TTL) so a REST fallback can serve it
    // to clients that reconnect without needing a fresh GPS fix immediately.
    await redis.set(
      `delivery:location:${orderId}`,
      JSON.stringify({ latitude, longitude, at: Date.now() }),
      "EX",
      LOCATION_TTL_SECONDS
    );

    io.to(rooms.order(orderId)).emit("delivery:location", { orderId, latitude, longitude });
  });

  socket.on("delivery:online-status", ({ isOnline }: { isOnline: boolean }) => {
    if (socket.userId) {
      io.emit("delivery:partner-status", { partnerId: socket.userId, isOnline });
    }
  });
}
