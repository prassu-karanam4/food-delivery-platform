"use client";

import { getSeedAdminState } from "@/features/admin/data/seed";
import type { AdminState } from "@/features/admin/types";

const ADMIN_DATA_KEY = "fastbite-admin-data";

export function loadAdminData(): AdminState {
  if (typeof window === "undefined") return getSeedAdminState();

  const raw = window.localStorage.getItem(ADMIN_DATA_KEY);
  if (raw) return JSON.parse(raw) as AdminState;

  const seeded = getSeedAdminState();
  window.localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(seeded));
  return seeded;
}

export function saveAdminData(state: AdminState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ADMIN_DATA_KEY, JSON.stringify(state));
}
