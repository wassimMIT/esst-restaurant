# Security notes

## Hosting and response headers

The production site is hosted on Cloudflare Pages at `https://esst-restaurant-pages.pages.dev`. The repository's `_headers` file configures security response headers for the deployed site.

The live production response was checked with `curl -I` and returned HTTP 200 with these headers:

- `Strict-Transport-Security: max-age=31536000`
- `Content-Security-Policy` (see policy below)
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`

Recheck the live response after hosting or header changes. The `_headers` file is supported by Cloudflare Pages; do not rely on it if moving the site to a different hosting provider without confirming that provider's response-header support.

## Content Security Policy

The production CSP is:

```
default-src 'self';
script-src 'self' https://cdn.jsdelivr.net;
script-src-attr 'none';
style-src 'self' https://fonts.googleapis.com;
style-src-attr 'unsafe-inline';
font-src 'self' https://fonts.gstatic.com data:;
img-src 'self' data: blob: https://images.unsplash.com https://*.supabase.co;
connect-src 'self' https://*.supabase.co wss://*.supabase.co;
frame-src 'none';
frame-ancestors 'none';
object-src 'none';
base-uri 'self';
form-action 'self';
upgrade-insecure-requests
```

The policy allows the pinned Supabase JavaScript SDK from jsDelivr, the required Google Fonts origins, Supabase connections, and the image origins used by the site. Inline script attributes are blocked. Inline style attributes remain allowed for the current interface.

The Supabase JavaScript SDK is pinned to version `2.118.0` and loaded with a SHA-384 Subresource Integrity (SRI) digest and anonymous CORS mode. When upgrading the SDK, update the exact version and recalculate/verify the SRI digest against the exact CDN file before deployment.

## Supabase access controls

The application uses Supabase Auth and row-level security (RLS) on its application tables. Public users can read active menu categories and available menu items. User-specific profile and order access is restricted by policies, and administrative writes require the admin role. The order-placement RPC validates the authenticated user and derives item prices from database records rather than trusting prices supplied by the browser.

The `menu-photos` storage bucket serves public menu images; upload and modification operations are restricted by storage policies to administrators.

Security Advisor currently reports that leaked-password protection is disabled and flags authenticated execution on three SECURITY DEFINER functions. Review these findings when the Supabase plan and application requirements permit. Do not remove authenticated execute permissions from application RPCs or role-checking helpers without first validating their callers and access controls.
