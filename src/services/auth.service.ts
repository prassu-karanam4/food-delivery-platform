"use client";

import {
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  onAuthStateChanged,
  type ConfirmationResult,
  type User as FirebaseUser,
} from "firebase/auth";
import { firebaseAuth, isFirebaseConfigured } from "@/lib/firebase";
import { sleep } from "@/lib/utils";
import type { AuthUser, OtpSendResult } from "@/features/auth/types";

const DEMO_OTP_CODE = "123456";
const DEMO_USER_KEY = "fastbite-demo-session";

// Holds live (non-serializable) confirmation handles, keyed by an id we
// hand back to the UI/Redux instead of the object itself.
const pendingConfirmations = new Map<string, ConfirmationResult>();
let recaptchaVerifier: RecaptchaVerifier | null = null;

/** Must be called once a container with this id is mounted in the DOM. */
export function setupInvisibleRecaptcha(containerId: string) {
  if (!isFirebaseConfigured || !firebaseAuth) return null;
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(firebaseAuth, containerId, {
      size: "invisible",
    });
  }
  return recaptchaVerifier;
}

function toAuthUser(user: FirebaseUser, isNewUser: boolean): AuthUser {
  return {
    uid: user.uid,
    phoneNumber: user.phoneNumber ?? "",
    name: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
    isNewUser,
    language: "en",
  };
}

/**
 * Sends an OTP to `phoneNumber` (E.164 format, e.g. "+919876543210").
 * Falls back to a demo flow (fixed code, no SMS) when Firebase isn't configured.
 */
export async function sendOtp(phoneNumber: string): Promise<OtpSendResult> {
  if (isFirebaseConfigured && firebaseAuth) {
    const verifier = setupInvisibleRecaptcha("recaptcha-container");
    if (!verifier) throw new Error("Recaptcha could not be initialized");

    const confirmation = await signInWithPhoneNumber(firebaseAuth, phoneNumber, verifier);
    const confirmationId = crypto.randomUUID();
    pendingConfirmations.set(confirmationId, confirmation);
    return { confirmationId };
  }

  // Demo mode — simulate network latency, no real SMS is sent.
  await sleep(600);
  const confirmationId = crypto.randomUUID();
  pendingConfirmations.set(confirmationId, { __demo: true, phoneNumber } as unknown as ConfirmationResult);
  return { confirmationId, demoCode: DEMO_OTP_CODE };
}

/** Verifies a previously-sent OTP and returns the authenticated user. */
export async function verifyOtp(confirmationId: string, code: string): Promise<AuthUser> {
  const confirmation = pendingConfirmations.get(confirmationId);
  if (!confirmation) throw new Error("OTP session expired. Please request a new code.");

  if (isFirebaseConfigured && firebaseAuth) {
    const result = await confirmation.confirm(code);
    pendingConfirmations.delete(confirmationId);
    const isNewUser =
      result.user.metadata.creationTime === result.user.metadata.lastSignInTime;
    return toAuthUser(result.user, isNewUser);
  }

  // Demo mode verification
  await sleep(500);
  if (code !== DEMO_OTP_CODE) {
    throw new Error("Incorrect code. Try 123456 in demo mode.");
  }
  pendingConfirmations.delete(confirmationId);

  const phoneNumber = (confirmation as unknown as { phoneNumber: string }).phoneNumber;
  const existing = window.localStorage.getItem(DEMO_USER_KEY);
  const isNewUser = !existing;

  const demoUser: AuthUser = {
    uid: `demo-${phoneNumber}`,
    phoneNumber,
    name: existing ? JSON.parse(existing).name : null,
    email: null,
    photoURL: null,
    isNewUser,
    language: "en",
  };
  window.localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
  return demoUser;
}

export async function resendOtp(phoneNumber: string): Promise<OtpSendResult> {
  return sendOtp(phoneNumber);
}

export async function logout(): Promise<void> {
  if (isFirebaseConfigured && firebaseAuth) {
    await signOut(firebaseAuth);
    return;
  }
  window.localStorage.removeItem(DEMO_USER_KEY);
}

/**
 * Subscribes to auth state for persistent login across page reloads.
 * Returns an unsubscribe function. Works in both Firebase and demo mode.
 */
export function subscribeToAuthChanges(callback: (user: AuthUser | null) => void): () => void {
  if (isFirebaseConfigured && firebaseAuth) {
    return onAuthStateChanged(firebaseAuth, (user) => {
      callback(user ? toAuthUser(user, false) : null);
    });
  }

  // Demo mode — read the persisted session once; no live listener needed.
  const stored = window.localStorage.getItem(DEMO_USER_KEY);
  callback(stored ? (JSON.parse(stored) as AuthUser) : null);
  return () => {};
}

export function updateDemoUserProfile(partial: Partial<AuthUser>) {
  const stored = window.localStorage.getItem(DEMO_USER_KEY);
  if (!stored) return;
  const updated = { ...JSON.parse(stored), ...partial };
  window.localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated));
}
