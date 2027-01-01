# Admin authentication setup

Minimal owner-only authentication using the **official Better Auth Admin Plugin** (`admin()` + `adminClient()`), email/password, and the existing MongoDB adapter in `src/lib/db.ts`. No custom auth APIs, JWT, password hashing, or separate User/Admin models.

## 1. Configure environment variables

Copy `.env.example` to `.env.local` (or set these in your deployment platform — server-side only, never `NEXT_PUBLIC_`):

```env
MONGODB_URI=mongodb+srv://...
MONGODB_DB=porosh-hossain-db
BETTER_AUTH_SECRET=<openssl rand -base64 32>
BETTER_AUTH_URL=http://localhost:3000
ADMIN_EMAIL=you@example.com
# optional
AUTH_TRUSTED_ORIGINS=
ADMIN_USER_IDS=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`BETTER_AUTH_URL` must match the origin you open in the browser (e.g. `http://localhost:3000` locally, `https://your-domain.com` in production).

## 2. Create the first admin (official CLI)

With `.env.local` in place, run:

```bash
npx auth@latest create-admin --config src/lib/auth.ts --email "$ADMIN_EMAIL" --name "Porosh Hossain" --role admin
```

The CLI prompts for a password interactively (at least 12 characters, matching `src/lib/auth.ts`) and creates the account with `role: "admin"` using Better Auth's official API. On Windows PowerShell use `$env:ADMIN_EMAIL` instead of `$ADMIN_EMAIL`, or pass your admin email directly.

The CLI checks for existing users before creating another admin; it will not silently create duplicates. No public admin registration endpoint exists, and `user.role` is `input: false` in the Admin plugin, so normal users can never be promoted through public input.

## 3. Start the project

```bash
npm install
npm run dev
```

## 4. Log in

1. Open **http://localhost:3000/login**.
2. Enter the admin email and password created in step 2.
3. On success you are redirected to **http://localhost:3000/dashboard**.

The public navbar's **Dashboard** link goes to `/login` when logged out and `/dashboard` when authenticated as an admin. **Sign out** uses `authClient.signOut()`, invalidates the session, and redirects to `/login`.

## 5. How protection works

- `src/lib/auth.ts`: `betterAuth({ ..., emailAndPassword: { enabled: true, disableSignUp: true }, plugins: [admin({ adminUserIds }), nextCookies()] })` with restricted `disabledPaths`, secure `httpOnly` cookies, and rate limiting.
- `src/lib/auth-client.ts`: `createAuthClient({ plugins: [adminClient()] })`.
- `src/app/api/auth/[...all]/route.ts`: official `toNextJsHandler(auth)` (no custom auth API routes).
- `src/app/(dashboard)/layout.tsx`: server-side `requireAdmin()` guards every dashboard route; unauthenticated → `/login`, non-admin → `/`.
- `src/features/auth/require-admin.ts`: verifies the Better Auth session, `ADMIN_EMAIL`, and `role === "admin"` (or `ADMIN_USER_IDS`); `requireAdminApi()` returns 401 for API routes.

## 6. Production deployment

1. Set the environment variables in your host with `https://` URLs for `BETTER_AUTH_URL` and `NEXT_PUBLIC_SITE_URL` (secure cookies are enabled automatically).
2. Run `npm run build && npm run start`.
3. Run the `npx auth@latest create-admin ...` command once against the production database (set production env vars first).
4. Confirm `/login`, `/dashboard`, and public portfolio pages work.

## 7. Troubleshooting

| Symptom | Cause / fix |
| --- | --- |
| `Invalid email or password` | No admin created in the current `MONGODB_DB`, or wrong credentials. Check `db.user.findOne({ email: "..." }, { email: 1, role: 1 })` and run the CLI command against the right database. |
| `Invalid origin` | `BETTER_AUTH_URL` doesn't match the browser origin; update it and restart. |
| Redirected to `/` after login | Session user isn't `ADMIN_EMAIL` with `role: "admin"`; check the `user.role` field and `ADMIN_EMAIL`/`ADMIN_USER_IDS`. |
| CLI cannot find config | Pass `--config src/lib/auth.ts` explicitly and ensure `.env.local` variables are loaded. |
