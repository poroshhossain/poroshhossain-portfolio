import type { Metadata } from "next";
import { SkillForm } from "@/features/skills/components/SkillForm";

export const metadata: Metadata = {
  title: "Admin · New Skill",
  robots: { index: false, follow: false },
};

export default function NewSkillPage() {
  return <SkillForm />;
}
