"use client";

import { apiClient } from "@/services/apiClient";
import { sleep } from "@/lib/utils";

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
const BACKEND_TOKEN_KEY = "fastbite-backend-token";

export interface ProcessPaymentParams {
  amount: number;
  customerName: string;
  customerPhone: string;
  /**
   * The order's id *on the backend* (Phase 7's API), not the local Redux
   * order id. Only set once checkout is wired to create a real backend
   * order before charging — see the note in getBackendAuthToken() below.
   * Until then this stays undefined and payments run in demo mode.
   */
  backendOrderId?: string;
}

export interface ProcessPaymentResult {
  success: boolean;
  mode: "live" | "demo";
  razorpayPaymentId?: string;
  error?: string;
}

export function isRazorpayConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID);
}

/**
 * Customer auth in this app (Phase 2) is Firebase-phone-OTP-based and is
 * entirely separate from the backend's own JWT auth (Phase 7) — the two
 * were never bridged, by design (see the Phase 7 README). This function
 * is where that bridge would plug in once built; today it always returns
 * null, which is what correctly keeps payments in demo mode below.
 */
function getBackendAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(BACKEND_TOKEN_KEY);
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (document.querySelector(`script[src="${RAZORPAY_SCRIPT_SRC}"]`)) return resolve(true);

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  order_id: string;
  prefill: { name: string; contact: string };
  theme: { color: string };
  handler: (response: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => void;
  modal: { ondismiss: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

async function payWithRazorpay(params: ProcessPaymentParams & { backendOrderId: string }): Promise<ProcessPaymentResult> {
  const scriptLoaded = await loadRazorpayScript();
  if (!scriptLoaded || !window.Razorpay) {
    return { success: false, mode: "live", error: "Could not load the payment widget. Check your connection." };
  }

  const orderResponse = await apiClient<{
    razorpayOrderId: string;
    amount: number;
    currency: string;
    keyId: string;
  }>("/payments/razorpay/order", {
    method: "POST",
    body: { orderId: params.backendOrderId },
    headers: { Authorization: `Bearer ${getBackendAuthToken()}` },
  });

  return new Promise((resolve) => {
    const razorpay = new window.Razorpay!({
      key: orderResponse.keyId,
      amount: orderResponse.amount,
      currency: orderResponse.currency,
      name: "FastBite",
      order_id: orderResponse.razorpayOrderId,
      prefill: { name: params.customerName, contact: params.customerPhone },
      theme: { color: "#FF5A1F" },
      handler: async (response) => {
        try {
          await apiClient("/payments/razorpay/verify", {
            method: "POST",
            body: response,
            headers: { Authorization: `Bearer ${getBackendAuthToken()}` },
          });
          resolve({ success: true, mode: "live", razorpayPaymentId: response.razorpay_payment_id });
        } catch {
          resolve({ success: false, mode: "live", error: "Payment could not be verified. Please contact support." });
        }
      },
      modal: {
        ondismiss: () => resolve({ success: false, mode: "live", error: "Payment was cancelled." }),
      },
    });
    razorpay.open();
  });
}

/** The demo-mode flow every previous phase has used: simulated latency, always succeeds. */
async function simulatePayment(): Promise<ProcessPaymentResult> {
  await sleep(900);
  return { success: true, mode: "demo" };
}

export async function processPayment(params: ProcessPaymentParams): Promise<ProcessPaymentResult> {
  const canGoLive = isRazorpayConfigured() && Boolean(params.backendOrderId) && Boolean(getBackendAuthToken());

  if (canGoLive) {
    return payWithRazorpay(params as ProcessPaymentParams & { backendOrderId: string });
  }
  return simulatePayment();
}
