# Self-hosting

This is a loopback-only single-user application. Use Node 24+, npm ci, npm run build and npm start. Set local .env values using .env.example. Keep the file restricted to your OS account and exclude it from version control. Do not forward port 8787 to a public interface; network hosting requires additional authentication, TLS, multi-user isolation and authorization. Browser IndexedDB is origin-specific; export library backups before switching origins or clearing site data. Provider usage estimates reset on new sessions and server restarts.
