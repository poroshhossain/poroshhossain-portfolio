"use client";

import { Loader2 } from "lucide-react";
import { useActionState } from "react";
import { updateContactSettings } from "@/features/settings/actions/update-contact-settings";
import {
  CONTACT_CHANNEL_KEYS,
  type ContactChannelKey,
  type ContactSettings,
} from "@/features/settings/contact-settings.types";

const channelMeta: Record<
  ContactChannelKey,
  { label: string; placeholder: string; hint: string }
> = {
  whatsapp: {
    label: "WhatsApp",
    placeholder: "+880 1XXXXXXXXX",
    hint: "International format, digits only after normalization (wa.me link).",
  },
  email: {
    label: "Email",
    placeholder: "you@example.com",
    hint: "Used as a mailto: link.",
  },
  linkedin: {
    label: "LinkedIn",
    placeholder: "https://www.linkedin.com/in/username",
    hint: "Full https:// profile URL.",
  },
  github: {
    label: "GitHub",
    placeholder: "https://github.com/username",
    hint: "Full https:// profile URL.",
  },
  facebook: {
    label: "Facebook",
    placeholder: "https://www.facebook.com/username",
    hint: "Full https:// profile URL.",
  },
};

const inputClass =
  "h-10 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-muted focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30 disabled:opacity-60";

export function ContactSettingsForm({
  initial,
}: {
  initial: ContactSettings;
}) {
  const [state, formAction, pending] = useActionState(
    updateContactSettings,
    null,
  );

  return (
    <form action={formAction} className="card max-w-2xl space-y-6 p-6">
      <div className="flex items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-sm font-semibold">Floating widget</h2>
          <p className="mt-1 text-xs text-muted">
            Show or hide the entire floating contact widget.
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={initial.enabled}
            className="size-4 accent-accent"
          />
          Enabled
        </label>
      </div>

      {CONTACT_CHANNEL_KEYS.map((key) => {
        const meta = channelMeta[key];
        const channel = initial[key];
        const error = state && !state.ok ? state.errors[key] : undefined;
        return (
          <fieldset key={key} className="space-y-2">
            <div className="flex items-center justify-between gap-4">
              <legend className="text-sm font-medium">{meta.label}</legend>
              <label className="inline-flex items-center gap-2 text-xs text-muted">
                <input
                  type="checkbox"
                  name={`${key}.enabled`}
                  defaultChecked={channel.enabled}
                  className="size-4 accent-accent"
                />
                Enabled
              </label>
            </div>
            <input
              id={`settings-${key}`}
              name={`${key}.value`}
              type="text"
              defaultValue={channel.value}
              placeholder={meta.placeholder}
              aria-label={`${meta.label} value`}
              aria-invalid={error ? "true" : undefined}
              disabled={pending}
              className={inputClass}
            />
            <p className="text-xs text-muted">{meta.hint}</p>
            {error ? (
              <p
                role="alert"
                className="text-xs text-red-600 dark:text-red-400"
              >
                {error}
              </p>
            ) : null}
          </fieldset>
        );
      })}

      {state?.ok ? (
        <output className="block rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          Contact settings saved.
        </output>
      ) : null}
      {state && !state.ok && state.errors.form ? (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {state.errors.form}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
