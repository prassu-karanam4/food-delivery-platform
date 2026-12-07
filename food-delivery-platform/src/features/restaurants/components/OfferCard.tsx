"use client";

import { useState } from "react";
import { Check, Copy, Ticket } from "lucide-react";
import { Card } from "@/components/ui/Card";
import type { Offer } from "@/features/restaurants/types";

export function OfferCard({ offer }: { offer: Offer }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(offer.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable — silently ignore, the code is still visible.
    }
  };

  return (
    <Card hoverable className="flex min-w-[260px] items-center gap-3 bg-gradient-brand text-white sm:min-w-0">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
        <Ticket className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{offer.title}</p>
        <p className="truncate text-xs text-white/85">{offer.description}</p>
      </div>
      <button
        onClick={handleCopy}
        className="flex shrink-0 items-center gap-1 rounded-lg border border-dashed border-white/50 px-2 py-1 text-xs font-bold"
      >
        {offer.code}
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </Card>
  );
}
