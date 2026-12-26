import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · Messages",
  robots: { index: false, follow: false },
};

export default async function AdminMessagesPage() {
  await requireAdmin();

  return (
    <div className="max-w-3xl space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Messages
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Message inbox is not implemented yet.
        </p>
      </header>
    </div>
  );
}
