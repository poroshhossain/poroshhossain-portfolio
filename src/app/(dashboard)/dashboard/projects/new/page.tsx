import type { Metadata } from "next";
import { ProjectForm } from "@/features/projects/components/ProjectForm";

export const metadata: Metadata = {
  title: "Admin · New Project",
  robots: { index: false, follow: false },
};

export default function NewProjectPage() {
  return <ProjectForm />;
}
