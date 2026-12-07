"use client";

/**
 * BroadcastChannel is a real browser API for same-origin cross-tab
 * messaging — not a simulation. Opening the customer app in one tab and
 * the delivery-partner app in another and watching order status, chat,
 * and location updates appear live between them is genuinely real-time,
 * just scoped to one browser instead of across devices.
 *
 * Event names deliberately mirror the backend's Socket.IO events
 * (see backend/src/sockets/*.ts) so that services/socket.service.ts can
 * swap this out for real socket.emit/on calls later with minimal changes
 * — both publish the same shaped payloads under the same event names.
 */

export type RealtimeEvent =
  | { type: "order:status-updated"; orderId: string; status: string; updatedAt: string }
  | { type: "order:new"; restaurantId: string; orderId: string }
  | { type: "chat:message"; orderId: string; senderId: string; senderRole: "customer" | "delivery"; text: string; sentAt: string }
  | { type: "chat:typing"; orderId: string; userId: string; isTyping: boolean }
  | { type: "delivery:location"; orderId: string; latitude: number; longitude: number }
  | { type: "notification:new"; recipientKey: string };

type Listener = (event: RealtimeEvent) => void;

const CHANNEL_NAME = "fastbite-realtime";
const listeners = new Set<Listener>();
let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || typeof BroadcastChannel === "undefined") return null;
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
    channel.onmessage = (e: MessageEvent<RealtimeEvent>) => {
      listeners.forEach((listener) => listener(e.data));
    };
  }
  return channel;
}

/** Publishes an event to every other tab (and, if desired, this tab too via emitLocal). */
export function publish(event: RealtimeEvent): void {
  getChannel()?.postMessage(event);
}

/** Subscribes to all realtime events; returns an unsubscribe function. */
export function subscribe(listener: Listener): () => void {
  getChannel(); // ensure the channel is initialized
  listeners.add(listener);
  return () => listeners.delete(listener);
}
