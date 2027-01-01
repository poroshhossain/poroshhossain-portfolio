import { profile } from "@/data/profile";
import { projects as seedProjects } from "@/data/projects";
import { skillGroups as seedSkillGroups } from "@/data/skills";
import { getDb } from "@/lib/db";

/** Single typed collection map for MongoDB-backed portfolio content. */
export const CONTENT_COLLECTIONS = {
  profile: "portfolio_profile",
  projects: "portfolio_projects",
  skills: "portfolio_skills",
  services: "portfolio_services",
  about: "portfolio_about",
  socialLinks: "portfolio_social_links",
  resume: "portfolio_resume",
  seo: "portfolio_seo",
  general: "portfolio_general",
} as const;

export type ProjectRecord = {
  _id?: unknown;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  technologies: string[];
  liveDemoUrl?: string;
  githubUrl?: string;
  category?: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt?: Date;
  updatedAt?: Date;
};

export type DashboardStats = {
  totalProjects: number;
  featuredProjects: number;
  totalSkills: number;
  totalServices: number;
  recentProjects: Array<{
    title: string;
    slug: string;
    featured: boolean;
    published: boolean;
    displayOrder: number;
  }>;
};

function fallbackStats(): DashboardStats {
  return {
    totalProjects: seedProjects.length,
    featuredProjects: 0,
    totalSkills: seedSkillGroups.reduce((sum, group) => sum + group.skills.length, 0),
    totalServices: 0,
    recentProjects: seedProjects.slice(0, 5).map((project) => ({
      title: project.title,
      slug: project.slug,
      featured: false,
      published: true,
      displayOrder: 0,
    })),
  };
}

/** Server-only aggregate for the overview page; falls back to src/data/* safely. */
export async function getDashboardStats(): Promise<DashboardStats> {
  try {
    const db = getDb();
    const [projectDocs, skillCount, serviceCount] = await Promise.all([
      db
        .collection<ProjectRecord>(CONTENT_COLLECTIONS.projects)
        .find()
        .sort({ displayOrder: 1, updatedAt: -1 })
        .limit(500)
        .toArray(),
      db.collection(CONTENT_COLLECTIONS.skills).countDocuments(),
      db.collection(CONTENT_COLLECTIONS.services).countDocuments(),
    ]);

    if (projectDocs.length === 0 && skillCount === 0 && serviceCount === 0) {
      return fallbackStats();
    }

    return {
      totalProjects: projectDocs.length,
      featuredProjects: projectDocs.filter((item) => item.featured).length,
      totalSkills: skillCount || fallbackStats().totalSkills,
      totalServices: serviceCount,
      recentProjects: projectDocs.slice(0, 5).map((item) => ({
        title: item.title,
        slug: item.slug,
        featured: Boolean(item.featured),
        published:
          "status" in item
            ? (item as { status?: string }).status !== "draft"
            : "published" in item
              ? (item as { published?: boolean }).published !== false
              : true,
        displayOrder: item.displayOrder ?? 0,
      })),
    };
  } catch (error) {
    console.error("Failed to load dashboard stats:", error);
    return fallbackStats();
  }
}

export type ActivityItem = {
  id: string;
  label: string;
  timestamp: string;
  source: "database" | "placeholder";
};

/** Real MongoDB activity plus an explicit placeholder when no records exist. */
export async function getRecentActivity(): Promise<ActivityItem[]> {
  try {
    const doc = await getDb()
      .collection<{ _id: string; updatedAt?: Date }>("contact_settings")
      .findOne(
        { _id: "floating_widget" },
        { projection: { updatedAt: 1 } },
      );
    const updatedAt = doc?.updatedAt;
    if (updatedAt instanceof Date) {
      return [
        {
          id: "contact-settings",
          label: "Contact settings updated",
          timestamp: updatedAt.toISOString(),
          source: "database",
        },
      ];
    }
  } catch (error) {
    console.error("Failed to load recent activity:", error);
  }
  return [
    {
      id: "no-activity",
      label: "No database activity yet — content modules are still static placeholders",
      timestamp: "Placeholder",
      source: "placeholder",
    },
  ];
}

export function getAdminIdentity() {
  return { name: profile.name, role: profile.role };
}
