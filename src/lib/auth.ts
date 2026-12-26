import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { getDb, getMongoClient } from "@/lib/db";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const extraTrustedOrigins = (process.env.AUTH_TRUSTED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/** Server-only admin user IDs (comma-separated) recognized by the admin plugin. */
const adminUserIds = (process.env.ADMIN_USER_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

/**
 * Better Auth server configuration for a single-admin portfolio.
 * Uses the one shared MongoDB client from src/lib/db.ts (no duplicate pools).
 */
export const auth = betterAuth({
  appName: "Porosh Hossain Portfolio",
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  database: mongodbAdapter(getDb(), {
    client: getMongoClient(),
    // Set MONGODB_TRANSACTIONS=false for a standalone MongoDB server.
    transaction: process.env.MONGODB_TRANSACTIONS !== "false",
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    autoSignIn: true,
  },
  // Owner-only auth: disable all public registration and self-service account
  // flows; only /sign-in/email, /get-session and /sign-out remain reachable.
  disabledPaths: [
    "/sign-up/email",
    "/request-password-reset",
    "/reset-password",
    "/reset-password/:token",
    "/change-password",
    "/change-email",
    "/delete-user",
    "/delete-user/callback",
    "/sign-in/social",
    "/link-social",
    "/unlink-account",
    "/send-verification-email",
    "/verify-email",
  ],
  session: {
    expiresIn: 60 * 60 * 24, // 1 day
    updateAge: 60 * 60 * 4, // refresh every 4 hours
  },
  rateLimit: {
    enabled: process.env.NODE_ENV === "production",
    window: 60,
    max: 100,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
    },
  },
  advanced: {
    // Secure cookies on HTTPS deployments; allows http://localhost in dev.
    useSecureCookies: baseURL.startsWith("https://"),
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
    },
  },
  trustedOrigins: [baseURL, ...extraTrustedOrigins],
  plugins: [
    admin({ adminUserIds }),
    nextCookies(), // must be the last plugin
  ],
});
