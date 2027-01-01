import type { Metadata } from "next";
import { SkillsTable } from "@/features/skills/components/SkillsTable";

export const metadata: Metadata = {
  title: "Admin · Skills",
  robots: { index: false, follow: false },
};

export default function AdminSkillsPage() {
  return <SkillsTable />;
}
