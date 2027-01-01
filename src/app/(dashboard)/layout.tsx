import { headers } from "next/headers";
import type { ReactNode } from "react";
import { Toaster } from "sonner";
import { AdminShell } from "@/components/layout/AdminShell";
import { profile } from "@/data/profile";
import { requireAdmin } from "@/features/auth/require-admin";
import { auth } from "@/lib/auth";

// Session checks read request headers; Cache Components requires blocking.
export const instant = false;

export default async function DashboardLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  await requireAdmin();
  const session = await auth.api.getSession({ headers: await headers() });

  return (
    <>
      <AdminShell
        adminName={session?.user.name ?? profile.name}
        adminEmail={session?.user.email ?? "Admin"}
      >
        {children}
      </AdminShell>
      <Toaster richColors position="bottom-right" />
    </>
  );
}
