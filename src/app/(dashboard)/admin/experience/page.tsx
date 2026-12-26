import { experience } from "@/data/profile";
import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · Experience",
  robots: { index: false, follow: false },
};

export default async function AdminExperiencePage() {
  await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Experience
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Placeholder view — MongoDB-backed experience editing is not
          implemented yet.
        </p>
      </header>
      <div className="card p-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent-soft">
          Static source data (not database records)
        </p>
        <p className="mt-4 text-sm text-muted">
          {experience.length === 0
            ? "No experience entries yet."
            : `${experience.length} static experience entries.`}
        </p>
      </div>
    </div>
  );
}
