import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/auth/require-admin";
import { ProjectForm } from "@/features/projects/components/ProjectForm";
import {
  getProjectForViewer,
  ProjectServiceError,
} from "@/features/projects/services/project.service";

export const metadata: Metadata = {
  title: "Admin · Edit Project",
  robots: { index: false, follow: false },
};

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  try {
    const project = await getProjectForViewer(id, true);
    return <ProjectForm initial={project} />;
  } catch (error) {
    if (error instanceof ProjectServiceError && error.status === 404) {
      notFound();
    }
    throw error;
  }
}
