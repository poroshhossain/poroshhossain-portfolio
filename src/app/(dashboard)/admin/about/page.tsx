import { profile } from "@/data/profile";
import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · About",
  robots: { index: false, follow: false },
};

export default async function AdminAboutPage() {
  await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          About
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Placeholder view — MongoDB-backed about editing is not implemented yet.
        </p>
      </header>
      <div className="card p-6">
        <p className="font-mono text-[11px] uppercase tracking-widest text-accent-soft">
          Static source data (not database records)
        </p>
        <p className="mt-4 text-sm leading-7 text-muted">
          {profile.about.paragraphs[0] ?? "No about content yet."}
        </p>
      </div>
    </div>
  );
}
