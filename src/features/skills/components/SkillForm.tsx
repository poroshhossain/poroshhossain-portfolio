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
import type { SkillDTO } from "@/features/skills/repositories/skill.repository";
import {
  SKILL_CATEGORIES,
  type SkillInput,
} from "@/features/skills/validations/skill.schema";

const formSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(80),
  slug: z
    .string()
    .trim()
    .regex(/^[a-z0-9-]*$/, "Use lowercase letters, numbers and hyphens")
    .max(100),
  category: z.enum(SKILL_CATEGORIES),
  icon: z.string().trim().max(500),
  proficiency: z
    .string()
    .trim()
    .refine(
      (value) => value === "" || (/^\d+$/.test(value) && Number(value) <= 100),
      "Enter a number between 0 and 100",
    ),
  featured: z.boolean(),
  isActive: z.boolean(),
  displayOrder: z.number().int().min(0).max(9999),
});

type FormValues = z.infer<typeof formSchema>;

function defaults(initial?: SkillDTO): FormValues {
  return {
    name: initial?.name ?? "",
    slug: initial?.slug ?? "",
    category: initial?.category ?? "Frontend",
    icon: initial?.icon ?? "",
    proficiency:
      initial?.proficiency === null || initial?.proficiency === undefined
        ? ""
        : String(initial.proficiency),
    featured: initial?.featured ?? false,
    isActive: initial?.isActive ?? true,
    displayOrder: initial?.displayOrder ?? 0,
  };
}

function toPayload(values: FormValues): SkillInput {
  return {
    name: values.name,
    slug: values.slug || undefined,
    category: values.category,
    icon: values.icon,
    proficiency: values.proficiency === "" ? null : Number(values.proficiency),
    featured: values.featured,
    isActive: values.isActive,
    displayOrder: values.displayOrder,
  };
}

export function SkillForm({ initial }: { initial?: SkillDTO }) {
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
        initial ? `/api/skills/${initial.id}` : "/api/skills",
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
            : "Could not save skill.";
        throw new Error(message);
      }
      toast.success(initial ? "Skill updated." : "Skill created.");
      router.push("/dashboard/skills");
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
            {initial ? "Edit skill" : "New skill"}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {initial
              ? "Update this skill's details and visibility."
              : "Add a technology or tool to your portfolio."}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          render={<Link href="/dashboard/skills" />}
        >
          Back to skills
        </Button>
      </header>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Skill details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="skill-name">Name</Label>
              <Input id="skill-name" {...register("name")} placeholder="TypeScript" />
              {errors.name ? (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.name.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-slug">Slug (auto-generated if blank)</Label>
              <Input id="skill-slug" {...register("slug")} placeholder="typescript" />
              {errors.slug ? (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.slug.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-category">Category</Label>
              <select
                id="skill-category"
                {...register("category")}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                {SKILL_CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-icon">Icon identifier or URL</Label>
              <Input
                id="skill-icon"
                {...register("icon")}
                placeholder="code, database, https://…"
              />
              {errors.icon ? (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.icon.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-proficiency">Proficiency (0–100, optional)</Label>
              <Input
                id="skill-proficiency"
                type="number"
                min={0}
                max={100}
                {...register("proficiency")}
              />
              {errors.proficiency ? (
                <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                  {errors.proficiency.message}
                </p>
              ) : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="skill-order">Display order</Label>
              <Input
                id="skill-order"
                type="number"
                min={0}
                {...register("displayOrder", { valueAsNumber: true })}
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                {...register("featured")}
                className="size-4 accent-accent"
              />
              Featured skill
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                {...register("isActive")}
                className="size-4 accent-accent"
              />
              Active (visible on portfolio)
            </label>
          </CardContent>
        </Card>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
          {isSubmitting ? "Saving…" : initial ? "Save changes" : "Create skill"}
        </Button>
      </form>
    </div>
  );
}
