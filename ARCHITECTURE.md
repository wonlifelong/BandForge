# Architecture

React/TypeScript strict-mode views use Zustand and a versioned Dexie IndexedDB snapshot. Local blobs support PDF.js, Mammoth raw DOCX text extraction and native browser audio. Resource signature/size checks precede hashing and import. Learning modules keep source-linked attempts, transcript provenance and review logs. FSRS is provided by ts-fsrs.

Client provider requests use provider.ts and a per-page session ID. Node server.mjs checks origin, host, content type and size, then routes to ai-provider.mjs. The provider service selects capabilities from trusted environment configuration, validates tasks and outputs, applies request limits and cost reservations, and implements OpenAI, DeepSeek text, declared compatible endpoints, mock and offline adapters. No long-lived key reaches the client. Real-time audio uses server-mediated SDP negotiation, with browser WebRTC media direct to OpenAI. Real-time usage is not fully observable.

The service worker caches static same-origin assets, excludes APIs and serves visited assets offline. The current storage snapshot and full-file SHA-256 impose memory overhead on large libraries. Future storage migrations should split resources and records into individual tables.

See SECURITY.md, AI_PROVIDERS.md and LEARNING_MEMORY.md.
