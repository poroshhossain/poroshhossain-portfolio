import { cacheTag } from "next/cache";
import {
  CONTACT_CHANNEL_KEYS,
  type ContactChannel,
  type ContactSettings,
  type ContactSettingsResult,
  defaultContactSettings,
  isValidChannelValue,
  normalizeChannelValue,
  validateContactSettings,
} from "@/features/settings/contact-settings.types";
import { connectToMongoDB } from "@/lib/db";

/**
 * Server-only data access for the singleton floating-widget contact settings
 * document. Never import this module from a Client Component — it loads the
 * MongoDB driver and environment credentials.
 */
export const CONTACT_SETTINGS_COLLECTION = "contact_settings";
export const CONTACT_SETTINGS_ID = "floating_widget";
export const CONTACT_SETTINGS_CACHE_TAG = "contact-settings";

type ContactSettingsDocument = ContactSettings & {
  _id: string;
  updatedAt: Date;
  updatedBy?: string;
};

function normalizeStoredSettings(
  raw: Record<string, unknown>,
): ContactSettings {
  const fallback = defaultContactSettings();
  const data: ContactSettings = {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : fallback.enabled,
    whatsapp: fallback.whatsapp,
    email: fallback.email,
    linkedin: fallback.linkedin,
    github: fallback.github,
    facebook: fallback.facebook,
  };

  for (const key of CONTACT_CHANNEL_KEYS) {
    const rawChannel = raw[key];
    if (typeof rawChannel !== "object" || rawChannel === null) continue;
    const channel = rawChannel as Record<string, unknown>;
    const enabled =
      typeof channel.enabled === "boolean"
        ? channel.enabled
        : fallback[key].enabled;
    if (!enabled) {
      data[key] = { enabled: false, value: "" };
      continue;
    }
    const value =
      typeof channel.value === "string"
        ? normalizeChannelValue(key, channel.value)
        : fallback[key].value;
    data[key] = isValidChannelValue(key, value)
      ? ({ enabled: true, value } satisfies ContactChannel)
      : { ...fallback[key] };
  }

  return data;
}

/** Uncached read of the stored settings; falls back to static profile defaults. */
export async function getContactSettings(): Promise<ContactSettings> {
  try {
    const db = await connectToMongoDB();
    if (!db) return defaultContactSettings();

    const doc = await db
      .collection<ContactSettingsDocument>(CONTACT_SETTINGS_COLLECTION)
      .findOne({ _id: CONTACT_SETTINGS_ID });

    if (!doc) return defaultContactSettings();
    return normalizeStoredSettings(doc as unknown as Record<string, unknown>);
  } catch (error) {
    console.error("Failed to read contact settings:", error);
    return defaultContactSettings();
  }
}

/**
 * Cached public read (Next 16 cacheComponents). Call `updateTag(
 * CONTACT_SETTINGS_CACHE_TAG )` from the authorized admin Server Action after
 * saving so public pages pick up changes immediately.
 */
export async function getCachedContactSettings(): Promise<ContactSettings> {
  "use cache";
  cacheTag(CONTACT_SETTINGS_CACHE_TAG);
  return getContactSettings();
}

/**
 * Validates and upserts the singleton settings document.
 * Authorization is intentionally NOT handled here — callers must enforce
 * admin-only access before invoking this function.
 */
export async function saveContactSettings(
  input: unknown,
): Promise<ContactSettingsResult> {
  const validation = validateContactSettings(input);
  if (!validation.ok) return validation;

  try {
    const db = await connectToMongoDB();
    if (!db) {
      return { ok: false, errors: { form: "Database is unavailable." } };
    }

    const doc: Omit<ContactSettingsDocument, "_id"> = {
      ...validation.data,
      updatedAt: new Date(),
    };

    await db
      .collection<ContactSettingsDocument>(CONTACT_SETTINGS_COLLECTION)
      .updateOne({ _id: CONTACT_SETTINGS_ID }, { $set: doc }, { upsert: true });

    return { ok: true, data: validation.data };
  } catch (error) {
    console.error("Failed to save contact settings:", error);
    return { ok: false, errors: { form: "Unable to save contact settings." } };
  }
}
