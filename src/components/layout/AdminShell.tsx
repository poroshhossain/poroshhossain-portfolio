"use client";

import { LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { DashboardNavbar } from "@/components/layout/DashboardNavbar";
import { ToastProvider } from "@/components/ui/toast";
import { profile } from "@/data/profile";
import { authClient } from "@/lib/auth-client";
import { cn, initialsOf } from "@/lib/utils";

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await authClient.signOut();
    router.push("/");
    router.refresh();
  }

  const sidebarContent = (compact: boolean) => (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 items-center border-b border-border",
          compact ? "justify-center" : "justify-between px-4",
        )}
      >
        <Link
          href="/admin/dashboard"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 font-semibold tracking-tight"
          aria-label="Admin home"
        >
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent font-mono text-xs font-bold text-accent-foreground"
          >
            {initialsOf(profile.name)}
          </span>
          {!compact ? <span className="text-sm">Admin</span> : null}
        </Link>
        {!compact ? (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            aria-label="Collapse sidebar"
            className="hidden rounded-md p-1.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground lg:grid"
          >
            <PanelLeftClose className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <DashboardNavbar
        compact={compact}
        onNavigate={() => setMobileOpen(false)}
      />

      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={handleSignOut}
          disabled={signingOut}
          title={compact ? "Sign out" : undefined}
          className={cn(
            "flex w-full items-center rounded-lg px-3 py-2 text-sm text-muted transition-colors hover:bg-foreground/5 hover:text-foreground disabled:opacity-50",
            compact ? "justify-center" : "gap-2",
          )}
        >
          <LogOut className="size-4 shrink-0" aria-hidden="true" />
          {!compact ? (
            <span className="truncate">
              {signingOut ? "Signing out…" : "Sign out"}
            </span>
          ) : null}
        </button>
      </div>
    </div>
  );

  return (
    <ToastProvider>
      <div className="flex min-h-screen bg-background text-foreground">
        <aside
          className={cn(
            "hidden shrink-0 border-r border-border bg-surface transition-[width] duration-200 lg:block",
            collapsed ? "w-16" : "w-60",
          )}
        >
          <div className="sticky top-0 h-screen">{sidebarContent(collapsed)}</div>
        </aside>

        {mobileOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/60"
            />
            <aside className="relative h-full w-64 border-r border-border bg-surface shadow-xl">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="absolute top-4 right-3 z-10 rounded-md p-1.5 text-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
              {sidebarContent(false)}
            </aside>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open navigation"
                className="rounded-md p-1.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground lg:hidden"
              >
                <Menu className="size-5" aria-hidden="true" />
              </button>
              {collapsed ? (
                <button
                  type="button"
                  onClick={() => setCollapsed(false)}
                  aria-label="Expand sidebar"
                  className="hidden rounded-md p-1.5 text-muted hover:text-foreground lg:grid"
                >
                  <PanelLeftOpen className="size-4" aria-hidden="true" />
                </button>
              ) : null}
              <span className="font-mono text-xs font-medium uppercase tracking-widest text-accent-soft">
                Portfolio CMS
              </span>
            </div>
            <span className="truncate text-xs text-muted">{adminEmail}</span>
          </header>

          <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto w-full max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </ToastProvider>
  );
}
