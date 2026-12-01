"use client";

import { useActionState } from "react";
import { register, type AuthState } from "../actions";
import { Alert, Field, Input, SubmitButton } from "@/components/ui/form";

export function RegisterForm() {
  const [state, action] = useActionState<AuthState, FormData>(register, {});
  const fe = state.fieldErrors ?? {};
  return (
    <form action={action} className="mt-8 space-y-4" noValidate>
      {state.error && <Alert>{state.error}</Alert>}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" error={fe.name}>
          <Input name="name" autoComplete="name" placeholder="Rahim Uddin" defaultValue={state.values?.name} invalid={!!fe.name} required />
        </Field>
        <Field label="Store name" error={fe.shopName}>
          <Input name="shopName" placeholder="Gadget Hub" defaultValue={state.values?.shopName} invalid={!!fe.shopName} required />
        </Field>
      </div>
      <Field label="Work email" error={fe.email}>
        <Input name="email" type="email" autoComplete="email" placeholder="you@store.com" defaultValue={state.values?.email} invalid={!!fe.email} required />
      </Field>
      <Field label="Password" error={fe.password} hint="At least 8 characters, with a letter and a number.">
        <Input name="password" type="password" autoComplete="new-password" placeholder="••••••••" invalid={!!fe.password} required />
      </Field>
      <SubmitButton pendingText="Creating your bot…" className="w-full">
        Create account
      </SubmitButton>
      <p className="text-center text-xs text-zinc-400">Your bot starts on demo data — connect your real store anytime.</p>
    </form>
  );
}
