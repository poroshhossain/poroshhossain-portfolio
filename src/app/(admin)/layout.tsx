import type { ReactNode } from "react";

/** Separate shell for future protected admin routes (no public nav/footer). */
export default function AdminLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <>{children}</>;
}
