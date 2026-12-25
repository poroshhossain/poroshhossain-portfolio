import {
  Atom,
  Blocks,
  Braces,
  Database,
  Hexagon,
  type LucideIcon,
  Server,
  ShoppingBag,
  Triangle,
  Wind,
} from "lucide-react";
import { cn } from "@/lib/utils";

type TechItem = {
  name: string;
  Icon: LucideIcon;
};

const DEFAULT_TECH_STACK: TechItem[] = [
  { name: "Next.js", Icon: Triangle },
  { name: "React", Icon: Atom },
  { name: "TypeScript", Icon: Braces },
  { name: "Node.js", Icon: Hexagon },
  { name: "Express.js", Icon: Server },
  { name: "MongoDB", Icon: Database },
  { name: "Tailwind CSS", Icon: Wind },
  { name: "Headless WordPress", Icon: Blocks },
  { name: "WooCommerce", Icon: ShoppingBag },
];

/**
 * Scoped CSS keeps the animation self-contained — no global stylesheet edits,
 * no client JS, and no extra dependencies. Two identical halves shifted by
 * -50% produce a seamless loop; hover and reduced-motion pause the track.
 */
const marqueeStyles = `
@keyframes tech-marquee-scroll {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(-50%, 0, 0); }
}
.tech-marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
  animation: tech-marquee-scroll 34s linear infinite;
}
.tech-marquee:hover .tech-marquee-track,
.tech-marquee:focus-within .tech-marquee-track {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .tech-marquee-track {
    animation: none;
    will-change: auto;
  }
}
`;

function MarqueeGroup({
  items,
  hidden,
}: {
  items: readonly TechItem[];
  hidden: boolean;
}) {
  return (
    <ul
      className="flex shrink-0 items-center gap-6 pr-6 sm:gap-10 sm:pr-10"
      {...(hidden ? { "aria-hidden": true } : undefined)}
    >
      {items.map(({ name, Icon }) => (
        <li
          key={name}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          <Icon
            className="size-3.5 shrink-0 text-indigo-400 sm:size-4"
            aria-hidden="true"
          />
          <span className="font-mono text-[11px] font-medium tracking-wide text-zinc-300 sm:text-sm">
            {name}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function TechStackMarquee({
  items = DEFAULT_TECH_STACK,
  label = "Technology stack",
  className,
}: Readonly<{
  items?: readonly TechItem[];
  label?: string;
  className?: string;
}>) {
  return (
    <section
      aria-label={label}
      className={cn(
        "tech-marquee relative overflow-hidden border-y border-white/10 bg-[#121216] py-4 sm:py-5",
        className,
      )}
    >
      <style>{marqueeStyles}</style>

      <div className="overflow-hidden">
        <div className="tech-marquee-track">
          <MarqueeGroup items={items} hidden={false} />
          <MarqueeGroup items={items} hidden />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#121216] to-transparent sm:w-20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#121216] to-transparent sm:w-20"
      />
    </section>
  );
}
