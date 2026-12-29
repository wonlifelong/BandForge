# AI provider configuration

BandForge defaults to offline. Copy .env.example to .env and configure the Node backend. Never put a key in a VITE_ variable, browser storage, or repository. Start using npm start. Settings displays configured capabilities and per-browser-session estimated usage. Select Configured backend to use AI; each text, document excerpt, audio session or image action requires explicit consent.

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
