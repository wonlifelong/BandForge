# IELTSForge

Independent, MIT-licensed local-first IELTS preparation workspace. Includes a resource library, four skill modules, vocabulary FSRS review, mistake notebook, adaptive plan, analytics and AI tutor. Original demo content only. No official affiliation. AI band scores are unofficial estimates.

## Run locally

Requires Node.js 24+ and npm.

- npm ci
- npm run build
- npm start

Open http://127.0.0.1:8787. For development use npm run dev. The default provider is offline; browser mock practice is available without credentials. Configure optional server-side BYOK using .env.example and AI_PROVIDERS.md.

## Verification

npm run lint, npm run typecheck, npm test, npm run test:integration, npm run e2e, npm run build. Playwright uses Microsoft Edge.

## Documentation

- README.zh-CN.md
- ARCHITECTURE.md
- INSTALLATION.md
- SELF_HOSTING.md
- AI_PROVIDERS.md
- LEARNING_MEMORY.md
- CONTRIBUTING.md
- PRIVACY.md
- SECURITY.md
- COPYRIGHT.md
- ENGINEERING_REVIEW.md
## Production browser verification
After building, run npm run e2e:production against the actual Node production server. Windows users can double-click start-ieltsforge.cmd to start the local app; keep the terminal open.
## GitHub Pages
Public web app: https://wonlifelong.github.io/IELTSForge/. The Pages build uses /IELTSForge/ and a scope-relative service worker. IndexedDB belongs to the browser origin; Pages and local data are separate and may be migrated with backups. The static site defaults to offline mock practice. Optional local AI pairing requires a locally running server, a private IELTSFORGE_PAIRING_TOKEN in .env, and explicit configuration in Settings. Browser local-network permissions may be required. Provider keys remain server-side. See AI_PROVIDERS.md.
## Name change and compatibility
The project was previously called BandForge. IELTSForge uses the same IndexedDB database, schema, and backup format on the same GitHub Pages origin. Existing records remain readable at https://wonlifelong.github.io/IELTSForge/ in the same browser profile. Localhost records remain unchanged. Old back-up files and the previous Windows launcher remain compatible. The backend accepts previous BANDFORGE_PAIRING_TOKEN and BANDFORGE_ORIGINS environment names as aliases. The browser may require local-network permission again depending on its settings.
