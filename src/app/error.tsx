"use client";

import { useEffect } from "react";
import { Container } from "@/components/ui/Container";
import { ErrorState } from "@/components/ui/StateMessage";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Centralized error logging hook — wire up to Sentry/monitoring in Phase 10.
    console.error(error);
  }, [error]);

  return (
    <Container size="sm" className="py-16">
      <ErrorState
        title="This page hit a snag"
        description="Something on our end didn't load correctly. Retrying usually fixes it."
        actionLabel="Try again"
        onAction={reset}
      />
    </Container>
  );
}
