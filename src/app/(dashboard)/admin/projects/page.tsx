import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/require-admin";

export default async function LegacyAdminProjectsPage() {
  await requireAdmin();
  redirect("/dashboard/projects");
}
