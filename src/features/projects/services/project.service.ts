import {
  createProject,
  DuplicateSlugError,
  deleteProject,
  findProjectById,
  findProjectBySlug,
  findProjects,
  isValidProjectId,
  type ProjectDTO,
  updateProject,
} from "@/features/projects/repositories/project.repository";
import {
  type ProjectInput,
  type ProjectListQuery,
  type ProjectUpdateInput,
  slugify,
} from "@/features/projects/validations/project.schema";

export class ProjectServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ProjectServiceError";
  }
}

function handleServiceError(error: unknown): never {
  if (error instanceof ProjectServiceError) throw error;
  if (error instanceof DuplicateSlugError) {
    throw new ProjectServiceError(
      409,
      "A project with this slug already exists.",
    );
  }
  console.error("Project service error:", error);
  throw new ProjectServiceError(500, "Unable to complete the request.");
}

async function uniqueSlug(title: string, requested?: string): Promise<string> {
  if (requested) {
    const slug = slugify(requested);
    if (await findProjectBySlug(slug)) {
      throw new ProjectServiceError(409, "A project with this slug already exists.");
    }
    return slug;
  }

  const base = slugify(title) || "project";
  let candidate = base;
  for (let attempt = 1; attempt <= 5; attempt++) {
    if (!(await findProjectBySlug(candidate))) return candidate;
    candidate = `${base}-${attempt + 1}`;
  }
  throw new ProjectServiceError(409, "Could not generate a unique slug.");
}

export async function listProjects(query: ProjectListQuery, isAdmin: boolean) {
  try {
    return await findProjects(query, isAdmin);
  } catch (error) {
    handleServiceError(error);
  }
}

export async function getProjectForViewer(
  id: string,
  isAdmin: boolean,
): Promise<ProjectDTO> {
  if (!isValidProjectId(id)) {
    throw new ProjectServiceError(400, "Invalid project ID.");
  }
  try {
    const project = await findProjectById(id);
    if (!project) throw new ProjectServiceError(404, "Project not found.");
    if (!isAdmin && project.status !== "published") {
      throw new ProjectServiceError(404, "Project not found.");
    }
    return project;
  } catch (error) {
    handleServiceError(error);
  }
}

export async function createProjectRecord(
  input: ProjectInput,
): Promise<ProjectDTO> {
  try {
    const slug = await uniqueSlug(input.title, input.slug);
    return await createProject({ ...input, slug });
  } catch (error) {
    handleServiceError(error);
  }
}

export async function updateProjectRecord(
  id: string,
  input: ProjectUpdateInput,
): Promise<ProjectDTO> {
  if (!isValidProjectId(id)) {
    throw new ProjectServiceError(400, "Invalid project ID.");
  }
  try {
    const existing = await findProjectById(id);
    if (!existing) throw new ProjectServiceError(404, "Project not found.");
    const data = input.slug ? { ...input, slug: slugify(input.slug) } : input;
    const updated = await updateProject(id, data);
    if (!updated) throw new ProjectServiceError(404, "Project not found.");
    return updated;
  } catch (error) {
    handleServiceError(error);
  }
}

export async function deleteProjectRecord(id: string): Promise<void> {
  if (!isValidProjectId(id)) {
    throw new ProjectServiceError(400, "Invalid project ID.");
  }
  try {
    const removed = await deleteProject(id);
    if (!removed) throw new ProjectServiceError(404, "Project not found.");
  } catch (error) {
    handleServiceError(error);
  }
}
