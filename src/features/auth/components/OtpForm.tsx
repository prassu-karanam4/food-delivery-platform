"use client";

import { useEffect, useRef, useState } from "react";
import type { ClipboardEvent, KeyboardEvent } from "react";
import { ArrowLeft, Info } from "lucide-react";
import { Button } from "@/components/ui/Button";

const OTP_LENGTH = 6;

interface OtpFormProps {
  phoneNumber: string;
  isVerifying: boolean;
  error: string | null;
  demoCode: string | null;
  resendAvailableAt: number | null;
  onVerify: (code: string) => void;
  onResend: () => void;
  onChangeNumber: () => void;
}

export function OtpForm({
  phoneNumber,
  isVerifying,
  error,
  demoCode,
  resendAvailableAt,
  onVerify,
  onResend,
  onChangeNumber,
}: OtpFormProps) {
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [secondsLeft, setSecondsLeft] = useState(0);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  // OTP resend countdown timer
  useEffect(() => {
    if (!resendAvailableAt) return;
    const tick = () => setSecondsLeft(Math.max(0, Math.ceil((resendAvailableAt - Date.now()) / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [resendAvailableAt]);

  const updateDigit = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return;
    const next = [...digits];
    next[index] = value;
    setDigits(next);

    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    const code = next.join("");
    if (code.length === OTP_LENGTH && next.every(Boolean)) {
      onVerify(code);
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    const next = Array(OTP_LENGTH).fill("");
    pasted.split("").forEach((d, i) => (next[i] = d));
    setDigits(next);
    if (pasted.length === OTP_LENGTH) onVerify(pasted);
    else inputRefs.current[pasted.length]?.focus();
  };

  return (
    <div className="w-full max-w-sm">
      <button
        onClick={onChangeNumber}
        className="mb-4 flex items-center gap-1 text-sm font-medium text-muted hover:text-dark"
      >
        <ArrowLeft className="h-4 w-4" /> Change number
      </button>

      <h1 className="font-display text-2xl font-bold text-dark">Enter the code</h1>
      <p className="mt-1.5 text-sm text-muted">
        We sent a 6-digit code to <span className="font-medium text-dark">{phoneNumber}</span>
      </p>

      {demoCode && (
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Demo mode — Firebase isn&apos;t configured yet, so no SMS is sent. Use code{" "}
            <strong>{demoCode}</strong>.
          </span>
        </div>
      )}

      <div className="mt-6 flex justify-between gap-2">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => {
              inputRefs.current[i] = el;
            }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => updateDigit(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            onPaste={handlePaste}
            className="h-12 w-11 rounded-xl border border-border bg-surface text-center text-lg font-semibold text-dark outline-none focus:border-primary sm:h-14 sm:w-12"
            aria-label={`Digit ${i + 1}`}
          />
        ))}
      </div>

      {error && <p className="mt-3 text-xs text-error">{error}</p>}

      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-muted">Didn&apos;t get a code?</span>
        {secondsLeft > 0 ? (
          <span className="font-medium text-muted">Resend in {secondsLeft}s</span>
        ) : (
          <button onClick={onResend} className="font-semibold text-primary">
            Resend OTP
          </button>
        )}
      </div>

      <Button
        fullWidth
        size="lg"
        className="mt-6"
        isLoading={isVerifying}
        disabled={digits.some((d) => !d)}
        onClick={() => onVerify(digits.join(""))}
      >
        Verify &amp; continue
      </Button>
    </div>
  );
}
