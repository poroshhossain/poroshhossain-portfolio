"use client";

import { PanelLeftClose, X } from "lucide-react";
import Link from "next/link";
import { DashboardNavbar } from "@/components/layout/DashboardNavbar";
import { profile } from "@/data/profile";
import { cn, initialsOf } from "@/lib/utils";

export function DashboardSidebar({
  compact = false,
  onCollapse,
  onClose,
}: {
  compact?: boolean;
  onCollapse?: () => void;
  onClose?: () => void;
}) {
  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-16 items-center border-b border-border",
          compact ? "justify-center" : "justify-between px-4",
        )}
      >
        <Link
          href="/dashboard"
          onClick={onClose}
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
          onCollapse ? (
            <button
              type="button"
              onClick={onCollapse}
              aria-label="Collapse sidebar"
              className="hidden rounded-md p-1.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground lg:grid"
            >
              <PanelLeftClose className="size-4" aria-hidden="true" />
            </button>
          ) : onClose ? (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation"
              className="rounded-md p-1.5 text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          ) : null
        ) : null}
      </div>

      <DashboardNavbar compact={compact} onNavigate={onClose} />
    </div>
  );
}
