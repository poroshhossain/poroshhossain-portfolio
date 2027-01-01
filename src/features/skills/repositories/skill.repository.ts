import { isValidObjectId } from "mongoose";
import {
  getSkillModel,
  type SkillDocument,
} from "@/features/skills/models/SkillModel";
import type {
  SkillCategory,
  SkillInput,
  SkillListQuery,
  SkillUpdateInput,
} from "@/features/skills/validations/skill.schema";

export type SkillDTO = Omit<SkillDocument, "_id"> & { id: string };

export class DuplicateSkillError extends Error {
  constructor(slug: string) {
    super(`A skill with slug "${slug}" already exists.`);
    this.name = "DuplicateSkillError";
  }
}

type SkillFilter = {
  isActive?: boolean;
  category?: SkillCategory;
  $or?: Record<string, RegExp>[];
};

function toDTO(doc: { toObject: () => Record<string, unknown> }): SkillDTO {
  const { _id, ...rest } = doc.toObject();
  return { ...rest, id: String(_id) } as SkillDTO;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

export function isValidSkillId(id: string): boolean {
  return isValidObjectId(id);
}

export async function findSkills(
  query: SkillListQuery,
  includeInactive: boolean,
): Promise<{
  items: SkillDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  const Model = await getSkillModel();
  const filter: SkillFilter = {};

  if (!includeInactive) filter.isActive = true;
  if (query.category && query.category !== "all") {
    filter.category = query.category;
  }
  if (query.q) {
    const escaped = query.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    filter.$or = [{ name: regex }, { category: regex }];
  }

  const [docs, total] = await Promise.all([
    Model.find(filter)
      .sort({ displayOrder: 1, name: 1 })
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

export async function findActiveSkills(): Promise<SkillDTO[]> {
  const Model = await getSkillModel();
  const docs = await Model.find({ isActive: true })
    .sort({ displayOrder: 1, name: 1 })
    .limit(200)
    .exec();
  return docs.map(toDTO);
}

export async function findSkillById(id: string): Promise<SkillDTO | null> {
  if (!isValidSkillId(id)) return null;
  const Model = await getSkillModel();
  const doc = await Model.findById(id).exec();
  return doc ? toDTO(doc) : null;
}

export async function findSkillBySlug(slug: string): Promise<SkillDTO | null> {
  const Model = await getSkillModel();
  const doc = await Model.findOne({ slug }).exec();
  return doc ? toDTO(doc) : null;
}

export async function createSkill(data: SkillInput): Promise<SkillDTO> {
  const Model = await getSkillModel();
  try {
    const doc = await Model.create(data);
    return toDTO(doc);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new DuplicateSkillError(data.slug ?? "");
    }
    throw error;
  }
}

export async function updateSkill(
  id: string,
  data: SkillUpdateInput,
): Promise<SkillDTO | null> {
  const Model = await getSkillModel();
  try {
    const doc = await Model.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true },
    ).exec();
    return doc ? toDTO(doc) : null;
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new DuplicateSkillError(data.slug ?? "");
    }
    throw error;
  }
}

export async function deleteSkill(id: string): Promise<boolean> {
  const Model = await getSkillModel();
  const result = await Model.findByIdAndDelete(id).exec();
  return result !== null;
}
