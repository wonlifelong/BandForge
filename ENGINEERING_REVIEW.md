# Engineering review

## Implemented and locally verified
- Capability-specific server adapters with offline/mock defaults, OpenAI/DeepSeek/custom configuration and structured input/output validation.
- Origin/host checks, server-only BYOK, bounded API requests, no-store, security headers, safe text rendering and generic errors.
- Per-session usage summaries, configurable costs and request/estimated monetary caps. Unknown costs are shown as unavailable; monetary caps block unmetered realtime or STT.
- Resource signature and size validation; local IndexedDB persistence; backups; FSRS; cross-module practice flows.
- Accessibility smoke check, mobile library navigation, offline mock workflow and deletion tests.

## Partial or unverified
- Real OpenAI, DeepSeek and custom endpoints, STT/TTS, image and realtime negotiation have no live credentials in this test run. Provider integration uses mock HTTP responses.
- Realtime direct media has no reliable server-side billing meter. Session limits reset on refresh or server restart and estimates are not billing.
- Document prompt injection is mitigated by data isolation, instructions and validation; not eliminated. No authenticated multi-user deployment or security penetration test.
- PDF text selection/highlight alignment, OCR, DOCX conversion/export, real microphone, audio codecs and image responses need dedicated browser fixtures. OCR remains absent.
- Backup validation checks core format and resource metadata, but arbitrary nested records and pathological archive contents need stronger schema validation and limits. Large-resource signature test is not a memory/performance benchmark.
- PWA shell cache works for previously fetched assets; full cold-offline training and update lifecycle need broader tests.
- UI localization is partial. Reading/Listening mock examination constraints are client-side. Speaking fluency and pronunciation measurement are unavailable without validated audio evidence. Writing feedback is text guidance; no calibrated band score. Study history timestamps and measured accuracy are separate from self-report.
- Accessibility smoke covers one mobile page, not a complete WCAG audit.

## Review priorities
1. Add fixture-based real-media and authenticated provider contract tests with user-configured credentials; validate Realtime lifecycle and usage.
2. Implement robust media/document parsing limits, full backup schema and per-record IndexedDB migration.
3. Test every route, control, keyboard behavior, screen reader interaction, mobile viewport and offline install/update path.
4. Finish writing assessment schema, complete Chinese translation, and add validated acoustic measurements only when provider evidence supports them.
5. Add durable usage ledger, account-level budgets and authentication before any network-hosted deployment.

No deployment, publishing or merge was performed.
## Final verification

- ESLint: passed, zero warnings.
- Strict TypeScript: passed.
- Vitest 5.1.2: 26/26.
- Node HTTP/provider integration: 7/7.
- Playwright Edge: 9/9 (includes mobile library axe WCAG 2 A/AA smoke, offline mock and local memory deletion).
- Vite production build: passed; entry chunk ~503 kB minified, warning above default 500 kB threshold.
- Production Node startup smoke: passed; static HTML, offline status, missing route.
- npm audit: initially flagged critical development-only Vitest/Tinypool advisories. Upgraded Vitest to 5.1.2 and reran all checks. Final full dependency audit reported zero known vulnerabilities. This is an advisory snapshot, not a security guarantee.
- Playwright uses Vite with backend intentionally unavailable for offline checks, so a status-proxy connection refusal was observed and handled by the UI.
## GitHub Pages release verification
Public HTTPS URL: https://wonlifelong.github.io/BandForge/. Deploy run 52576066445 completed successfully for c1a2af2. Live-browser suite: 11/11, including real PDF rendering, bookmark persistence, backup download/delete/restore, all existing module flows, mobile accessibility smoke, actual network-offline reload and offline FSRS review. A separate isolated browser with explicit loopback-network permission successfully connected to a token-protected local Mock provider and received text feedback. Initial headless pairing correctly failed when the browser denied local-network access; users must grant this permission where prompted. No live paid provider credentials were used. Local/server and hosted IndexedDB origins are separate. Local private backend CORS requires exact Pages origin and pairing token; the full Node integration suite is 8/8.
