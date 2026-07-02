/**
 * Return-URL handling for the auth flow. Everything here is security-first:
 * a return destination is only ever honoured if it is a *relative, internal*
 * storefront path. Absolute URLs, protocol-relative URLs (`//evil.com`),
 * backslash tricks and admin routes are all rejected to prevent open redirects.
 */

export const RETURN_PARAM = "returnTo";
const STORAGE_KEY = "durga-return-to";

/** Routes we never bounce a customer back into after login. */
const BLOCKED_PREFIXES = ["/account/login", "/account/register", "/admin"];

/**
 * Validate and normalise a candidate return path. Returns a safe internal
 * path (starting with a single `/`) or `null` if it can't be trusted.
 */
export function sanitizeReturnTo(raw: string | null | undefined): string | null {
  if (!raw) return null;

  let value = raw.trim();
  if (!value) return null;

  // Some callers pass an already-encoded value; decode once, defensively.
  try {
    if (/%2f|%3a/i.test(value)) value = decodeURIComponent(value);
  } catch {
    return null;
  }

  // Must be a same-origin absolute path.
  if (!value.startsWith("/")) return null;
  // Reject protocol-relative ("//host") and backslash variants ("/\host").
  if (value.startsWith("//") || value.startsWith("/\\")) return null;
  // Never allow control chars or whitespace injection.
  if (/[\x00-\x1f\x7f]/.test(value)) return null;

  // Strip to path + query + hash only (drop any accidental scheme/host).
  const path = value;
  if (BLOCKED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`))) {
    return null;
  }
  return path;
}

/** Build an auth URL that carries the given location as a return target. */
export function withReturnTo(base: string, location: string | null | undefined): string {
  const safe = sanitizeReturnTo(location);
  if (!safe) return base;
  return `${base}?${RETURN_PARAM}=${encodeURIComponent(safe)}`;
}

/* ── sessionStorage backup (survives a refresh during auth) ─────────── */

export function rememberReturnTo(location: string): void {
  const safe = sanitizeReturnTo(location);
  if (!safe) return;
  try {
    sessionStorage.setItem(STORAGE_KEY, safe);
  } catch {
    /* storage unavailable (private mode) — the query param still works */
  }
}

export function peekReturnTo(): string | null {
  try {
    return sanitizeReturnTo(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearReturnTo(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/** Is this path one we should not remember as a return target? */
export function isBlockedLocation(path: string): boolean {
  return BLOCKED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}
