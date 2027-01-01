import { redirect } from "next/navigation";
import { requireAdmin } from "@/features/auth/require-admin";

export default async function LegacyAdminSkillsPage() {
  await requireAdmin();
  redirect("/dashboard/skills");
}
