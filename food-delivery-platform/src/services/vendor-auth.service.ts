"use client";

import { sleep } from "@/lib/utils";
import { getDemoVendorUser } from "@/features/vendor/data/seed";
import type { VendorUser } from "@/features/vendor/types";

const VENDOR_SESSION_KEY = "fastbite-vendor-session";

/**
 * Demo-mode only: any email + a 6+ character password signs in. A real
 * implementation would call services/apiClient against the backend's
 * restaurant-auth endpoints built in Phase 7, with hashed credentials
 * and a proper session/JWT — this keeps the same call shape so swapping
 * it in later is a one-file change.
 */
export async function vendorLogin(email: string, password: string): Promise<VendorUser> {
  await sleep(500);

  if (!email.includes("@")) throw new Error("Enter a valid email address.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");

  const user = getDemoVendorUser(email);
  window.localStorage.setItem(VENDOR_SESSION_KEY, JSON.stringify(user));
  return user;
}

export async function vendorLogout(): Promise<void> {
  window.localStorage.removeItem(VENDOR_SESSION_KEY);
}

export function loadVendorSession(): VendorUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(VENDOR_SESSION_KEY);
  return raw ? (JSON.parse(raw) as VendorUser) : null;
}
