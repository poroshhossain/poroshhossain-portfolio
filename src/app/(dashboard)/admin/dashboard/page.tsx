import {
  ArrowUpRight,
  BriefcaseBusiness,
  ExternalLink,
  FolderKanban,
  Layers3,
  Sparkles,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getDashboardStats,
  getRecentActivity,
} from "@/features/admin/content.repository";
import { requireAdmin } from "@/features/auth/require-admin";

export const metadata = {
  title: "Admin · Dashboard",
  robots: { index: false, follow: false },
};

const quickActions = [
  { label: "Manage projects", href: "/admin/projects" },
  { label: "Contact settings", href: "/admin/settings" },
  { label: "View live portfolio", href: "/" },
];

export default async function AdminDashboardPage() {
  await requireAdmin();
  const [stats, activity] = await Promise.all([
    getDashboardStats(),
    getRecentActivity(),
  ]);
  const cards = [
    { label: "Total projects", value: stats.totalProjects, Icon: FolderKanban },
    {
      label: "Featured projects",
      value: stats.featuredProjects,
      Icon: Sparkles,
    },
    { label: "Total skills", value: stats.totalSkills, Icon: Layers3 },
    { label: "Total services", value: stats.totalServices, Icon: Wrench },
  ];

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted">
            Overview of your portfolio content and quick actions.
          </p>
        </div>
        <Button variant="outline" size="sm" render={<Link href="/" target="_blank" />}>
          <ExternalLink aria-hidden="true" />
          View live portfolio
        </Button>
      </header>

      <section aria-label="Content statistics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, Icon }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <CardDescription className="text-xs font-medium uppercase tracking-wide">
                {label}
              </CardDescription>
              <span
                aria-hidden="true"
                className="grid size-8 place-items-center rounded-lg bg-accent/10 text-accent-soft"
              >
                <Icon className="size-4" />
              </span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold tracking-tight">{value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <div>
              <CardTitle>Recent projects</CardTitle>
              <CardDescription>Latest entries in your portfolio.</CardDescription>
            </div>
            <Button variant="ghost" size="sm" render={<Link href="/admin/projects" />}>
              View all
              <ArrowUpRight aria-hidden="true" />
            </Button>
          </CardHeader>
          <CardContent>
            {stats.recentProjects.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted">
                No projects yet. Create your first project to see it here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border text-xs uppercase tracking-wide text-muted">
                    <tr>
                      <th className="py-2.5 pr-4 font-medium">Title</th>
                      <th className="py-2.5 pr-4 font-medium">Slug</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {stats.recentProjects.map((project) => (
                      <tr key={project.slug}>
                        <td className="py-3 pr-4 font-medium">{project.title}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-muted">
                          /{project.slug}
                        </td>
                        <td className="py-3 pr-4">
                          <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted">
                            {project.published ? "Published" : "Draft"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Jump straight to common tasks.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {quickActions.map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm transition-colors hover:bg-foreground/5"
              >
                <span className="flex items-center gap-2">
                  <BriefcaseBusiness className="size-4 text-accent-soft" aria-hidden="true" />
                  {action.label}
                </span>
                <ArrowUpRight className="size-4 text-muted" aria-hidden="true" />
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>
            Database records are labeled separately from placeholders.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border text-sm">
            {activity.map((item) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3"
              >
                <span className="flex items-center gap-2">
                  <span className="font-medium">{item.label}</span>
                  <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] uppercase text-muted">
                    {item.source === "database" ? "Database" : "Placeholder"}
                  </span>
                </span>
                <span className="font-mono text-xs text-muted">
                  {item.timestamp}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
