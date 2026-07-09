"use client";

import { useEffect } from "react";
import "./globals.css";

/**
 * Last-resort boundary: catches errors thrown in the root layout itself (where
 * the normal error.tsx can't reach). It must render its own <html>/<body>.
 * Kept dependency-free — no providers, no router — so it renders even when the
 * app shell is broken.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[storefront] fatal error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-dvh bg-ivory text-charcoal">
        <div className="flex min-h-dvh items-center justify-center px-5">
          <div className="max-w-md text-center">
            <h1 className="font-display text-3xl leading-tight">Something went wrong</h1>
            <p className="mt-4 text-sm leading-relaxed text-charcoal/70">
              We’re sorry — the page failed to load. Please try again in a moment.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={reset}
                className="inline-flex h-12 items-center justify-center rounded-none bg-burgundy px-7 text-[0.82rem] font-medium text-ivory transition-colors hover:bg-burgundy-deep"
              >
                Try again
              </button>
              <a
                href="/"
                className="inline-flex h-12 items-center justify-center border border-charcoal/25 px-7 text-[0.82rem] font-medium text-charcoal transition-colors hover:border-burgundy hover:text-burgundy"
              >
                Back to home
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
