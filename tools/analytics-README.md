# Optional Still Here statistics: Cloudflare Web Analytics

This version uses only Cloudflare's manual Web Analytics beacon and no Yandex code. `ENABLED` is true with the public site token supplied by the owner from the Cloudflare manual snippet. Visitor consent is still required on the published site. No private API key is configured. The snippet loads only after explicit visitor choice, and visitor preference is saved locally for 180 days. Refusing does not affect film, music, art or downloads. Embedded content is excluded to avoid counting the same page twice.

## Setup

1. In the owner's Cloudflare account, go to Web Analytics → Add a site. Choose the non-proxied hostname `stillherecore.github.io`. No DNS, migration, payment or proxy changes are needed. Copy the public `data-cf-beacon` Site token from Manage site, not a private Cloudflare API key.
2. Verify account and privacy/processing settings. The public site token is configured in `analytics.js`. To stop all future collection regardless of the user preference, set `ENABLED` to false and deploy. Review the current privacy notice and applicable data protection requirements; no legal exemption is inferred.
3. Test the live published Pages deployment in a fresh browser: no external beacon with default/refused choice; exactly one real `beacon.min.js` with consent; real provider response and reports in the owner account; refusal after reload stops future beacon requests. Keep existing no-referrer metadata; if the provider reports CORS failure, verify the cause before altering it.

The provider reports aggregate visits, views, pages, sources, country/device/browser and loading performance. It does not support custom click events, UTM parameters or heatmaps as of the official FAQ. Visits and views are not a count of individually identified people. Source metrics are incomplete when users decline, block scripts, or network delivery fails. This script does not add custom collection endpoints, relay payment fields, or use external advertising/session-replay tools.

Run `node --test tools/analytics.test.cjs` for isolated no-network fixture tests, and `node tools/build-films.mjs` to regenerate the watch/wallpaper pages. The redirect-only `/of-course/` is intentionally excluded. The real provider and final production dashboard must be verified separately.

Official docs: https://developers.cloudflare.com/web-analytics/get-started/ • https://developers.cloudflare.com/web-analytics/get-started/rum-beacon/ • https://developers.cloudflare.com/web-analytics/faq/
