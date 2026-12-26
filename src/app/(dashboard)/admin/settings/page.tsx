import { requireAdmin } from "@/features/auth/require-admin";
import { ContactSettingsForm } from "@/features/settings/components/ContactSettingsForm";
import { getContactSettings } from "@/features/settings/contact-settings.repository";

export const metadata = {
  title: "Admin · Settings",
  robots: { index: false, follow: false },
};

export default async function AdminSettingsPage() {
  await requireAdmin();
  const settings = await getContactSettings();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Contact settings
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Configure the floating contact widget and its individual channels.
        </p>
      </header>
      <ContactSettingsForm initial={settings} />
    </div>
  );
}
