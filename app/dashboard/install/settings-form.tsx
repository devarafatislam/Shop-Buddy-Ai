"use client";

import { useActionState } from "react";
import { updateSettings, type ActionState } from "../actions";
import { Alert, Field, Input, SubmitButton, Textarea } from "@/components/ui/form";

type Defaults = { name: string; website: string; currency: string; allowedDomains: string };

export function SettingsForm({ defaults }: { defaults: Defaults }) {
  const [state, action] = useActionState<ActionState, FormData>(updateSettings, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="space-y-4">
      <Field
        label="Allowed domains"
        error={fe.allowedDomains}
        hint="One per line, e.g. mystore.com or *.mystore.com. Empty = any site can embed (fine for testing, not for production)."
      >
        <Textarea name="allowedDomains" rows={3} defaultValue={defaults.allowedDomains} placeholder={"mystore.com\nwww.mystore.com"} className="font-mono text-xs" invalid={!!fe.allowedDomains} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Store name" error={fe.name}>
          <Input name="name" defaultValue={defaults.name} invalid={!!fe.name} />
        </Field>
        <Field label="Website" error={fe.website}>
          <Input name="website" defaultValue={defaults.website} placeholder="https://mystore.com" invalid={!!fe.website} />
        </Field>
        <Field label="Currency" error={fe.currency}>
          <Input name="currency" defaultValue={defaults.currency} maxLength={3} className="uppercase" invalid={!!fe.currency} />
        </Field>
      </div>
      <div className="flex items-center gap-4">
        <SubmitButton>Save settings</SubmitButton>
        {state.ok && <Alert tone="success">{state.message}</Alert>}
        {state.error && <Alert>{state.error}</Alert>}
      </div>
    </form>
  );
}
