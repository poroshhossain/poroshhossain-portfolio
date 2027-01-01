import type { Metadata } from "next";
import { ProjectsTable } from "@/features/projects/components/ProjectsTable";

export const metadata: Metadata = {
  title: "Admin · Projects",
  robots: { index: false, follow: false },
};

export default function AdminProjectsPage() {
  return <ProjectsTable />;
}
