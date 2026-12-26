/**
 * One-time production-ready initial admin seed.
 *
 * Uses Better Auth's official Admin Plugin API (`auth.api.createUser`) from a
 * trusted server-side context (no HTTP headers/session), so the admin role is
 * assigned without exposing any privileged endpoint publicly.
 *
 * Usage:
 *   npm run seed:admin
 *
 * Required environment variables (in .env.local or deployment env):
 *   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, MONGODB_URI, MONGODB_DB,
 *   BETTER_AUTH_SECRET, BETTER_AUTH_URL
 */
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/db";

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim();

function validateEnv(): void {
  if (!process.env.MONGODB_URI || !process.env.MONGODB_DB) {
    throw new Error("MONGODB_URI and MONGODB_DB are required.");
  }
  if (!process.env.BETTER_AUTH_SECRET || !process.env.BETTER_AUTH_URL) {
    throw new Error("BETTER_AUTH_SECRET and BETTER_AUTH_URL are required.");
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  if (!password || password.length < 12 || password.length > 128) {
    throw new Error("ADMIN_PASSWORD must be 12–128 characters.");
  }
  if (!name || name.length < 2 || name.length > 80) {
    throw new Error("ADMIN_NAME must be 2–80 characters.");
  }
}

async function main(): Promise<void> {
  validateEnv();

  const db = getDb();
  const existing = await db.collection("user").findOne({ email });

  if (existing) {
    console.log(
      `[seed-admin] Account already exists for ${email} (role: ${String(existing.role ?? "user")}). No changes made.`,
    );
    return;
  }

  // Trusted server-side call: no headers/session, so admin role assignment
  // bypasses public HTTP authorization while still hashing the password with
  // Better Auth's configured password hasher.
  const { user } = await auth.api.createUser({
    body: {
      email: email as string,
      password: password as string,
      name: name as string,
      role: "admin",
    },
  });

  console.log(
    `[seed-admin] Initial admin created: ${user.email} (id: ${user.id}, role: ${user.role ?? "admin"}).`,
  );
}

main()
  .catch((error: unknown) => {
    // Never log the password or secrets — only the sanitized error message.
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`[seed-admin] Failed: ${message}`);
    process.exitCode = 1;
  })
  .finally(() => {
    // Better Auth's MongoDB adapter may still be creating indexes in the
    // background; exit directly rather than closing the client mid-task.
    process.exit(process.exitCode ?? 0);
  });
