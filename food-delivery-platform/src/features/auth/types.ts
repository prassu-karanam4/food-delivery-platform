export interface AuthUser {
  uid: string;
  phoneNumber: string;
  name: string | null;
  email: string | null;
  photoURL: string | null;
  isNewUser: boolean;
  language: string;
}

export type AuthStatus = "idle" | "checking" | "sending-otp" | "verifying-otp" | "authenticated" | "error";

export interface OtpSendResult {
  /** Opaque handle passed back into verifyOtp(). Real shape depends on the provider. */
  confirmationId: string;
  /** Only present in demo mode (no Firebase credentials configured) so the UI can show it. */
  demoCode?: string;
}
