"use client";

import { Download, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_ITEMS, RESUME_URL, type NavItem } from "@/data/navigation";
import { profile } from "@/data/profile";
import { useActiveSection } from "@/hooks/use-active-section";
import { cn, initialsOf } from "@/lib/utils";

type NavbarProps = { items?: NavItem[]; resumeUrl?: string };

export default function Navbar({
  items = NAV_ITEMS,
  resumeUrl = RESUME_URL,
}: NavbarProps) {
  const pathname = usePathname();
  const active = useActiveSection(items, pathname === "/");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu when the route changes (including browser back/forward).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }

  useEffect(() => {
    if (!menuOpen) return;

    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => desktop.matches && setMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      toggleRef.current?.focus();
    };

    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
    };
  }, [menuOpen]);

  const renderLinks = (mobile: boolean) =>
    items.map(({ id, label }) => (
      <li key={id}>
        <Link
          href={`/#${id}`}
          onClick={() => setMenuOpen(false)}
          aria-current={active === id ? "location" : undefined}
          className={cn(
            "block rounded-md px-3 transition-colors",
            mobile ? "py-3 text-base" : "py-2 text-sm",
            active === id
              ? "font-medium text-foreground underline decoration-accent decoration-2 underline-offset-4"
              : "text-muted hover:text-foreground",
          )}
        >
          {label}
        </Link>
      </li>
    ));

  const resumeLink = (className: string) => (
    <a
      href={resumeUrl}
      download
      onClick={() => setMenuOpen(false)}
      className={cn(
        "items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground hover:opacity-90",
        className,
      )}
    >
      <Download className="size-4" aria-hidden="true" />
      Resume
    </a>
  );

  const Icon = menuOpen ? X : Menu;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <nav aria-label="Main" className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 rounded-md font-semibold tracking-tight text-foreground">
            <span aria-hidden="true" className="grid size-8 place-items-center rounded-md bg-accent font-mono text-xs font-bold text-accent-foreground">
              {initialsOf(profile.name)}
            </span>
            {profile.name}
          </Link>

          <div className="hidden items-center gap-3 md:flex">
            <ul className="flex gap-1">{renderLinks(false)}</ul>
            {resumeLink("inline-flex py-2")}
          </div>

          <button
            ref={toggleRef}
            type="button"
            className="grid size-10 place-items-center rounded-md text-foreground md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon className="size-5" aria-hidden="true" />
          </button>
        </div>

        {menuOpen && (
          <div className="absolute inset-x-0 top-full h-[calc(100dvh-4rem)] md:hidden">
            <div aria-hidden="true" className="absolute inset-0" onClick={() => setMenuOpen(false)} />
            <div id="mobile-menu" className="relative max-h-full overflow-y-auto border-y border-border bg-background p-4">
              <ul className="space-y-1">{renderLinks(true)}</ul>
              {resumeLink("mt-2 flex py-3")}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}