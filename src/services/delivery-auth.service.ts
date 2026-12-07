"use client";

import { sleep } from "@/lib/utils";
import { getDemoDeliveryPartner } from "@/features/delivery/data/seed";
import type { DeliveryPartnerUser } from "@/features/delivery/types";

const SESSION_KEY = "fastbite-delivery-session";
const DEMO_OTP_CODE = "123456";

export async function sendDeliveryOtp(_phoneNumber: string): Promise<{ demoCode: string }> {
  await sleep(500);
  return { demoCode: DEMO_OTP_CODE };
}

export async function verifyDeliveryOtp(phoneNumber: string, code: string): Promise<DeliveryPartnerUser> {
  await sleep(500);
  if (code !== DEMO_OTP_CODE) throw new Error("Incorrect code. Try 123456 in demo mode.");

  const existing = window.localStorage.getItem(SESSION_KEY);
  const user = existing ? (JSON.parse(existing) as DeliveryPartnerUser) : getDemoDeliveryPartner(phoneNumber);
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return user;
}

export function loadDeliverySession(): DeliveryPartnerUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as DeliveryPartnerUser) : null;
}

export function saveDeliverySession(user: DeliveryPartnerUser): void {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function deliveryLogout(): void {
  window.localStorage.removeItem(SESSION_KEY);
}
