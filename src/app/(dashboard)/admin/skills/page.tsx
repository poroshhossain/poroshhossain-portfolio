import { skillGroups } from "@/data/skills";
import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · Skills",
  robots: { index: false, follow: false },
};

export default async function AdminSkillsPage() {
  await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Skills
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Placeholder view — MongoDB-backed skill editing is not implemented yet.
        </p>
      </header>
      <div className="card p-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent-soft">
          Static source data (not database records)
        </p>
        <ul className="mt-4 space-y-3">
          {skillGroups.map((group) => (
            <li key={group.title} className="text-sm">
              <span className="font-medium">{group.title}:</span>{" "}
              <span className="text-muted">{group.skills.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
