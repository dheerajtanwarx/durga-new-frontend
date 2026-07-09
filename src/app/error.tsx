"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";

/**
 * Route-segment error boundary. Catches render/data errors thrown anywhere in
 * the storefront so a transient failure shows a recoverable message instead of
 * a blank crash. `reset` re-renders the failed segment.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    // Surface for whatever error tracker is wired up (Sentry, etc.).
    console.error("[storefront] route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-5">
      <div className="max-w-md text-center">
        <p className="text-[0.7rem] font-semibold uppercase tracking-label text-gold-deep">Something went wrong</p>
        <h1 className="display mt-4 text-[2rem] leading-tight text-charcoal sm:text-[2.4rem]">
          We hit a snag
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-charcoal-muted">
          Sorry — that didn’t load as expected. It’s usually temporary. You can try again, or head back to the
          homepage.
        </p>
        {error.digest && (
          <p className="mt-3 text-[0.7rem] text-charcoal-muted/70">Reference: {error.digest}</p>
        )}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button href="/" variant="outline">
            Back to home
          </Button>
        </div>
      </div>
    </div>
  );
}
