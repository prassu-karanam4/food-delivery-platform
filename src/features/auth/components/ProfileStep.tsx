"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { UserRound } from "lucide-react";
import { Button } from "@/components/ui/Button";

interface ProfileStepProps {
  isSubmitting: boolean;
  onContinue: (name: string) => void;
}

export function ProfileStep({ isSubmitting, onContinue }: ProfileStepProps) {
  const [name, setName] = useState("");
  const [touched, setTouched] = useState(false);
  const isValid = name.trim().length >= 2;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isValid) return;
    onContinue(name.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-sm">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <UserRound className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold text-dark">What should we call you?</h1>
      <p className="mt-1.5 text-sm text-muted">This is how you&apos;ll appear on your orders.</p>

      <label htmlFor="name" className="mb-1.5 mt-6 block text-sm font-medium text-dark">
        Full name
      </label>
      <input
        id="name"
        type="text"
        autoComplete="name"
        placeholder="e.g. Priya Sharma"
        value={name}
        onChange={(e) => setName(e.target.value)}
        onBlur={() => setTouched(true)}
        className={`w-full rounded-xl border bg-surface px-3.5 py-3 text-sm text-dark outline-none placeholder:text-muted ${
          touched && !isValid ? "border-error" : "border-border focus:border-primary"
        }`}
      />
      {touched && !isValid && <p className="mt-1.5 text-xs text-error">Enter at least 2 characters.</p>}

      <Button type="submit" fullWidth size="lg" className="mt-6" isLoading={isSubmitting} disabled={!isValid}>
        Continue
      </Button>
    </form>
  );
}
