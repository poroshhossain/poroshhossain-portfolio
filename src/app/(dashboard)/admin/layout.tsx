import { headers } from "next/headers";
import type { ReactNode } from "react";
import { AdminShell } from "@/components/layout/AdminShell";
import { requireAdmin } from "@/features/auth/require-admin";
import { auth } from "@/lib/auth";

// Session checks read request headers; Cache Components requires blocking.
export const instant = false;

export default async function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireAdmin();
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <AdminShell adminEmail={session?.user.email ?? "Admin"}>
      {children}
    </AdminShell>
  );
}
