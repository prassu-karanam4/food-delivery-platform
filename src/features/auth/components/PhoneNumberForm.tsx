"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { Phone } from "lucide-react";
import { Button } from "@/components/ui/Button";

const PHONE_REGEX = /^[6-9]\d{9}$/; // 10-digit Indian mobile number

interface PhoneNumberFormProps {
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (e164Phone: string) => void;
}

export function PhoneNumberForm({ isSubmitting, error, onSubmit }: PhoneNumberFormProps) {
  const [phone, setPhone] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = PHONE_REGEX.test(phone);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onSubmit(`+91${phone}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      <h1 className="font-display text-2xl font-bold text-dark">Log in or sign up</h1>
      <p className="mt-1.5 text-sm text-muted">
        We&apos;ll send a one-time code to verify your number.
      </p>

      <label htmlFor="phone" className="mb-1.5 mt-6 block text-sm font-medium text-dark">
        Mobile number
      </label>
      <div
        className={`flex items-center gap-2 rounded-xl border bg-surface px-3.5 py-3 transition-colors ${
          touched && !isValid ? "border-error" : "border-border focus-within:border-primary"
        }`}
      >
        <Phone className="h-4 w-4 shrink-0 text-muted" />
        <span className="text-sm font-medium text-dark">+91</span>
        <span className="h-4 w-px bg-border" />
        <input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98765 43210"
          value={phone}
          maxLength={10}
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
          onBlur={() => setTouched(true)}
          className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
        />
      </div>
      {touched && !isValid && (
        <p className="mt-1.5 text-xs text-error">Enter a valid 10-digit mobile number.</p>
      )}
      {error && <p className="mt-1.5 text-xs text-error">{error}</p>}

      <Button type="submit" fullWidth size="lg" className="mt-6" isLoading={isSubmitting} disabled={!isValid}>
        Send OTP
      </Button>

      <p className="mt-4 text-center text-xs text-muted">
        By continuing, you agree to our{" "}
        <a href="/terms" className="font-medium text-primary">
          Terms
        </a>{" "}
        and{" "}
        <a href="/privacy" className="font-medium text-primary">
          Privacy Policy
        </a>
        .
      </p>

      {/* Firebase's invisible reCAPTCHA mounts here when real credentials are configured */}
      <div id="recaptcha-container" />
    </form>
  );
}
