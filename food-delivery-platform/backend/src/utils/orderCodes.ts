import crypto from "crypto";

export function generateDeliveryOtp(): string {
  return crypto.randomInt(1000, 10000).toString();
}

export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = crypto.randomInt(1000, 9999);
  return `FB${datePart}${randomPart}`;
}
