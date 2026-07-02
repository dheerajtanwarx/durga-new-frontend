# Backend

The backend is a **separate Express + MongoDB service**, not part of this Next.js
app. It lives in a sibling folder: **`../backend`** (see its `README.md`).

## Running locally

1. Start the API (in `../backend`): `npm run dev` → http://localhost:4000
2. Start this storefront: `npm run dev` → http://localhost:3000

The API must be running for the storefront to load products and for
checkout / account / admin to work.

## How this app talks to the API

- `src/lib/api.ts` is the single integration point.
  - `API_BASE` comes from `NEXT_PUBLIC_API_URL` (`.env.local`).
  - Server components (home, shop, category, product) call `fetchProducts` /
    `fetchProduct` / `fetchRelated`, cached with ISR (`revalidate = 300`).
  - Client code (checkout, account, admin) uses `apiFetch` / `apiJSON`, which
    always send `credentials: "include"` so the API's session cookie is included.
- Auth is **client-guarded** on this side (the API's httpOnly cookie lives on the
  API origin, so Next middleware/RSC can't read it):
  - `/admin/*` — the panel layout calls `GET /api/admin/me` and redirects to
    `/admin/login` if not authenticated.
  - `/account` — loads `GET /api/auth/me` client-side and redirects to
    `/account/login` if signed out.

## Env (`.env.local`)

```
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_WHATSAPP_NUMBER=919000000000
```

In production, point `NEXT_PUBLIC_API_URL` at the deployed API. If the API is on a
different site (not a subdomain of the storefront), set `COOKIE_SAMESITE=none` and
`COOKIE_SECURE=true` on the API so the session cookie is sent cross-site.
