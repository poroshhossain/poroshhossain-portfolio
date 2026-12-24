# poroshhossain-portfolio

Next.js 16.5.3 App Router, React 19, TypeScript strict, Tailwind v4, Biome. Single npm package (`package-lock.json`), not a monorepo; no test suite or CI. Code lives in `src/` (`app`, `components`, `data`, `lib`, `actions`); `@/*` → `src/*`. See `README.md` for content/deployment docs.

## Commands

- `npm run dev` (Turbopack; also upserts the managed Next.js rules block at the bottom of this file), `npm run build` (compiles + type-checks), `npm run start`.
- `npm run lint` = `biome check`: lints **and** verifies formatting + import order (`organizeImports` on). `npm run format` = `biome format --write` only; use `npx biome check --write` for lint/import fixes too.
- Typecheck: `npx tsc --noEmit` (no `typecheck` script).
- Windows/CRLF gotcha: git has `core.autocrlf=true` (LF blobs → CRLF working tree), but `biome.json` sets no `lineEnding`, so Biome expects LF. Untouched files fail `npm run lint` purely on EOL; `npx biome check --write` normalizes to LF (matching git blobs), or use `npx biome check --formatter-enabled=false` to see real lint/import errors.
- Clean checkout: `next-env.d.ts` and `.next/types/` are gitignored generated files; `tsc` fails (`LayoutProps`, `PageProps`, route imports) until the first `next dev`/`next build`. Don't commit `next-env.d.ts`.

## Architecture / content

- Route groups don't affect URLs: `src/app/(public)/` holds public pages and `layout.tsx` (Navbar, `main#main`, Footer, skip link); `src/app/(admin)/layout.tsx` is the separate minimal admin shell; `src/app/(auth)/admin/login/page.tsx` is `/admin/login` (no nav/footer). Keep root `layout.tsx`, `globals.css`, `not-found.tsx`, `favicon.ico`, `robots.ts` and `sitemap.ts` directly in `src/app/` so they apply globally (a `not-found.tsx` inside a group won't catch unmatched URLs).
- shadcn/ui (`components.json`, `src/components/ui/*`, Base UI + CVA) is themed directly with `globals.css` brand tokens — don't let `shadcn init` overwrite `src/app/globals.css` or `src/lib/utils.ts` (`cn`, `initialsOf`, `isPlaceholderEmail`).
- All page copy is typed pure data in `src/data/{profile,skills,projects}.ts` (types in `src/lib/types.ts`); UI adapts to empty arrays with empty states. `src/app/(public)/page.tsx` composes homepage sections; `src/app/layout.tsx` builds metadata from `profile` + `siteUrl` (`src/lib/site.ts`).
- `projects` in `src/data/projects.ts` drives cards, `/projects/[slug]`, `sitemap.xml` and 404 handling. Shipped entries are `isDemo: true` (visible Demo badge) with SVG thumbnails in `public/images/projects/` rendered via `next/image` with `unoptimized`.
- `src/app/(public)/projects/[slug]/page.tsx` defines `generateStaticParams` only when `projects.length > 0` (Cache Components forbids an empty one) and wraps `ProjectContent` in `Suspense`; keep both when changing project data flow.
- Contact form (`src/components/contact/ContactForm.tsx`) → `submitContact` in `src/actions/contact.ts`: shared validation in `src/lib/contact.ts`, hidden `company` honeypot, per-instance in-memory 5 requests / 15 min IP rate limit (`x-forwarded-for`). Delivery uses Resend REST via `fetch`; without `RESEND_API_KEY` it returns an explicit "not configured" error rather than faking success.

## Config / env

- `next.config.ts`: `reactCompiler: true` (no manual `memo`/`useMemo`; obey Rules of React), `cacheComponents: true`, `partialPrefetching: true`, Tailwind v4 via `@tailwindcss/turbopack`. Read `node_modules/next/dist/docs/` (esp. `app/getting-started/caching.md`) before adding dynamic data fetching — Next 16 semantics differ from older versions.
- Tailwind v4 has no config file: theme tokens live in `src/app/globals.css` under `@theme inline`, wired to `next/font` Geist variables. Dark mode is `prefers-color-scheme`, not class-based.
- Env vars are set at deploy time (there is no tracked `.env.example` despite the README reference): `NEXT_PUBLIC_SITE_URL` (canonical/OG/sitemap/robots, defaults to `http://localhost:3000`), `RESEND_API_KEY`, optional `CONTACT_TO_EMAIL` (defaults to `profile.email`) and `CONTACT_FROM`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
