"use client";

import { useCallback } from "react";
import { useSearchParams } from "next/navigation";
import { RETURN_PARAM, peekReturnTo, sanitizeReturnTo } from "@/lib/auth-return";

/**
 * Resolves where to send a user after authentication.
 *
 * Priority:
 *   1. An explicit, sanitized `?returnTo=` query param (deep links / CTAs).
 *   2. The location remembered by AuthRedirectProvider (their last page).
 *   3. The caller-provided fallback (default `/account`).
 *
 * Must be used inside a <Suspense> boundary because it reads search params.
 */
export function useReturnTo() {
  const searchParams = useSearchParams();
  const explicit = sanitizeReturnTo(searchParams.get(RETURN_PARAM));

  const resolveTarget = useCallback(
    (fallback = "/account") => explicit ?? peekReturnTo() ?? fallback,
    [explicit],
  );

  return { explicit, resolveTarget };
}
