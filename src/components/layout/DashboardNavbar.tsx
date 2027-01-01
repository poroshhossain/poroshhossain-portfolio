"use client";

import {
  BriefcaseBusiness,
  FileText,
  FolderKanban,
  Layers3,
  LayoutDashboard,
  type LucideIcon,
  MessageSquare,
  Settings2,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const dashboardNavItems: readonly {
  label: string;
  href: string;
  Icon: LucideIcon;
}[] = [
  { label: "Overview", href: "/dashboard", Icon: LayoutDashboard },
  { label: "Projects", href: "/dashboard/projects", Icon: FolderKanban },
  { label: "Skills", href: "/dashboard/skills", Icon: Layers3 },
  { label: "Experience", href: "/admin/experience", Icon: BriefcaseBusiness },
  { label: "About", href: "/admin/about", Icon: FileText },
  { label: "Messages", href: "/admin/messages", Icon: MessageSquare },
  { label: "Settings", href: "/admin/settings", Icon: Settings2 },
];

export function getDashboardTitle(pathname: string): string {
  return (
    dashboardNavItems.find((item) => pathname.startsWith(item.href))?.label ??
    "Dashboard"
  );
}

export function DashboardNavbar({
  compact = false,
  onNavigate,
}: {
  compact?: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="flex-1 px-2 py-4">
      <ul className="space-y-1">
        {dashboardNavItems.map(({ label, href, Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                title={compact ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center rounded-lg px-3 py-2 text-sm transition-colors",
                  compact ? "justify-center" : "gap-2.5",
                  active
                    ? "bg-accent/10 font-medium text-accent-soft"
                    : "text-muted hover:bg-foreground/5 hover:text-foreground",
                )}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                {!compact ? <span className="truncate">{label}</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
