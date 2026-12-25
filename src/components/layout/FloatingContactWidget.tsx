import { SocialIcon } from "@/components/ui/SocialLinkButton";
import { profile } from "@/data/profile";
import type { SocialKind } from "@/lib/types";
import { cn } from "@/lib/utils";

export type FloatingContact = {
  label: string;
  href: string;
  icon: SocialKind;
};

/**
 * Set your WhatsApp number in international format, digits only (no "+" or
 * spaces), e.g. "8801XXXXXXXXX". Or set `profile.whatsapp` to a full wa.me URL
 * in src/data/profile.ts — that value takes precedence.
 */
const WHATSAPP_NUMBER = "";

const github = profile.socials.find((social) => social.icon === "github");
const linkedin = profile.socials.find((social) => social.icon === "linkedin");

const DEFAULT_CONTACTS: readonly FloatingContact[] = [
  {
    label: "WhatsApp",
    icon: "whatsapp",
    href:
      profile.whatsapp ??
      (WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}` : "https://wa.me/"),
  },
  ...(linkedin
    ? [{ label: linkedin.label, href: linkedin.href, icon: linkedin.icon }]
    : []),
  ...(github
    ? [{ label: github.label, href: github.href, icon: github.icon }]
    : []),
  {
    label: "Email",
    icon: "email",
    href: `mailto:${profile.email}`,
  },
];

/** External links open in a new tab; mailto links stay in the current tab. */
function isExternal(href: string) {
  return href.startsWith("http");
}

/** Recognizable WhatsApp mark (Simple Icons, CC0), rendered with currentColor. */
function WhatsAppIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="size-5 sm:size-6"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.52.149-.174.198-.298.297-.497.1-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.372-.01-.571-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  );
}

/**
 * Scoped CSS keeps the entrance and single continuous WhatsApp pulse
 * self-contained — no client JS, no animation library, no global CSS edits.
 */
const widgetStyles = `
@keyframes floating-contact-enter {
  from { opacity: 0; transform: translate3d(0, 8px, 0); }
  to { opacity: 1; transform: translate3d(0, 0, 0); }
}
@keyframes floating-whatsapp-pulse {
  0% { transform: scale(1); opacity: 0.6; }
  70%, 100% { transform: scale(1.4); opacity: 0; }
}
.floating-contact-shell {
  animation: floating-contact-enter 0.45s ease-out both;
}
.floating-whatsapp-ring {
  animation: floating-whatsapp-pulse 2.8s ease-out infinite;
}
.floating-contact-shell:hover .floating-whatsapp-ring,
.floating-contact-shell:focus-within .floating-whatsapp-ring {
  animation-play-state: paused;
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .floating-contact-shell,
  .floating-whatsapp-ring {
    animation: none;
  }
}
`;

export function FloatingContactWidget({
  contacts = DEFAULT_CONTACTS,
  className,
}: Readonly<{
  contacts?: readonly FloatingContact[];
  className?: string;
}>) {
  return (
    <aside
      aria-label="Quick contact links"
      className={cn(
        "fixed right-3 bottom-4 z-30 sm:top-1/2 sm:right-5 sm:bottom-auto sm:-translate-y-1/2",
        className,
      )}
    >
      <style>{widgetStyles}</style>
      <ul className="floating-contact-shell flex flex-col items-center gap-2 rounded-2xl border border-white/10 bg-[#121216]/80 p-2 shadow-2xl shadow-black/50 backdrop-blur-xl">
        {contacts.map(({ label, href, icon }) => {
          const isWhatsApp = icon === "whatsapp";
          const tooltip = isWhatsApp ? "Chat on WhatsApp" : label;
          return (
            <li key={`${icon}-${href}`}>
              <a
                href={href}
                aria-label={tooltip}
                {...(isExternal(href)
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : undefined)}
                className={cn(
                  "group relative grid place-items-center rounded-xl outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#121216] motion-reduce:transition-none motion-reduce:hover:scale-100",
                  isWhatsApp
                    ? "size-11 bg-[#25D366] text-[#052e16] shadow-[0_0_0_1px_rgba(37,211,102,0.35),0_6px_20px_-2px_rgba(37,211,102,0.45)] hover:scale-105 hover:bg-[#2be672] hover:shadow-[0_0_0_1px_rgba(37,211,102,0.5),0_8px_28px_rgba(37,211,102,0.6)] focus-visible:ring-[#25D366] sm:size-12"
                    : "size-9 border border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/20 hover:bg-white/10 hover:text-white focus-visible:ring-white/60 sm:size-10",
                )}
              >
                {isWhatsApp ? (
                  <span
                    aria-hidden="true"
                    className="floating-whatsapp-ring pointer-events-none absolute inset-0 rounded-xl border border-[#25D366]/70"
                  />
                ) : null}
                <span aria-hidden="true" className="grid place-items-center">
                  {isWhatsApp ? (
                    <WhatsAppIcon />
                  ) : (
                    <SocialIcon kind={icon} className="size-4" />
                  )}
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-full mr-3 hidden -translate-y-1/2 whitespace-nowrap rounded-lg border border-white/10 bg-[#121216] px-2.5 py-1.5 font-mono text-[11px] font-medium text-zinc-200 opacity-0 shadow-lg transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none sm:block"
                >
                  {tooltip}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
