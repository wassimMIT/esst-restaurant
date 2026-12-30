# Security notes

## Browser security policy

The site defines a Content Security Policy (CSP) using an HTML meta element in `index.html`. It restricts scripts to the site itself and the pinned jsDelivr Supabase SDK, limits styles and fonts to the required Google Fonts origins, restricts network connections to Supabase, and disables plugin/object content.

The Supabase JavaScript SDK is pinned to version `2.118.0` and loaded with a SHA-384 Subresource Integrity (SRI) digest and anonymous CORS mode. When upgrading the SDK, update the exact version and recalculate/verify the SRI digest against the exact CDN file before deployment.

## GitHub Pages response-header limitation

GitHub Pages does not provide a repository setting or supported `_headers` file for arbitrary HTTP response headers. A meta CSP can apply the supported document policy, but it cannot set `X-Content-Type-Options: nosniff`. Adding an `http-equiv` meta tag for that header would not send the required HTTP response header and is not a valid fix.

To add `X-Content-Type-Options: nosniff`, serve the site through a hosting platform that supports custom response headers or place a correctly configured reverse proxy/CDN in front of the site. Verify the live response with browser developer tools or `curl -I` after changing hosting.
