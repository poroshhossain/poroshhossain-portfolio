import { type HydratedDocument, isValidObjectId } from "mongoose";
import {
  getProjectModel,
  type ProjectDocument,
} from "@/features/projects/models/ProjectModel";
import type {
  ProjectInput,
  ProjectListQuery,
  ProjectUpdateInput,
} from "@/features/projects/validations/project.schema";

export type ProjectDTO = Omit<ProjectDocument, "_id"> & { id: string };

export class DuplicateSlugError extends Error {
  constructor(slug: string) {
    super(`A project with slug "${slug}" already exists.`);
    this.name = "DuplicateSlugError";
  }
}

type ProjectFilter = {
  status?: "draft" | "published";
  $or?: Record<string, RegExp>[];
};

function toDTO(doc: HydratedDocument<ProjectDocument>): ProjectDTO {
  const { _id, ...rest } = doc.toObject();
  return { ...rest, id: String(_id) };
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export function isValidProjectId(id: string): boolean {
  return isValidObjectId(id);
}

export async function findProjects(
  query: ProjectListQuery,
  includeDrafts: boolean,
): Promise<{
  items: ProjectDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const Model = await getProjectModel();
  const filter: ProjectFilter = {};

  if (!includeDrafts) filter.status = "published";
  else if (query.status && query.status !== "all") filter.status = query.status;

  if (query.q) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [
      { title: regex },
      { shortDescription: regex },
      { technologies: regex },
      { category: regex },
    ];
  }

  const [docs, total] = await Promise.all([
    Model.find(filter)
      .sort({ displayOrder: 1, updatedAt: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .exec(),
    Model.countDocuments(filter).exec(),
  ]);

  return {
    items: docs.map(toDTO),
    total,
    page: query.page,
    limit: query.limit,
    totalPages: Math.max(1, Math.ceil(total / query.limit)),
  };
}

export async function findProjectById(id: string): Promise<ProjectDTO | null> {
  if (!isValidProjectId(id)) return null;
  const Model = await getProjectModel();
  const doc = await Model.findById(id).exec();
  return doc ? toDTO(doc) : null;
}

export async function findProjectBySlug(
  slug: string,
): Promise<ProjectDTO | null> {
  const Model = await getProjectModel();
  const doc = await Model.findOne({ slug }).exec();
  return doc ? toDTO(doc) : null;
}

export async function createProject(data: ProjectInput): Promise<ProjectDTO> {
  const Model = await getProjectModel();
  try {
    const doc = await Model.create(data);
    return toDTO(doc);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new DuplicateSlugError(data.slug ?? "");
    }
    throw error;
  }
}

export async function updateProject(
  id: string,
  data: ProjectUpdateInput,
): Promise<ProjectDTO | null> {
  const Model = await getProjectModel();
  try {
    const doc = await Model.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).exec();
    return doc ? toDTO(doc) : null;
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new DuplicateSlugError(data.slug ?? "");
    }
    throw error;
  }
}

export async function deleteProject(id: string): Promise<boolean> {
  const Model = await getProjectModel();
  const result = await Model.findByIdAndDelete(id).exec();
  return result !== null;
}
