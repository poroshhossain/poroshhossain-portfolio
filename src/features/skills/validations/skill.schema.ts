import { z } from "zod";

export const SKILL_CATEGORIES = [
  "Frontend",
  "Backend",
  "Database",
  "CMS",
  "Analytics",
  "Tools",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

const iconSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (value) =>
      value === "" ||
      /^[a-z0-9-]+$/.test(value) ||
      /^https?:\/\/[^\s.]+\.[^\s]+$/.test(value),
    "Use an icon identifier (e.g. code) or an http(s) URL",
  )
  .optional()
  .default("");

export const skillFieldsSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens")
    .max(100)
    .optional()
    .or(z.literal("")),
  category: z.enum(SKILL_CATEGORIES),
  icon: iconSchema,
  proficiency: z
    .number()
    .int()
    .min(0)
    .max(100)
    .nullable()
    .optional()
    .default(null),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const createSkillSchema = skillFieldsSchema;
export const updateSkillSchema = skillFieldsSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field is required",
);

export const skillListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.union([z.enum(SKILL_CATEGORIES), z.literal("all")]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type SkillInput = z.infer<typeof createSkillSchema>;
export type SkillUpdateInput = z.infer<typeof updateSkillSchema>;
export type SkillListQuery = z.infer<typeof skillListQuerySchema>;

export function slugifySkill(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}
