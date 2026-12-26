# Admin authentication setup

This repository is a **Next.js 16 App Router** application (no separate Express server). The backend for authentication is the Next.js Route Handler `src/app/api/auth/[...all]/route.ts`, backed by **Better Auth 1.7.x** with `@better-auth/mongo-adapter` and the official `admin()` plugin. The single MongoDB connection is in `src/lib/db.ts`.

## Required environment variables

Copy `.env.example` to `.env.local` locally, or set these in your deployment platform (server-side only — never use `NEXT_PUBLIC_` for secrets):

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI`, `MONGODB_DB` | Shared MongoDB connection for the app and Better Auth |
| `MONGODB_TRANSACTIONS` | Set `false` only for standalone MongoDB without replica set |
| `BETTER_AUTH_SECRET` | Random 32-byte secret (`openssl rand -base64 32`) |
| `BETTER_AUTH_URL` | App origin (`http://localhost:3000` locally, `https://your-domain.com` in prod) |
| `AUTH_TRUSTED_ORIGINS` | Optional comma-separated additional trusted origins |
| `ADMIN_EMAIL` | Authorized owner email, checked by `requireAdmin()` |
| `ADMIN_PASSWORD` | Used **only** by the one-time seed script (12–128 characters) |
| `ADMIN_NAME` | Display name for the initial admin account |
| `ADMIN_USER_IDS` | Optional comma-separated admin user IDs |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, OG, sitemap, robots |

Never commit `.env.local` or log `ADMIN_PASSWORD`, `BETTER_AUTH_SECRET`, or `MONGODB_URI`.

## Create the first admin

```bash
npm install
npm run seed:admin
```

This runs `scripts/seed-admin.ts`, which validates the environment and calls Better Auth's official server-side API `auth.api.createUser({ body: { email, password, name, role: "admin" } })` with **no HTTP headers/session** — a trusted server-side context. Better Auth hashes the password, creates the `user` with `role: "admin"`, and links the `credential` account.

- **Idempotent**: checks for an existing `user` with `ADMIN_EMAIL` first; never creates duplicates.
- **Never overwrites** an existing admin's password.
- Never logs passwords, hashes, or secrets.
- The seed is a local/CLI script only — no public seed endpoint exists.

## Log in

1. Start the app: `npm run dev` (or `npm run build && npm run start`).
2. Go to **`/admin/login`**.
3. Sign in with `ADMIN_EMAIL` and the `ADMIN_PASSWORD` used for seeding.

After Better Auth verifies credentials and the `admin` role, you are redirected to **`/admin/dashboard`**. On the public navbar, **Dashboard** links to `/admin/login` when logged out and `/admin/dashboard` when authenticated as admin.

## Access control

- `src/features/auth/require-admin.ts` provides `requireAdmin()` (pages/Server Actions) and `requireAdminApi()` (401 JSON for API routes). Both verify the Better Auth session server-side, require `ADMIN_EMAIL`, and require `role === "admin"` or an ID in `ADMIN_USER_IDS`.
- Unauthenticated users visiting `/admin/dashboard` are redirected to `/admin/login`; authenticated non-admins are rejected.
- `src/lib/auth.ts` sets `emailAndPassword.disableSignUp: true`, restricts `disabledPaths` to sign-in/get-session/sign-out only, uses secure `httpOnly` cookies on HTTPS, and rate-limits `/sign-in/email` in production.
- The Admin plugin marks `user.role` with `input: false`, so public input cannot assign admin privileges.
- Logout calls `authClient.signOut()`, which invalidates the Better Auth session and cookie.

## Production deployment

1. Set all environment variables in the hosting platform; use `https://` for `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` so secure cookies are enabled.
2. Run `npm run build` and start with `npm run start`.
3. Run `npm run seed:admin` **once** against the production database using the same env values; remove `ADMIN_PASSWORD` from runtime env afterwards if you don't need re-seeding.
4. Verify `/admin/login` works and `/admin/dashboard` redirects when logged out.
5. Use a strong, unique `BETTER_AUTH_SECRET` per environment and rotate it if exposed.

## Troubleshooting login problems

| Symptom | Cause / fix |
| --- | --- |
| `Invalid email or password` | No admin account seeded yet, or wrong email/password. Verify `db.user.findOne({ email: "..." }, { email: 1, role: 1 })` in `MONGODB_DB` and re-run `npm run seed:admin` if the collection is empty. |
| `ADMIN_PASSWORD must be 12–128 characters` | Your `ADMIN_PASSWORD` in `.env.local` is too short; set 12+ characters and re-run `npm run seed:admin`. |
| `Account already exists ... No changes made` | Seed is idempotent — it will not reset an existing password. Use Better Auth's authenticated admin APIs to change it, or delete that user and re-seed. |
| Redirected to `/` after signing in | Session exists but the account isn't the configured `ADMIN_EMAIL` / admin role. Check `ADMIN_EMAIL`, `ADMIN_USER_IDS`, and the user's `role` field. |
| Login works locally but not in production | Check `BETTER_AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, `AUTH_TRUSTED_ORIGINS`, HTTPS secure cookies, and that the seed ran against the production `MONGODB_DB`. |
