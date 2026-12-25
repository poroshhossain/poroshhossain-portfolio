import { ArrowRight, Download } from "lucide-react";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { SocialLinkButton } from "@/components/ui/SocialLinkButton";
import { profile } from "@/data/profile";
import { initialsOf } from "@/lib/utils";

/**
 * Above-the-fold introduction. Server-rendered; only the navbar and the
 * contact form need client JS. Visual effects are pure CSS/Tailwind — no
 * extra stylesheets or client components.
 */
export function Hero() {
  const initials = initialsOf(profile.name);

  return (
    <section
      id="home"
      aria-label="Introduction"
      className="relative overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-accent/10 blur-3xl lg:top-1/4 lg:right-0 lg:left-auto lg:translate-x-1/4"
      />

      <Container className="relative grid items-center gap-8 pt-14 pb-8 sm:gap-12 sm:pt-20 sm:pb-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 lg:pt-24 lg:pb-12">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-border bg-surface px-3.5 py-1.5 font-mono text-xs font-medium tracking-wide text-accent-soft shadow-sm">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full bg-accent motion-safe:animate-pulse"
            />
            {profile.role}
          </p>

          <h1 className="mt-7 text-5xl font-semibold tracking-tighter text-balance sm:text-6xl lg:text-7xl">
            {profile.name}
          </h1>

          <p className="mt-6 border-l-2 border-accent pl-4 text-xl font-medium tracking-tight text-pretty text-foreground/90 sm:text-2xl">
            {profile.headline}
          </p>

          <p className="mt-5 max-w-xl text-base leading-7 text-muted">
            {profile.intro}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink
              href="#projects"
              variant="primary"
              icon={<ArrowRight className="size-4" aria-hidden="true" />}
            >
              View Projects
            </ButtonLink>
            <ButtonLink
              href="/resume.pdf"
              download
              variant="outline"
              icon={<Download className="size-4" aria-hidden="true" />}
            >
              Download Resume
            </ButtonLink>
          </div>

          <div className="mt-10 flex items-center gap-4">
            <span className="font-mono text-[11px] font-medium uppercase tracking-widest text-muted">
              Connect
            </span>
            <span aria-hidden="true" className="h-px flex-1 bg-border" />
            <ul
              className="flex items-center gap-1"
              aria-label="Social profiles"
            >
              {profile.socials.map((social) => (
                <li key={social.href}>
                  <SocialLinkButton social={social} />
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-sm lg:max-w-none lg:justify-self-end">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-4 rounded-[2.5rem] bg-accent/10 blur-2xl"
          />
          <div className="relative rounded-3xl border border-border bg-surface p-2.5 shadow-xl shadow-foreground/5 transition-transform duration-500 ease-out motion-safe:hover:-translate-y-1">
            {profile.profilePhoto ? (
              <Image
                src={profile.profilePhoto.src}
                alt={profile.profilePhoto.alt}
                width={1024}
                height={1024}
                sizes="(max-width: 1024px) 90vw, 420px"
                className="aspect-square w-full rounded-[1.5rem] object-cover object-top"
                priority
              />
            ) : (
              <div
                role="img"
                aria-label="Profile photo placeholder"
                className="grid aspect-square w-full place-items-center rounded-[1.5rem] bg-background text-5xl font-semibold text-muted"
              >
                <span aria-hidden="true">{initials}</span>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
