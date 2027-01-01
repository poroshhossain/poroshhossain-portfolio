"use client";

import { Menu } from "@base-ui/react/menu";
import { LogOut, Menu as MenuIcon, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getDashboardTitle,
} from "@/components/layout/DashboardNavbar";
import { initialsOf } from "@/lib/utils";

export function DashboardHeader({
  adminName,
  adminEmail,
  collapsed,
  signingOut,
  onExpandSidebar,
  onOpenMobile,
  onSignOut,
}: {
  adminName: string;
  adminEmail: string;
  collapsed: boolean;
  signingOut: boolean;
  onExpandSidebar: () => void;
  onOpenMobile: () => void;
  onSignOut: () => void;
}) {
  const title = getDashboardTitle(usePathname());

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="rounded-md p-1.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground lg:hidden"
        >
          <MenuIcon className="size-5" aria-hidden="true" />
        </button>
        {collapsed ? (
          <button
            type="button"
            onClick={onExpandSidebar}
            aria-label="Expand sidebar"
            className="hidden rounded-md p-1.5 text-muted hover:text-foreground lg:grid"
          >
            <PanelLeftOpen className="size-4" aria-hidden="true" />
          </button>
        ) : null}
        <h1 className="text-base font-semibold tracking-tight sm:text-lg">
          {title}
        </h1>
      </div>

      <Menu.Root>
        <Menu.Trigger
          render={
            <button
              type="button"
              aria-label="Admin account menu"
              className="flex items-center gap-2.5 rounded-lg border border-border bg-background px-2 py-1.5 text-sm transition-colors hover:bg-foreground/5"
            />
          }
        >
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-accent font-mono text-[11px] font-bold text-accent-foreground"
          >
            {initialsOf(adminName)}
          </span>
          <span className="hidden max-w-[12rem] truncate text-xs font-medium sm:inline">
            {adminName}
          </span>
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Positioner align="end" sideOffset={8} className="z-50">
            <Menu.Popup className="min-w-52 rounded-xl border border-border bg-surface p-1.5 shadow-xl">
              <div className="border-b border-border px-2.5 py-2">
                <p className="text-sm font-medium">{adminName}</p>
                <p className="truncate text-xs text-muted">{adminEmail}</p>
              </div>
              <Menu.Item
                render={
                  <Link
                    href="/"
                    className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-muted outline-none transition-colors hover:bg-foreground/5 hover:text-foreground focus:bg-foreground/5 focus:text-foreground"
                  />
                }
              >
                View portfolio
              </Menu.Item>
              <Menu.Item
                onClick={onSignOut}
                disabled={signingOut}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm text-red-600 outline-none transition-colors hover:bg-red-50 focus:bg-red-50 disabled:opacity-50 dark:text-red-400 dark:hover:bg-red-950/40 dark:focus:bg-red-950/40"
              >
                <LogOut className="size-4" aria-hidden="true" />
                {signingOut ? "Signing out…" : "Sign out"}
              </Menu.Item>
            </Menu.Popup>
          </Menu.Positioner>
        </Menu.Portal>
      </Menu.Root>
    </header>
  );
}
