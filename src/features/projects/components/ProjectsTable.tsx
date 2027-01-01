"use client";

import { Pencil, Plus, Search, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import type { ProjectDTO } from "@/features/projects/repositories/project.repository";

type ProjectsResponse = {
  items: ProjectDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export function ProjectsTable() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<ProjectsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProjects = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        status,
        page: String(page),
        limit: "10",
      });
      if (query) params.set("q", query);
      const response = await fetch(`/api/projects?${params}`, { signal });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not load projects.";
        throw new Error(message);
      }
      setData(payload as ProjectsResponse);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") return;
      setError(
        caught instanceof Error ? caught.message : "Could not load projects.",
      );
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [query, status, page]);

  useEffect(() => {
    const controller = new AbortController();
    void loadProjects(controller.signal);
    return () => controller.abort();
  }, [loadProjects]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const response = await fetch(`/api/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload: unknown = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message =
          typeof payload === "object" && payload !== null && "error" in payload
            ? String((payload as { error: unknown }).error)
            : "Could not delete project.";
        throw new Error(message);
      }
      toast.success("Project deleted.");
      setDeleteTarget(null);
      void loadProjects();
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
            Projects
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create, edit and publish portfolio projects.
          </p>
        </div>
        <Button
          render={<Link href="/dashboard/projects/new" />}
          size="sm"
        >
          <Plus aria-hidden="true" />
          New project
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
              placeholder="Search title, technology or category…"
              aria-label="Search projects"
            />
          </form>
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="h-10 rounded-lg border border-border bg-background px-3 text-sm text-foreground"
          >
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </CardContent>
      </Card>

      <Card>
        <CardContent>
          {error ? (
            <p role="alert" className="py-10 text-center text-sm text-red-600 dark:text-red-400">
              {error}
            </p>
          ) : loading && !data ? (
            <p className="py-10 text-center text-sm text-muted" aria-busy="true">
              Loading projects…
            </p>
          ) : !data || data.items.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-sm font-medium">No projects found</p>
              <p className="mt-1 text-sm text-muted">
                Create your first project or adjust the search filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="py-3 pr-4 font-medium">Project</th>
                      <th className="py-3 pr-4 font-medium">Technologies</th>
                      <th className="py-3 pr-4 font-medium">Status</th>
                      <th className="py-3 pr-4 font-medium">Featured</th>
                      <th className="py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.items.map((project) => (
                      <tr key={project.id}>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-3">
                            <span className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                              {project.thumbnail ? (
                                <Image
                                  src={project.thumbnail}
                                  alt=""
                                  fill
                                  unoptimized
                                  sizes="48px"
                                  className="object-cover"
                                />
                              ) : null}
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-medium">{project.title}</p>
                              <p className="truncate font-mono text-xs text-muted">
                                /{project.slug}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {project.technologies.slice(0, 3).map((tech) => (
                              <span
                                key={tech}
                                className="rounded-full border border-border px-2 py-0.5 text-xs text-muted"
                              >
                                {tech}
                              </span>
                            ))}
                            {project.technologies.length > 3 ? (
                              <span className="text-xs text-muted">
                                +{project.technologies.length - 3}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full border border-border px-2 py-0.5 text-xs">
                            {project.status === "published"
                              ? "Published"
                              : "Draft"}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          {project.featured ? (
                            <Star
                              className="size-4 fill-accent text-accent"
                              aria-label="Featured"
                            />
                          ) : (
                            <span className="text-xs text-muted">—</span>
                          )}
                        </td>
                        <td className="py-3">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              render={<Link href={`/dashboard/projects/${project.id}`} />}
                              aria-label={`Edit ${project.title}`}
                            >
                              <Pencil aria-hidden="true" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setDeleteTarget(project)}
                              aria-label={`Delete ${project.title}`}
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
                  {data.total} project{data.total === 1 ? "" : "s"} · Page{" "}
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
        title="Delete project?"
        description={`"${deleteTarget?.title ?? ""}" will be permanently removed. This cannot be undone.`}
        pending={deleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
