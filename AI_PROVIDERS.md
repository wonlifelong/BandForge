# AI provider configuration

IELTSForge defaults to offline. Copy .env.example to .env and configure the Node backend. Never put a key in a VITE_ variable, browser storage, or repository. Start using npm start. Settings displays configured capabilities and per-browser-session estimated usage. Select Configured backend to use AI; each text, document excerpt, audio session or image action requires explicit consent.

| Provider | Text | Structured | STT | TTS | Realtime | Image |
|---|---|---|---|---|---|---|
| offline | no | no | no | no | no | no |
| mock | yes | yes | no | no | no | no |
| OpenAI | yes | yes | opt-in model | opt-in model | opt-in model | opt-in model |
| DeepSeek | yes | yes | no | no | no | no |
| custom | declared | declared | declared | declared | no | declared |

For OpenAI set AI_PROVIDER=openai, AI_API_KEY and AI_MODEL, and optionally the individual capability model variables. The server exchanges the Realtime SDP offer for an answer using the provider calls endpoint; long-lived credentials stay on the server. No client secret is needed for this server-mediated method. Browser WebRTC media goes directly to the configured OpenAI service after consent.

For DeepSeek set AI_PROVIDER=deepseek and AI_MODEL=deepseek-chat (or your supported text model). For custom endpoints set AI_PROVIDER=custom, AI_BASE_URL and AI_CAPABILITIES to available capabilities. Custom endpoints must use HTTPS or HTTP loopback. Image capability also requires IMAGE_MODEL; custom speech model variables should match the server. These adapters are implemented against OpenAI-compatible contracts; real provider availability and model support require user configuration. Server tests use stubbed responses.

Pricing variables are USD per million input/output tokens, USD per audio minute and USD per TTS character. Estimates use returned token counts when available, otherwise conservative character-based estimates. This is not billing. The session request cap is enforced locally in memory; the monetary cap rejects requests with unknown costs and blocks STT and Realtime, whose reliable advance usage cannot be enforced here. Realtime streaming usage after negotiation is unavailable. A new browser session or server restart resets the ledger. This is not an account-wide spending cap. Do not expose the service publicly.
## Pages pairing
The public Pages origin can connect to a user's loopback backend only when IELTSFORGE_PAIRING_TOKEN is set (minimum 24 characters) and the exact token is provided. Generate one locally, e.g. node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))". Store it in .env alongside the provider configuration, then restart the server. It is not a provider credential and is entered in Settings only for the current browser session. CORS is restricted to the deployed origin and pairing requires explicit matching token. The browser may prompt for local network access or disallow the connection; use the local app in that case. Same-origin Pages projects share the origin security boundary, so only use the account's trusted published content.
The hosted Pages browser checks are available through playwright.pages.config.ts. The isolated pages-pairing-smoke.mjs verifies a private token, an explicitly granted browser local-network permission, and a complete mock text response. Users must allow the local-network access prompt when required.
