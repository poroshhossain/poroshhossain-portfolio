"use server";

import { updateTag } from "next/cache";
import { requireAdmin } from "@/features/auth/require-admin";
import {
  CONTACT_SETTINGS_CACHE_TAG,
  saveContactSettings,
} from "@/features/settings/contact-settings.repository";
import {
  CONTACT_CHANNEL_KEYS,
  type ContactChannelKey,
  type ContactSettingsResult,
} from "@/features/settings/contact-settings.types";

function readChannel(
  formData: FormData,
  key: ContactChannelKey,
): { enabled: boolean; value: string } {
  const rawValue = formData.get(`${key}.value`);
  return {
    enabled: formData.get(`${key}.enabled`) === "on",
    value: typeof rawValue === "string" ? rawValue : "",
  };
}

/** Admin-only mutation: validates, persists, and expires the public cache. */
export async function updateContactSettings(
  _prev: ContactSettingsResult | null,
  formData: FormData,
): Promise<ContactSettingsResult> {
  await requireAdmin();

  const input: Record<string, unknown> = {
    enabled: formData.get("enabled") === "on",
  };
  for (const key of CONTACT_CHANNEL_KEYS) {
    input[key] = readChannel(formData, key);
  }

  const result = await saveContactSettings(input);
  if (result.ok) {
    updateTag(CONTACT_SETTINGS_CACHE_TAG);
  }
  return result;
}
