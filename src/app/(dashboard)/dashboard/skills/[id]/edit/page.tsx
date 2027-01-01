import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/require-admin";
import { SkillForm } from "@/features/skills/components/SkillForm";
import {
  getSkillForViewer,
  SkillServiceError,
} from "@/features/skills/services/skill.service";

export const metadata: Metadata = {
  title: "Admin · Edit Skill",
  robots: { index: false, follow: false },
};

export default async function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  try {
    const skill = await getSkillForViewer(id, true);
    return <SkillForm initial={skill} />;
  } catch (error) {
    if (error instanceof SkillServiceError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}
