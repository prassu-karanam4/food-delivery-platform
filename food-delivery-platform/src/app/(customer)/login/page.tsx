"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { PageLoader } from "@/components/ui/Loading";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import {
  sendOtpThunk,
  resendOtpThunk,
  verifyOtpThunk,
  setLanguage,
  updateProfile,
  resetAuthFlow,
  clearAuthError,
} from "@/features/auth/authSlice";
import { addAddress } from "@/features/location/locationSlice";
import { updateDemoUserProfile } from "@/services/auth.service";
import { PhoneNumberForm } from "@/features/auth/components/PhoneNumberForm";
import { OtpForm } from "@/features/auth/components/OtpForm";
import { LanguageStep } from "@/features/auth/components/LanguageStep";
import { ProfileStep } from "@/features/auth/components/ProfileStep";
import { LocationPermissionStep } from "@/features/location/components/LocationPermissionStep";
import { AddressForm } from "@/features/location/components/AddressForm";
import type { Address } from "@/features/location/types";

type Step = "phone" | "otp" | "language" | "profile" | "location" | "address";

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading..." />}>
      <LoginWizard />
    </Suspense>
  );
}

function LoginWizard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();

  const [step, setStep] = useState<Step>("phone");
  const auth = useAppSelector((s) => s.auth);
  const coordinates = useAppSelector((s) => s.location.currentCoordinates);

  const redirectTo = searchParams.get("redirect") || "/";

  // Already signed in — bounce to the intended destination.
  useEffect(() => {
    if (auth.hasHydrated && auth.user) {
      router.replace(redirectTo);
    }
  }, [auth.hasHydrated, auth.user, redirectTo, router]);

  // Reset any leftover wizard state when arriving fresh at /login.
  useEffect(() => {
    dispatch(resetAuthFlow());
  }, [dispatch]);

  const handlePhoneSubmit = (e164Phone: string) => {
    dispatch(sendOtpThunk(e164Phone)).then((action) => {
      if (sendOtpThunk.fulfilled.match(action)) setStep("otp");
    });
  };

  const handleVerifyOtp = (code: string) => {
    if (!auth.confirmationId) return;
    dispatch(verifyOtpThunk({ confirmationId: auth.confirmationId, code })).then((action) => {
      if (verifyOtpThunk.fulfilled.match(action)) {
        setStep(action.payload.isNewUser ? "language" : "location");
      }
    });
  };

  const handleResend = () => {
    if (auth.pendingPhoneNumber) dispatch(resendOtpThunk(auth.pendingPhoneNumber));
  };

  const handleLanguageContinue = (languageCode: string) => {
    dispatch(setLanguage(languageCode));
    updateDemoUserProfile({ language: languageCode });
    setStep("profile");
  };

  const handleProfileContinue = (name: string) => {
    dispatch(updateProfile({ name }));
    updateDemoUserProfile({ name });
    setStep("location");
  };

  const handleUseCurrentLocation = useCallback(() => {
    setStep("address");
  }, []);

  const handleAddressSubmit = (address: Omit<Address, "id">) => {
    dispatch(addAddress({ ...address, id: crypto.randomUUID() }));
    router.replace(redirectTo);
  };

  return (
    <Container size="sm" className="flex min-h-[calc(100vh-4rem)] items-center justify-center py-12">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -12 }}
          transition={{ duration: 0.2 }}
          className="flex w-full justify-center"
        >
          {step === "phone" && (
            <PhoneNumberForm
              isSubmitting={auth.status === "sending-otp"}
              error={auth.status === "error" ? auth.error : null}
              onSubmit={handlePhoneSubmit}
            />
          )}

          {step === "otp" && auth.pendingPhoneNumber && (
            <OtpForm
              phoneNumber={auth.pendingPhoneNumber}
              isVerifying={auth.status === "verifying-otp"}
              error={auth.status === "error" ? auth.error : null}
              demoCode={auth.demoCode}
              resendAvailableAt={auth.resendAvailableAt}
              onVerify={handleVerifyOtp}
              onResend={handleResend}
              onChangeNumber={() => {
                dispatch(clearAuthError());
                setStep("phone");
              }}
            />
          )}

          {step === "language" && <LanguageStep onContinue={handleLanguageContinue} />}

          {step === "profile" && (
            <ProfileStep isSubmitting={false} onContinue={handleProfileContinue} />
          )}

          {step === "location" && (
            <LocationPermissionStep
              onUseCurrentLocation={handleUseCurrentLocation}
              onEnterManually={() => setStep("address")}
            />
          )}

          {step === "address" && (
            <AddressForm coordinates={coordinates} isSubmitting={false} onSubmit={handleAddressSubmit} />
          )}
        </motion.div>
      </AnimatePresence>
    </Container>
  );
}
