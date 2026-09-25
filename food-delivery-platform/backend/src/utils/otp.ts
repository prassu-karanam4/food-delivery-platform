import crypto from "crypto";
import { redis } from "@/config/redis";

const OTP_TTL_SECONDS = 5 * 60;
const OTP_LENGTH = 6;

export function generateOtp(): string {
  const max = 10 ** OTP_LENGTH;
  return crypto.randomInt(0, max).toString().padStart(OTP_LENGTH, "0");
}

function otpKey(phoneNumber: string) {
  return `otp:${phoneNumber}`;
}

export async function storeOtp(phoneNumber: string, otp: string): Promise<void> {
  await redis.set(otpKey(phoneNumber), otp, "EX", OTP_TTL_SECONDS);
}

export async function verifyOtp(phoneNumber: string, otp: string): Promise<boolean> {
  const stored = await redis.get(otpKey(phoneNumber));
  if (!stored || stored !== otp) return false;
  await redis.del(otpKey(phoneNumber));
  return true;
}
