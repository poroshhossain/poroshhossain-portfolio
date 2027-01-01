"use client";

import { Award, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import type { SkillDTO } from "@/features/skills/repositories/skill.repository";
import { SKILL_CATEGORIES } from "@/features/skills/validations/skill.schema";

type SkillsResponse = {
  items: SkillDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function SkillsTable() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<SkillsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<SkillDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSkills = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        category,
        page: String(page),
        limit: "20",
      });
      if (query) params.set("q", query);
      const response = await fetch(`/api/skills?${params}`, { signal });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not load skills.";
        throw new Error(message);
      }
      setData(payload as SkillsResponse);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(caught instanceof Error ? caught.message : "Could not load skills.");
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [query, category, page]);

  useEffect(() => {
    const controller = new AbortController();
    void loadSkills(controller.signal);
    return () => controller.abort();
  }, [loadSkills]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/skills/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not delete skill.";
        throw new Error(message);
      }
      toast.success("Skill deleted.");
      setDeleteTarget(null);
      void loadSkills();
    } catch (caught) {
      toast.error(caught instanceof Error ? caught.message : "Delete failed.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Skills
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage technologies shown on your portfolio.
          </p>
        </div>
        <Button render={<Link href="/dashboard/skills/new" />} size="sm">
          <Plus aria-hidden="true" />
          New skill
        </Button>
      </header>

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setPage(1);
              setQuery(search.trim());
            }}
            className="flex min-w-56 flex-1 items-center gap-2"
          >
            <Search className="size-4 text-muted" aria-hidden="true" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search skills…"
              aria-label="Search skills"
            />
          </form>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="all">All categories</option>
            {SKILL_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {error ? (
            <p
              role="alert"
              className="py-10 text-center text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          ) : loading && !data ? (
            <p className="py-10 text-center text-sm text-muted" aria-busy="true">
              Loading skills…
            </p>
          ) : !data || data.items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium">No skills found</p>
              <p className="mt-1 text-sm text-muted">
                Add a skill or adjust the search filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="py-3 pr-4 font-medium">Skill</th>
                      <th className="py-3 pr-4 font-medium">Category</th>
                      <th className="py-3 pr-4 font-medium">Proficiency</th>
                      <th className="py-3 pr-4 font-medium">Featured</th>
                      <th className="py-3 pr-4 font-medium">Active</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.items.map((skill) => (
                      <tr key={skill.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="grid size-8 shrink-0 place-items-center rounded-md bg-accent/10 font-mono text-xs font-semibold text-accent-soft"
                            >
                              {skill.icon ? skill.icon.slice(0, 2).toUpperCase() : "•"}
                            </span>
                            <span className="font-medium">{skill.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-muted">{skill.category}</td>
                        <td className="py-3 pr-4 text-muted">
                          {skill.proficiency === null
                            ? "—"
                            : `${skill.proficiency}%`}
                        </td>
                        <td className="py-3 pr-4">
                          {skill.featured ? (
                            <Award
                              className="size-4 text-accent"
                              aria-label="Featured"
                            />
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full border border-border px-2 py-0.5 text-xs">
                            {skill.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              render={
                                <Link
                                  href={`/dashboard/skills/${skill.id}/edit`}
                                />
                              }
                              aria-label={`Edit ${skill.name}`}
                            >
                              <Pencil aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteTarget(skill)}
                              aria-label={`Delete ${skill.name}`}
                            >
                              <Trash2 aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
                <span>
                  {data.total} skill{data.total === 1 ? "" : "s"} · Page{" "}
                  {data.page} of {data.totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= data.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete skill?"
        description={`"${deleteTarget?.name ?? ""}" will be permanently removed.`}
        pending={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
