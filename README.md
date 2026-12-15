# QuantKit

Open https://quantkit-practice.vercel.app to practise as a guest. Choose EN in the header for Hindi, Tamil or Telugu. Location is opt-in and only used locally for a rough language suggestion. Practice sets are separate by language. Timed quizzes retain their original question language.

Use Node 24 and run `npm test`. Vercel builds with scripts/vercel.mjs. The legacy private Sites build uses scripts/build.mjs and its separate hosting configuration.

For optional Google Identity Services, create a Google OAuth Web client with https://quantkit-practice.vercel.app as an authorized JavaScript origin. Set GOOGLE_CLIENT_ID on Vercel and redeploy. No client secret is required. Configure QUANTKIT_SESSION_KEY, QUANTKIT_DB_URL, QUANTKIT_PUBLISHABLE_KEY and QUANTKIT_DB_KEY in server environment settings. Use independent random keys for signing and database access. For a new database only, substitute the SHA-256 hex digest of the database key in database.sql before applying. The existing database is provisioned.

Google accounts use an ID derived from Google's stable subject. To preserve a legacy owner identity, configure QUANTKIT_OWNER with the verified Gmail address and QUANTKIT_OWNER_KEY with the corresponding original account hash. Never expose server credentials in the browser.
