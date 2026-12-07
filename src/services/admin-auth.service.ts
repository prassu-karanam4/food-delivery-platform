"use client";

import { sleep } from "@/lib/utils";
import type { AdminUser } from "@/features/admin/types";

const SESSION_KEY = "fastbite-admin-session";

export const DEMO_ADMIN_EMAIL = "admin@fastbite.com";
export const DEMO_ADMIN_PASSWORD = "admin123";

/**
 * Demo mode only: a single fixed admin account, unlike vendor/customer
 * self-service demo auth — admin panels are restricted-access in a real
 * deployment, so this models that instead of accepting any credentials.
 * Phase 7's backend would replace this with real admin-role auth.
 */
export async function adminLogin(email: string, password: string): Promise<AdminUser> {
  await sleep(500);

  if (email.trim().toLowerCase() !== DEMO_ADMIN_EMAIL || password !== DEMO_ADMIN_PASSWORD) {
    throw new Error("Invalid admin credentials.");
  }

  const user: AdminUser = { uid: "admin-1", email: DEMO_ADMIN_EMAIL, name: "Platform Admin" };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function loadAdminSession(): AdminUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as AdminUser) : null;
}

export function adminLogout(): void {
  window.localStorage.removeItem(SESSION_KEY);
}
