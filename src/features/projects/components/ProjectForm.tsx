"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { ProjectDTO } from "@/features/projects/repositories/project.repository";
import type { ProjectInput } from "@/features/projects/validations/project.schema";

const splitLines = (value: string) =>
  value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);

const formSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(120),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and hyphens")
    .max(140),
  shortDescription: z.string().trim().max(240),
  description: z.string().trim().max(10000),
  thumbnail: z.string().trim().max(2048),
  images: z.string().trim().max(8000),
  technologies: z.string().trim().max(2000),
  category: z.string().trim().max(60),
  githubUrl: z.string().trim().max(2048),
  liveUrl: z.string().trim().max(2048),
  challenges: z.string().trim().max(8000),
  solutions: z.string().trim().max(8000),
  featured: z.boolean(),
  status: z.enum(["draft", "published"]),
  displayOrder: z.number().int().min(0).max(9999),
});

type FormValues = z.infer<typeof formSchema>;

function defaults(initial?: ProjectDTO): FormValues {
  return {
    title: initial?.title ?? "",
    slug: initial?.slug ?? "",
    shortDescription: initial?.shortDescription ?? "",
    description: initial?.description ?? "",
    thumbnail: initial?.thumbnail ?? "",
    images: initial?.images.join(", ") ?? "",
    technologies: initial?.technologies.join(", ") ?? "",
    category: initial?.category ?? "",
    githubUrl: initial?.githubUrl ?? "",
    liveUrl: initial?.liveUrl ?? "",
    challenges: initial?.challenges.join("\n") ?? "",
    solutions: initial?.solutions.join("\n") ?? "",
    featured: initial?.featured ?? false,
    status: initial?.status ?? "draft",
    displayOrder: initial?.displayOrder ?? 0,
  };
}

function toPayload(values: FormValues): ProjectInput {
  return {
    title: values.title,
    slug: values.slug || undefined,
    shortDescription: values.shortDescription,
    description: values.description,
    thumbnail: values.thumbnail,
    images: splitLines(values.images),
    technologies: splitLines(values.technologies),
    category: values.category,
    githubUrl: values.githubUrl,
    liveUrl: values.liveUrl,
    challenges: splitLines(values.challenges),
    solutions: splitLines(values.solutions),
    featured: values.featured,
    status: values.status,
    displayOrder: values.displayOrder,
  };
}

export function ProjectForm({ initial }: { initial?: ProjectDTO }) {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: defaults(initial),
  });

  async function onSubmit(values: FormValues) {
    try {
      const response = await fetch(
        initial ? `/api/projects/${initial.id}` : "/api/projects",
        {
          method: initial ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(toPayload(values)),
        },
      );
      const payload: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not save project.";
        throw new Error(message);
      }
      toast.success(initial ? "Project updated." : "Project created.");
      router.push("/dashboard/projects");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed.");
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {initial ? "Edit project" : "New project"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {initial
              ? "Update project details and publishing state."
              : "Add a new project to your portfolio."}
          </p>
        </div>
        <Button variant="outline" size="sm" render={<Link href="/dashboard/projects" />}>
          Back to projects
        </Button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Project information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-title">Title</Label>
              <Input id="project-title" {...register("title")} />
              {errors.title ? <FieldError message={errors.title.message} /> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-slug">Slug (auto-generated if blank)</Label>
              <Input id="project-slug" {...register("slug")} placeholder="my-project" />
              {errors.slug ? <FieldError message={errors.slug.message} /> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-category">Category</Label>
              <Input id="project-category" {...register("category")} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-short">Short description</Label>
              <Input id="project-short" {...register("shortDescription")} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-description">Description</Label>
              <textarea
                id="project-description"
                rows={5}
                {...register("description")}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent"
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-tech">Technologies (comma separated)</Label>
              <Input id="project-tech" {...register("technologies")} placeholder="Next.js, TypeScript, MongoDB" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Images & links</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-thumbnail">Cover image URL</Label>
              <Input id="project-thumbnail" {...register("thumbnail")} placeholder="https://…" />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="project-images">Additional image URLs (comma separated)</Label>
              <Input id="project-images" {...register("images")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-github">GitHub URL</Label>
              <Input id="project-github" {...register("githubUrl")} placeholder="https://github.com/…" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-live">Live demo URL</Label>
              <Input id="project-live" {...register("liveUrl")} placeholder="https://…" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-challenges">Challenges (one per line)</Label>
              <textarea
                id="project-challenges"
                rows={3}
                {...register("challenges")}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-solutions">Solutions (one per line)</Label>
              <textarea
                id="project-solutions"
                rows={3}
                {...register("solutions")}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus-visible:border-accent"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Publishing</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-end gap-6">
            <div className="space-y-2">
              <Label htmlFor="project-status">Status</Label>
              <select
                id="project-status"
                {...register("status")}
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="project-order">Display order</Label>
              <Input
                id="project-order"
                type="number"
                min={0}
                {...register("displayOrder", { valueAsNumber: true })}
                className="w-28"
              />
            </div>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input
                type="checkbox"
                {...register("featured")}
                className="size-4 accent-accent"
              />
              Featured project
            </label>
          </CardContent>
        </Card>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? "Saving…" : initial ? "Save changes" : "Create project"}
        </Button>
      </form>
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-xs text-red-600 dark:text-red-400">
      {message}
    </p>
  ) : null;
}
