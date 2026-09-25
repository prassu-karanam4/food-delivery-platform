"use client";

import { Check, Languages } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "ta", label: "Tamil", native: "தமிழ்" },
  { code: "kn", label: "Kannada", native: "ಕನ್ನಡ" },
  { code: "bn", label: "Bengali", native: "বাংলা" },
];

interface LanguageStepProps {
  onContinue: (languageCode: string) => void;
}

export function LanguageStep({ onContinue }: LanguageStepProps) {
  const [selected, setSelected] = useState("en");

  return (
    <div className="w-full max-w-sm">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
        <Languages className="h-6 w-6" />
      </span>
      <h1 className="mt-4 font-display text-2xl font-bold text-dark">Choose your language</h1>
      <p className="mt-1.5 text-sm text-muted">You can change this anytime from your profile.</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {LANGUAGES.map((lang) => {
          const isSelected = selected === lang.code;
          return (
            <Card
              key={lang.code}
              onClick={() => setSelected(lang.code)}
              className={cn(
                "flex cursor-pointer items-center justify-between py-3.5 transition-colors",
                isSelected && "border-primary bg-primary-light"
              )}
            >
              <div>
                <p className="text-sm font-semibold text-dark">{lang.native}</p>
                <p className="text-xs text-muted">{lang.label}</p>
              </div>
              {isSelected && <Check className="h-4 w-4 shrink-0 text-primary" />}
            </Card>
          );
        })}
      </div>

      <Button fullWidth size="lg" className="mt-6" onClick={() => onContinue(selected)}>
        Continue
      </Button>
    </div>
  );
}
