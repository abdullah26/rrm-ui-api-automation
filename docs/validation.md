# Validation

Validated locally on 27 November 2026 with Node.js 24 and the locked dependencies.

- `npm run typecheck`: passed.
- `npm run test:all`: 16 passed in 55.4 seconds, zero retries.
- UI: four scenarios each on Chromium, Firefox and WebKit.
- API: four independent scenarios, including owned-data/account cleanup.

An earlier combined run passed 15/16: product detail data arrived too late for its initial assertion window. Trace evidence led to an explicit bounded product-response synchronization step. The final complete rerun above passed. This is one clean final run, not a statistical reliability guarantee.

GitHub Actions status is available under the repository's Actions tab; local results do not certify a CI run. Public demo availability and database resets remain external limitations.
