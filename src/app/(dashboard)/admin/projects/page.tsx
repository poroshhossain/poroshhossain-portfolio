import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · Projects",
  robots: { index: false, follow: false },
};

export default async function AdminProjectsPage() {
  await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Projects
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Project management is not implemented yet. Portfolio projects are
          currently defined in{" "}
          <code className="font-mono text-xs">src/data/projects.ts</code>.
        </p>
      </header>
    </div>
  );
}
