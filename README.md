# QuantKit

Install the web app from https://quantkit-practice.vercel.app in Chrome or Safari. Continue with ChatGPT using the owner's linked Google account.

Run with Node 24. Run `npm test` to build and run the test suite. Vercel builds via scripts/vercel.mjs. The private ChatGPT Site uses scripts/build.mjs with its own .openai/hosting.json and D1 binding DB.

Both hosts require QUANTKIT_SESSION_KEY, QUANTKIT_DB_URL, QUANTKIT_DB_KEY and QUANTKIT_PUBLISHABLE_KEY in their secret stores. Vercel also needs QUANTKIT_OWNER (email). Use independent random keys for signing and database access. The existing database is provisioned. For a fresh database only, replace REPLACE_WITH_SHA256_HEX in database.sql with the hex SHA-256 digest of the DB key and run the migration. Update the fixed domains on both hosts if moving.

The private Site signs short-lived browser-bound grants. Supabase stores progress with revision checks and imports existing D1 data on first read. Keep both deployments active.
