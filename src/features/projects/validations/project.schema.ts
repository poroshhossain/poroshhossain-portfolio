import { z } from "zod";

const urlString = z
  .string()
  .trim()
  .max(2048)
  .refine(
    (value) => value === "" || /^https?:\/\/[^\s.]+\.[^\s]+$/.test(value),
    "Must be a valid http(s) URL",
  );

const optionalUrl = urlString.optional().default("");
const imageUrlList = z.array(urlString).max(10).default([]);
const stringList = z
  .array(z.string().trim().min(1).max(80))
  .max(30)
  .default([]);

export const projectFieldsSchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(120),
  slug: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug must use lowercase letters, numbers and hyphens",
    )
    .max(140)
    .optional()
    .or(z.literal("")),
  shortDescription: z.string().trim().max(240).optional().default(""),
  description: z.string().trim().max(10000).optional().default(""),
  thumbnail: optionalUrl.default(""),
  images: imageUrlList,
  technologies: stringList,
  category: z.string().trim().max(60).optional().default(""),
  githubUrl: optionalUrl.default(""),
  liveUrl: optionalUrl.default(""),
  challenges: z.array(z.string().trim().max(1000)).max(20).default([]),
  solutions: z.array(z.string().trim().max(1000)).max(20).default([]),
  featured: z.boolean().default(false),
  status: z.enum(["draft", "published"]).default("draft"),
  displayOrder: z.number().int().min(0).max(9999).default(0),
});

export const createProjectSchema = projectFieldsSchema;
export const updateProjectSchema = projectFieldsSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field is required",
);

export const projectListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  status: z.enum(["all", "draft", "published"]).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type ProjectInput = z.infer<typeof createProjectSchema>;
export type ProjectUpdateInput = z.infer<typeof updateProjectSchema>;
export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;

/** Turns a title into a URL-safe slug (used when slug is omitted). */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 140);
}
