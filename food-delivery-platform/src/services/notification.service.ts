"use client";

import type { AppNotification } from "@/features/notifications/types";

const NOTIFICATIONS_KEY = "fastbite-notifications";
const MAX_STORED = 200;

export function loadAllNotifications(): AppNotification[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(NOTIFICATIONS_KEY);
    return raw ? (JSON.parse(raw) as AppNotification[]) : [];
  } catch {
    return [];
  }
}

function saveAllNotifications(notifications: AppNotification[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications.slice(0, MAX_STORED)));
}

export function addNotification(notification: AppNotification): void {
  const all = loadAllNotifications();
  saveAllNotifications([notification, ...all]);
}

export function markNotificationRead(id: string): void {
  const all = loadAllNotifications();
  saveAllNotifications(all.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
}

export function markAllReadFor(recipientKey: string): void {
  const all = loadAllNotifications();
  saveAllNotifications(all.map((n) => (n.recipientKey === recipientKey ? { ...n, isRead: true } : n)));
}
