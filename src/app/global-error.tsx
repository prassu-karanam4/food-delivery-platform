"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#F8FAFC] px-6 text-center font-sans">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FEE2E2] text-[#DC2626]">
          !
        </div>
        <h1 className="text-xl font-bold text-[#111827]">The app hit an unexpected error</h1>
        <p className="max-w-sm text-sm text-[#6B7280]">
          We couldn&apos;t load FastBite right now. Reloading usually resolves this.
        </p>
        <button
          onClick={reset}
          className="rounded-xl bg-[#FF5A1F] px-5 py-2.5 text-sm font-semibold text-white"
        >
          Reload app
        </button>
      </body>
    </html>
  );
}
