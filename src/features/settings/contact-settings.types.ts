import { profile } from "@/data/profile";

export type ContactChannelKey =
  | "whatsapp"
  | "email"
  | "linkedin"
  | "github"
  | "facebook";

export type ContactChannel = {
  enabled: boolean;
  /** Normalized value: E.164 digits for WhatsApp, email address, or https URL. */
  value: string;
};

export type ContactSettings = {
  enabled: boolean;
  whatsapp: ContactChannel;
  email: ContactChannel;
  linkedin: ContactChannel;
  github: ContactChannel;
  facebook: ContactChannel;
};

export type ContactSettingsErrors = Partial<
  Record<ContactChannelKey | "enabled" | "form", string>
>;

export type ContactSettingsResult =
  | { ok: true; data: ContactSettings }
  | { ok: false; errors: ContactSettingsErrors };

const E164_DIGITS = /^[1-9]\d{7,14}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const CONTACT_CHANNEL_KEYS: readonly ContactChannelKey[] = [
  "whatsapp",
  "email",
  "linkedin",
  "github",
  "facebook",
];

/** Strips formatting (+, spaces, dashes, parens, dots) to E.164 digits only. */
export function normalizeWhatsappNumber(input: string): string {
  return input.replace(/[\s+()\-.]/g, "");
}

/** Extracts digits from a wa.me URL or plain international number. */
export function extractWhatsappDigits(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.hostname === "wa.me" || url.hostname === "api.whatsapp.com") {
      return normalizeWhatsappNumber(
        url.pathname.split("/").filter(Boolean)[0] ?? "",
      );
    }
  } catch {
    // Not a URL — treat as a raw number.
  }
  return normalizeWhatsappNumber(trimmed);
}

export function isValidWhatsappNumber(digits: string): boolean {
  return E164_DIGITS.test(digits);
}

export function isValidEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length <= 254 && EMAIL_RE.test(trimmed);
}

/** Accepts only well-formed https URLs with a hostname and no credentials. */
export function isValidSocialUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (
      url.protocol === "https:" &&
      url.hostname.includes(".") &&
      !url.username &&
      !url.password &&
      value.trim().length <= 2048
    );
  } catch {
    return false;
  }
}

/** Normalizes a channel value according to its type before validation. */
export function normalizeChannelValue(
  key: ContactChannelKey,
  value: string,
): string {
  return key === "whatsapp" ? extractWhatsappDigits(value) : value.trim();
}

export function isValidChannelValue(
  key: ContactChannelKey,
  value: string,
): boolean {
  const normalized = normalizeChannelValue(key, value);
  if (key === "whatsapp") return isValidWhatsappNumber(normalized);
  if (key === "email") return isValidEmail(normalized);
  return isValidSocialUrl(normalized);
}

export function channelHref(key: ContactChannelKey, value: string): string {
  const normalized = value.trim();
  if (key === "whatsapp") {
    const digits = extractWhatsappDigits(normalized);
    return digits ? `https://wa.me/${digits}` : "https://wa.me/";
  }
  if (key === "email") return `mailto:${normalized}`;
  return normalized;
}

/** Fallback contract reflecting current static `profile.ts` configuration. */
export function defaultContactSettings(): ContactSettings {
  const github = profile.socials.find((social) => social.icon === "github");
  const linkedin = profile.socials.find((social) => social.icon === "linkedin");
  return {
    enabled: true,
    whatsapp: {
      enabled: true,
      value: extractWhatsappDigits(profile.whatsapp ?? ""),
    },
    email: { enabled: true, value: profile.email },
    linkedin: { enabled: Boolean(linkedin), value: linkedin?.href ?? "" },
    github: { enabled: Boolean(github), value: github?.href ?? "" },
    facebook: { enabled: false, value: "" },
  };
}

function readChannel(
  source: Record<string, unknown>,
  key: ContactChannelKey,
  fallback: ContactChannel,
): { channel: ContactChannel; error?: string } {
  const raw = source[key];
  if (raw === undefined || raw === null) {
    return { channel: { ...fallback } };
  }
  if (typeof raw !== "object" || Array.isArray(raw)) {
    return {
      channel: { ...fallback },
      error: "Invalid channel configuration.",
    };
  }

  const entry = raw as Record<string, unknown>;
  const enabled =
    typeof entry.enabled === "boolean" ? entry.enabled : fallback.enabled;
  const value =
    typeof entry.value === "string" ? entry.value.trim() : fallback.value;

  if (!enabled) {
    return { channel: { enabled: false, value: "" } };
  }

  const normalized = normalizeChannelValue(key, value);
  const valid = isValidChannelValue(key, normalized);

  if (!valid) {
    const message =
      key === "whatsapp"
        ? "Enter a valid WhatsApp number in international format (8–15 digits, no leading zero)."
        : key === "email"
          ? "Enter a valid email address."
          : "Enter a valid https:// URL.";
    return { channel: { enabled: true, value: normalized }, error: message };
  }

  return { channel: { enabled: true, value: normalized } };
}

/** Validates and normalizes untrusted input for admin updates. */
export function validateContactSettings(input: unknown): ContactSettingsResult {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    return { ok: false, errors: { form: "Invalid settings payload." } };
  }

  const source = input as Record<string, unknown>;
  const fallback = defaultContactSettings();
  const enabled =
    typeof source.enabled === "boolean" ? source.enabled : fallback.enabled;
  const errors: ContactSettingsErrors = {};
  const data: ContactSettings = {
    enabled,
    whatsapp: fallback.whatsapp,
    email: fallback.email,
    linkedin: fallback.linkedin,
    github: fallback.github,
    facebook: fallback.facebook,
  };

  for (const key of CONTACT_CHANNEL_KEYS) {
    const result = readChannel(source, key, fallback[key]);
    data[key] = result.channel;
    if (result.error) errors[key] = result.error;
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, data };
}
