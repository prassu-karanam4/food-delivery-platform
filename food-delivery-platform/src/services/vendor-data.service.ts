"use client";

import { getSeedCategories, getSeedCoupons, getSeedMenuItems, getSeedProfile } from "@/features/vendor/data/seed";
import type { VendorState } from "@/features/vendor/types";

const VENDOR_DATA_KEY = "fastbite-vendor-data";

export function loadVendorData(): VendorState {
  if (typeof window === "undefined") {
    return { menuItems: [], categories: [], coupons: [], profile: getSeedProfile() };
  }

  const raw = window.localStorage.getItem(VENDOR_DATA_KEY);
  if (raw) return JSON.parse(raw) as VendorState;

  const seeded: VendorState = {
    menuItems: getSeedMenuItems(),
    categories: getSeedCategories(),
    coupons: getSeedCoupons(),
    profile: getSeedProfile(),
  };
  window.localStorage.setItem(VENDOR_DATA_KEY, JSON.stringify(seeded));
  return seeded;
}

export function saveVendorData(state: VendorState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(VENDOR_DATA_KEY, JSON.stringify(state));
}
