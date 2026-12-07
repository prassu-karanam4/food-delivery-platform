"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bike, Info, Phone } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { sendDeliveryOtpThunk, verifyDeliveryOtpThunk } from "@/features/delivery/deliverySlice";

const PHONE_REGEX = /^[6-9]\d{9}$/;

export default function DeliveryLoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, hasHydrated, status, error, pendingPhoneNumber, demoCode } = useAppSelector((s) => s.delivery);

  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");

  useEffect(() => {
    if (hasHydrated && user) router.replace("/delivery-partner");
  }, [hasHydrated, user, router]);

  const handlePhoneSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!PHONE_REGEX.test(phone)) return;
    dispatch(sendDeliveryOtpThunk(`+91${phone}`)).then((action) => {
      if (sendDeliveryOtpThunk.fulfilled.match(action)) setStep("otp");
    });
  };

  const handleOtpSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pendingPhoneNumber) return;
    dispatch(verifyDeliveryOtpThunk({ phoneNumber: pendingPhoneNumber, code })).then((action) => {
      if (verifyDeliveryOtpThunk.fulfilled.match(action)) router.replace("/delivery-partner");
    });
  };

  return (
    <Container size="sm" className="flex min-h-screen items-center justify-center py-12">
      <div className="w-full max-w-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white">
          <Bike className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-dark">Delivery Partner</h1>
        <p className="mt-1.5 text-sm text-muted">Sign in to start accepting deliveries.</p>

        {step === "phone" ? (
          <form onSubmit={handlePhoneSubmit} className="mt-5">
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-dark">
              Mobile number
            </label>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-3 focus-within:border-primary">
              <Phone className="h-4 w-4 shrink-0 text-muted" />
              <span className="text-sm font-medium text-dark">+91</span>
              <span className="h-4 w-px bg-border" />
              <input
                id="phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="98765 43210"
                className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
              />
            </div>
            {error && <p className="mt-2 text-xs text-error">{error}</p>}
            <Button
              type="submit"
              fullWidth
              size="lg"
              className="mt-5"
              isLoading={status === "sending-otp"}
              disabled={!PHONE_REGEX.test(phone)}
            >
              Send OTP
            </Button>
          </form>
        ) : (
          <form onSubmit={handleOtpSubmit} className="mt-5">
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="mb-4 flex items-center gap-1 text-sm font-medium text-muted hover:text-dark"
            >
              <ArrowLeft className="h-4 w-4" /> Change number
            </button>

            {demoCode && (
              <div className="mb-4 flex items-start gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  Demo mode — use code <strong>{demoCode}</strong>.
                </span>
              </div>
            )}

            <label htmlFor="otp" className="mb-1.5 block text-sm font-medium text-dark">
              Enter OTP
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="6-digit code"
              className="w-full rounded-xl border border-border bg-surface px-3.5 py-3 text-center text-lg font-semibold tracking-widest text-dark outline-none focus:border-primary placeholder:text-sm placeholder:font-normal placeholder:tracking-normal placeholder:text-muted"
            />
            {error && <p className="mt-2 text-xs text-error">{error}</p>}
            <Button
              type="submit"
              fullWidth
              size="lg"
              className="mt-5"
              isLoading={status === "verifying-otp"}
              disabled={code.length !== 6}
            >
              Verify &amp; continue
            </Button>
          </form>
        )}
      </div>
    </Container>
  );
}
