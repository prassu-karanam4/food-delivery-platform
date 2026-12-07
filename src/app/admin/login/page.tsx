"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Info, Lock, Mail, ShieldCheck } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useAppDispatch, useAppSelector } from "@/hooks/useAppStore";
import { adminLoginThunk, clearAdminAuthError } from "@/features/admin/adminAuthSlice";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from "@/services/admin-auth.service";

export default function AdminLoginPage() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { user, status, error, hasHydrated } = useAppSelector((s) => s.adminAuth);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (hasHydrated && user) router.replace("/admin");
  }, [hasHydrated, user, router]);

  useEffect(() => {
    dispatch(clearAdminAuthError());
  }, [dispatch]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatch(adminLoginThunk({ email, password })).then((action) => {
      if (adminLoginThunk.fulfilled.match(action)) router.replace("/admin");
    });
  };

  return (
    <Container size="sm" className="flex min-h-screen items-center justify-center py-12">
      <form onSubmit={handleSubmit} className="w-full max-w-sm">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-brand text-white">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-display text-2xl font-bold text-dark">Admin Console</h1>
        <p className="mt-1.5 text-sm text-muted">Restricted access — platform administrators only.</p>

        <div className="mt-4 flex items-start gap-2 rounded-xl bg-primary-light px-3.5 py-2.5 text-xs text-primary">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Demo credentials: <strong>{DEMO_ADMIN_EMAIL}</strong> / <strong>{DEMO_ADMIN_PASSWORD}</strong>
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
            placeholder={DEMO_ADMIN_EMAIL}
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
