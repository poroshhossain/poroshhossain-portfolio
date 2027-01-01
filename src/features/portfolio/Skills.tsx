import { Code2, Database, Server, Wrench } from "lucide-react";
import Image from "next/image";
import { Section } from "@/components/ui/Section";
import { skillGroups } from "@/data/skills";
import { getCachedActiveSkills } from "@/features/skills/services/skill.service";
import type { SkillGroup } from "@/lib/types";

const groupIcons: Record<SkillGroup["icon"], typeof Code2> = {
  code: Code2,
  server: Server,
  database: Database,
  tools: Wrench,
};

function fallbackGroups(): SkillGroup[] {
  return skillGroups;
}

async function loadGroups(): Promise<
  Array<{
    title: string;
    icon: string;
    skills: Array<{ name: string; icon: string; proficiency: number | null }>;
  }>
> {
  const active = await getCachedActiveSkills();
  if (active.length === 0) {
    return fallbackGroups().map((group) => ({
      title: group.title,
      icon: group.icon,
      skills: group.skills.map((name) => ({
        name,
        icon: "",
        proficiency: null,
      })),
    }));
  }

  const grouped = new Map<
    string,
    Array<{ name: string; icon: string; proficiency: number | null }>
  >();
  for (const skill of active) {
    const list = grouped.get(skill.category) ?? [];
    list.push({
      name: skill.name,
      icon: skill.icon,
      proficiency: skill.proficiency,
    });
    grouped.set(skill.category, list);
  }
  return [...grouped.entries()].map(([title, skills]) => ({
    title,
    icon: "code",
    skills,
  }));
}

function SkillIcon({ icon, categoryIcon }: { icon: string; categoryIcon: string }) {
  if (icon.startsWith("http")) {
    return (
      <Image
        src={icon}
        alt=""
        width={16}
        height={16}
        unoptimized
        className="size-4 shrink-0 rounded-sm object-contain"
      />
    );
  }
  const key = (icon || categoryIcon) as SkillGroup["icon"];
  const Icon = groupIcons[key] ?? Code2;
  return <Icon className="size-4" aria-hidden="true" />;
}

export async function Skills() {
  const groups = await loadGroups();
  return (
    <Section
      id="skills"
      title="Skills"
      lead="Technologies and tools I work with, grouped by focus area."
    >
      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((group) => (
          <li key={group.title}>
            <div className="card h-full p-6 transition-shadow duration-200 hover:shadow-md">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="grid size-9 shrink-0 place-items-center rounded-md bg-accent/10 text-accent-soft"
                >
                  <SkillIcon icon="" categoryIcon={group.icon} />
                </span>
                <h3 className="font-semibold tracking-tight">{group.title}</h3>
              </div>
              <ul
                className="mt-4 flex flex-wrap gap-2"
                aria-label={`${group.title} skills`}
              >
                {group.skills.map((skill) => (
                  <li
                    key={skill.name}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted"
                    title={
                      skill.proficiency === null
                        ? undefined
                        : `Proficiency: ${skill.proficiency}%`
                    }
                  >
                    {skill.icon ? (
                      <SkillIcon icon={skill.icon} categoryIcon={group.icon} />
                    ) : null}
                    {skill.name}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
