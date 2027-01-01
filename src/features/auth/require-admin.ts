import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const adminUserIds = (process.env.ADMIN_USER_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

/**
 * Server-only admin guard for every /admin route.
 *
 * Denies by default until ADMIN_EMAIL is configured and the matching account
 * is created with the admin role via the one-time CLI bootstrap. Privileges are
 * never derived from client-provided data.
 */
export async function requireAdmin(): Promise<void> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  if (!user) {
    redirect("/login");
  }

  if (
    !adminEmail ||
    user.email.toLowerCase() !== adminEmail ||
    (user.role !== "admin" && !adminUserIds.includes(user.id))
  ) {
    // Authenticated but not the owner: reject dashboard access.
    redirect("/");
  }
}

/** Non-throwing admin check for public GET handlers that branch on role. */
export async function isAdminSession(): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;
  return Boolean(
    user &&
      adminEmail &&
      user.email.toLowerCase() === adminEmail &&
      (user.role === "admin" || adminUserIds.includes(user.id)),
  );
}

/** API-route variant: returns 401 JSON instead of redirecting. */
export async function requireAdminApi(): Promise<NextResponse | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  const user = session?.user;

  if (
    !user ||
    !adminEmail ||
    user.email.toLowerCase() !== adminEmail ||
    (user.role !== "admin" && !adminUserIds.includes(user.id))
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
