import { cacheTag } from "next/cache";
import {
  createSkill,
  DuplicateSkillError,
  deleteSkill,
  findActiveSkills,
  findSkillById,
  findSkillBySlug,
  findSkills,
  isValidSkillId,
  type SkillDTO,
  updateSkill,
} from "@/features/skills/repositories/skill.repository";
import {
  type SkillInput,
  type SkillListQuery,
  type SkillUpdateInput,
  slugifySkill,
} from "@/features/skills/validations/skill.schema";

export const SKILLS_CACHE_TAG = "skills";

export class SkillServiceError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "SkillServiceError";
  }
}

function handleServiceError(error: unknown): never {
  if (error instanceof SkillServiceError) throw error;
  if (error instanceof DuplicateSkillError) {
    throw new SkillServiceError(409, "A skill with this slug already exists.");
  }
  console.error("Skill service error:", error);
  throw new SkillServiceError(500, "Unable to complete the request.");
}

async function uniqueSkillSlug(
  name: string,
  requested?: string,
): Promise<string> {
  if (requested) {
    const slug = slugifySkill(requested);
    if (await findSkillBySlug(slug)) {
      throw new SkillServiceError(
        409,
        "A skill with this slug already exists.",
      );
    }
    return slug;
  }

  const base = slugifySkill(name) || "skill";
  let candidate = base;
  for (let attempt = 1; attempt <= 5; attempt++) {
    if (!(await findSkillBySlug(candidate))) return candidate;
    candidate = `${base}-${attempt + 1}`;
  }
  throw new SkillServiceError(409, "Could not generate a unique slug.");
}

export async function listSkills(query: SkillListQuery, isAdmin: boolean) {
  try {
    return await findSkills(query, isAdmin);
  } catch (error) {
    handleServiceError(error);
  }
}

export async function getPublicActiveSkills(): Promise<SkillDTO[]> {
  try {
    return await findActiveSkills();
  } catch (error) {
    console.error("Failed to load active skills:", error);
    return [];
  }
}

/** Cached public read tagged for immediate invalidation after admin edits. */
export async function getCachedActiveSkills(): Promise<SkillDTO[]> {
  "use cache";
  cacheTag(SKILLS_CACHE_TAG);
  return getPublicActiveSkills();
}

export async function getSkillForViewer(
  id: string,
  isAdmin: boolean,
): Promise<SkillDTO> {
  if (!isValidSkillId(id)) {
    throw new SkillServiceError(400, "Invalid skill ID.");
  }
  try {
    const skill = await findSkillById(id);
    if (!skill) throw new SkillServiceError(404, "Skill not found.");
    if (!isAdmin && !skill.isActive) {
      throw new SkillServiceError(404, "Skill not found.");
    }
    return skill;
  } catch (error) {
    handleServiceError(error);
  }
}

export async function createSkillRecord(input: SkillInput): Promise<SkillDTO> {
  try {
    const slug = await uniqueSkillSlug(input.name, input.slug);
    return await createSkill({ ...input, slug });
  } catch (error) {
    handleServiceError(error);
  }
}

export async function updateSkillRecord(
  id: string,
  input: SkillUpdateInput,
): Promise<SkillDTO> {
  if (!isValidSkillId(id)) {
    throw new SkillServiceError(400, "Invalid skill ID.");
  }
  try {
    const existing = await findSkillById(id);
    if (!existing) throw new SkillServiceError(404, "Skill not found.");
    const data = input.slug
      ? { ...input, slug: slugifySkill(input.slug) }
      : input;
    const updated = await updateSkill(id, data);
    if (!updated) throw new SkillServiceError(404, "Skill not found.");
    return updated;
  } catch (error) {
    handleServiceError(error);
  }
}

export async function deleteSkillRecord(id: string): Promise<void> {
  if (!isValidSkillId(id)) {
    throw new SkillServiceError(400, "Invalid skill ID.");
  }
  try {
    const removed = await deleteSkill(id);
    if (!removed) throw new SkillServiceError(404, "Skill not found.");
  } catch (error) {
    handleServiceError(error);
  }
}
