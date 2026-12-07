"use client";

import { io, type Socket } from "socket.io-client";

const BACKEND_TOKEN_KEY = "fastbite-backend-token";

let socket: Socket | null = null;

function getBackendAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(BACKEND_TOKEN_KEY);
}

function getSocketUrl(): string | null {
  const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (!apiBase) return null;
  // The backend's Socket.IO server listens on the same host as the REST API, not under /api.
  return apiBase.replace(/\/api\/?$/, "");
}

/**
 * Connects to the backend's Socket.IO server (see backend/src/config/socket.ts)
 * using the same JWT-in-handshake auth it expects. Returns null when there's
 * no backend token yet — which is always true today, since the frontend's
 * Firebase-based customer auth was never bridged to the backend's JWT auth
 * (see the Phase 7/8 README notes). Every live feature in this app currently
 * runs on lib/realtimeBus.ts's cross-tab BroadcastChannel instead; this
 * service exists so that once the bridge is built, swapping realtimeBus
 * calls for socket.emit/socket.on here is a small, contained change rather
 * than a rewrite.
 */
export function connectSocket(): Socket | null {
  const token = getBackendAuthToken();
  const url = getSocketUrl();
  if (!token || !url) return null;

  if (!socket) {
    socket = io(url, { auth: { token }, autoConnect: true, reconnection: true });
  }
  return socket;
}

export function disconnectSocket(): void {
  socket?.disconnect();
  socket = null;
}

export function isLiveSocketAvailable(): boolean {
  return Boolean(getBackendAuthToken() && getSocketUrl());
}
