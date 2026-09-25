"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Info, Lock, Mail, UtensilsCrossed } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { vendorLoginThunk, clearVendorAuthError } from "@/features/vendor/vendorAuthSlice";

export default function VendorLoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, status, error, hasHydrated } = useAppSelector((s) => s.vendorAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (hasHydrated && user) router.replace("/restaurant");
  }, [hasHydrated, user, router]);

  useEffect(() => {
    dispatch(clearVendorAuthError());
  }, [dispatch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(vendorLoginThunk({ email, password })).then((action) => {
      if (vendorLoginThunk.fulfilled.match(action)) router.replace("/restaurant");
    });
  };

  return (
    <Container size="sm" className="flex min-h-screen items-center justify-center py-12">
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white">
          <UtensilsCrossed className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-dark">Partner Hub</h1>
        <p className="mt-1.5 text-sm text-muted">Sign in to manage your restaurant on FastBite.</p>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Demo mode — any email and a password of 6+ characters signs you in as the owner of
            Spice Route Kitchen.
          </span>
        </div>

        <label htmlFor="email" className="mb-1.5 mt-5 block text-sm font-medium text-dark">
          Email
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-3 focus-within:border-primary">
          <Mail className="h-4 w-4 shrink-0 text-muted" />
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="owner@restaurant.com"
            className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
          />
        </div>

        <label htmlFor="password" className="mb-1.5 mt-4 block text-sm font-medium text-dark">
          Password
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-3 focus-within:border-primary">
          <Lock className="h-4 w-4 shrink-0 text-muted" />
          <input
            id="password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-transparent text-sm text-dark outline-none placeholder:text-muted"
          />
        </div>

        {error && <p className="mt-2 text-xs text-error">{error}</p>}

        <Button type="submit" fullWidth size="lg" className="mt-6" isLoading={status === "loading"}>
          Sign in
        </Button>
      </form>
    </Container>
  );
}
